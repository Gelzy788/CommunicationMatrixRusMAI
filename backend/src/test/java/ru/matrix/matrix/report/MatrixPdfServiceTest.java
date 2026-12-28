package ru.matrix.matrix.report;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;
import ru.matrix.matrix.questionnaire.definition.QuestionCell;
import ru.matrix.matrix.questionnaire.definition.QuestionCommunicationMatrix;
import ru.matrix.matrix.scoring.CellResult;
import ru.matrix.matrix.scoring.CellStatus;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.IntUnaryOperator;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

class MatrixPdfServiceTest {
    private static QuestionCommunicationMatrix questionnaire() throws IOException {
        return JsonMapper.builder()
                .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                .build()
                .readValue(new ClassPathResource("QuestionsData.json").getContentAsByteArray(),
                        QuestionCommunicationMatrix.class);
    }

    @Test
    void positionsMatchFrontend() throws IOException {
        var levels = questionnaire().getLevels();
        assertThat(slots(MatrixPdfService.buildRow(levels.get(0), 1)))
                .containsExactly("A1:1", "A2:5", "gap:1", "A3:2", "gap:8");
        assertThat(slots(MatrixPdfService.buildRow(levels.get(1), 2)))
                .containsExactly("B1:1", "B2:2", "B3:3", "gap:1", "B4:2", "gap:8");
        assertThat(slots(MatrixPdfService.buildRow(levels.get(2), 3)))
                .containsExactly("C1:1", "C2:1", "C3:1", "C4:1", "C5:1", "C6:1", "gap:1", "C8:1", "C9:1", "gap:8");
        assertThat(slots(MatrixPdfService.buildRow(levels.get(3), 4))).endsWith("C15:1", "gap:2");
        for (int i = 0; i < levels.size(); i++) {
            var row = MatrixPdfService.buildRow(levels.get(i), i + 1);
            assertThat(row.slots().stream().mapToInt(MatrixPdfService.Slot::span).sum()).isEqualTo(17);
        }
    }

    private static List<String> slots(MatrixPdfService.Row row) {
        return row.slots().stream()
                .map(slot -> (slot.code() == null ? "gap" : slot.code()) + ":" + slot.span())
                .toList();
    }

    @Test
    void rendersAllLevelsAndAssessmentColorsOnOnePage() throws IOException {
        var resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setCharacterEncoding("UTF-8");
        var engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        var questionnaire = questionnaire();
        var service = new MatrixPdfService(engine, questionnaire);

        var cells = Map.of(
                "L1_A2", new CellResult("L1_A2", CellStatus.EMERGING, List.of()),
                "L2_B3", new CellResult("L2_B3", CellStatus.MASTERED, List.of()),
                "L2_B4", new CellResult("L2_B4", CellStatus.SURPASSED, List.of()));

        try (var pdf = Loader.loadPDF(service.generate(cells))) {
            assertThat(pdf.getNumberOfPages()).isEqualTo(1);
            var text = new PDFTextStripper().getText(pdf);
            assertThat(text).contains("A1", "B4", "C17", "Не используется", "На стадии становления",
                    "Усвоено", "Уже не используется");
            assertThat(text.split("Уровень", -1)).hasSize(8);

            // Каждое слово из названий уровней и навыков должно присутствовать целиком.
            String labels = questionnaire.getLevels().stream()
                    .flatMap(level -> Stream.concat(Stream.of(level.getName()),
                            level.getCells().stream().map(QuestionCell::getName)))
                    .collect(Collectors.joining(" "));
            Map<String, Long> renderedWords = words(text);
            words(labels).forEach((word, count) ->
                    assertThat(renderedWords.getOrDefault(word, 0L)).as(word).isGreaterThanOrEqualTo(count));

            BufferedImage image = new PDFRenderer(pdf).renderImageWithDPI(0, 96);
            assertThat(image.getRGB(1, 1) & 0xffffff).isEqualTo(0xe9efe3);
            assertThat(image.getRGB(image.getWidth() - 2, image.getHeight() - 2) & 0xffffff)
                    .isEqualTo(0xe9efe3);
            assertThat(countPixels(image, 0xf9e3a1)).isGreaterThan(1000);
            assertThat(countPixels(image, 0xf5bf8f)).isGreaterThan(1000);
            assertThat(countPixels(image, 0xd7dad8)).isGreaterThan(1000);
            assertThat(countPixels(image, 0xe9efe3)).isGreaterThan(1000);
            assertThat(countPixels(image, 0x243c33)).isGreaterThan(1000);

            // Сечениями через свободную от текста область последнего уровня и край
            // заголовков проверяем размеры всех базовых ячеек в итоговом PDF.
            int lastRowY = image.getHeight() * 95 / 100;
            List<Integer> widths = colorRuns(x -> image.getRGB(x, lastRowY), image.getWidth(), 0xffffff);
            assertThat(widths).hasSize(17);
            assertThat(widths).allSatisfy(width ->
                    assertThat(width).isBetween(widths.getFirst() - 2, widths.getFirst() + 2));

            List<Integer> heights = colorRuns(y -> image.getRGB(32, y), image.getHeight(), 0x243c33);
            assertThat(heights).hasSize(7);
            assertThat(heights).allSatisfy(height ->
                    assertThat(height).isBetween(heights.getFirst() - 2, heights.getFirst() + 2));
            assertThat(heights.getFirst()).isLessThanOrEqualTo(widths.getFirst() + 8);
        }
    }

    private static List<Integer> colorRuns(IntUnaryOperator pixelAt, int length, int color) {
        List<Integer> runs = new ArrayList<>();
        int run = 0;
        for (int i = 0; i < length; i++) {
            if ((pixelAt.applyAsInt(i) & 0xffffff) == color) {
                run++;
            } else {
                if (run > 10) {
                    runs.add(run);
                }
                run = 0;
            }
        }
        if (run > 10) {
            runs.add(run);
        }
        return runs;
    }

    private static Map<String, Long> words(String text) {
        return Pattern.compile("[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*")
                .matcher(text)
                .results()
                .collect(Collectors.groupingBy(MatchResult::group, Collectors.counting()));
    }

    private static long countPixels(BufferedImage image, int color) {
        long count = 0;
        for (int y = 0; y < image.getHeight(); y++) {
            for (int x = 0; x < image.getWidth(); x++) {
                if ((image.getRGB(x, y) & 0xffffff) == color) {
                    count++;
                }
            }
        }
        return count;
    }
}

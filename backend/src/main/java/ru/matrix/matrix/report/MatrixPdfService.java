package ru.matrix.matrix.report;

import com.openhtmltopdf.outputdevice.helper.BaseRendererBuilder.FontStyle;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.jsoup.Jsoup;
import org.jsoup.helper.W3CDom;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import ru.matrix.matrix.questionnaire.definition.QuestionCommunicationMatrix;
import ru.matrix.matrix.questionnaire.definition.QuestionQuestionLevel;
import ru.matrix.matrix.scoring.CellResult;
import ru.matrix.matrix.scoring.CellStatus;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MatrixPdfService {
    private static final String TEMPLATE = "pdf-template/matrix-pdf";
    private static final String ASSETS_DIR = "pdf-template/";
    private static final int COLUMNS = 17;

    // Визуальные позиции первых двух уровней из layoutTopRow / demoResult на фронтенде.
    private static final Map<String, Position> TOP_POSITIONS = Map.of(
            "A1", new Position(1, 1),
            "A2", new Position(2, 5),
            "A3", new Position(8, 2),
            "B1", new Position(1, 1),
            "B2", new Position(2, 2),
            "B3", new Position(4, 3),
            "B4", new Position(8, 2));

    private final TemplateEngine templateEngine;
    private final List<Row> rows;
    private final List<Font> fonts;
    private final String baseUri;

    public MatrixPdfService(TemplateEngine templateEngine, QuestionCommunicationMatrix questionnaire) throws IOException {
        this.templateEngine = templateEngine;
        List<Row> matrixRows = new ArrayList<>();
        for (QuestionQuestionLevel level : questionnaire.getLevels()) {
            matrixRows.add(buildRow(level, matrixRows.size() + 1));
        }
        this.rows = List.copyOf(matrixRows);
        // Статические TTF из Latin/Cyrillic подмножеств @fontsource-variable/inter (5.3.0).
        this.fonts = List.of(
                loadFont("latin", "Inter Latin", 400),
                loadFont("latin", "Inter Latin", 600),
                loadFont("cyrillic", "Inter Cyrillic", 400),
                loadFont("cyrillic", "Inter Cyrillic", 600));
        this.baseUri = new ClassPathResource(ASSETS_DIR).getURL().toExternalForm();
    }

    private static Font loadFont(String subset, String family, int weight) throws IOException {
        String path = ASSETS_DIR + "fonts/Inter-" + subset + "-" + weight + ".ttf";
        return new Font(family, weight, new ClassPathResource(path).getContentAsByteArray());
    }

    static Row buildRow(QuestionQuestionLevel level, int number) {
        List<PositionedCell> cells = level.getCells().stream()
                .map(cell -> {
                    String code = cell.getId().substring(level.getId().length() + 1);
                    Position position = TOP_POSITIONS.getOrDefault(code,
                            new Position(Integer.parseInt(code.substring(1)), 1));
                    return new PositionedCell(position.start(),
                            new Slot(cell.getId(), code, cell.getName(), position.span()));
                })
                .sorted(Comparator.comparingInt(PositionedCell::start))
                .toList();

        List<Slot> slots = new ArrayList<>();
        int nextColumn = 1;
        for (PositionedCell cell : cells) {
            if (cell.start() < nextColumn || cell.start() + cell.slot().span() > COLUMNS + 1) {
                throw new IllegalArgumentException("Invalid matrix position: " + cell.slot().id());
            }
            if (cell.start() > nextColumn) {
                slots.add(new Slot(null, null, null, cell.start() - nextColumn));
            }
            slots.add(cell.slot());
            nextColumn = cell.start() + cell.slot().span();
        }
        if (nextColumn <= COLUMNS) {
            slots.add(new Slot(null, null, null, COLUMNS + 1 - nextColumn));
        }
        return new Row(number, level.getName(), List.copyOf(slots));
    }

    public byte[] generate(Map<String, CellResult> cellsById) {
        // Шаблон получает готовые CSS-классы и не зависит от CellResult и CellStatus
        Map<String, String> cssById = new HashMap<>();
        cellsById.forEach((id, cell) -> cssById.put(id, cssClass(cell.status())));

        Context ctx = new Context();
        ctx.setVariable("cssById", cssById);
        ctx.setVariable("rows", rows);
        ctx.setVariable("columns", COLUMNS);
        String html = templateEngine.process(TEMPLATE, ctx);

        org.w3c.dom.Document dom = new W3CDom().fromJsoup(Jsoup.parse(html, baseUri));

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder()
                    .useFastMode()
                    .withW3cDocument(dom, baseUri)
                    .toStream(out);
            for (Font font : fonts) {
                builder.useFont(() -> new ByteArrayInputStream(font.bytes()),
                        font.family(), font.weight(), FontStyle.NORMAL, true);
            }
            builder.run();
            return out.toByteArray();
        } catch (IOException e) {
            throw new PdfGenerationException("Failed to render matrix PDF", e);
        }
    }

    private record Position(int start, int span) {}

    private record PositionedCell(int start, Slot slot) {}

    private record Font(String family, int weight, byte[] bytes) {}

    public record Row(int number, String label, List<Slot> slots) {}

    public record Slot(String id, String code, String label, int span) {}

    /** Имена классов должны совпадать с matrix-pdf.css. Без default: новый статус не скомпилируется, пока его не добавят сюда. */
    private static String cssClass(CellStatus status) {
        if (status == null) {
            return "notused";
        }
        return switch (status) {
            case NOT_USED -> "notused";
            case EMERGING -> "emerging";
            case MASTERED -> "mastered";
            case SURPASSED -> "surpassed";
        };
    }
}

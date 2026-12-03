package ru.matrix.matrix.report;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.jsoup.Jsoup;
import org.jsoup.helper.W3CDom;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import ru.matrix.matrix.scoring.CellResult;
import ru.matrix.matrix.scoring.CellStatus;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

@Service
public class MatrixPdfService {
    private static final String TEMPLATE = "pdf-template/matrix-pdf";
    private static final String ASSETS_DIR = "pdf-template/";
    private static final String FONT_PATH = ASSETS_DIR + "fonts/MatrixFont.ttf";
    /** Должно совпадать с font-family в matrix-pdf.css */
    private static final String FONT_FAMILY = "MatrixFont";

    private final TemplateEngine templateEngine;
    private final byte[] fontBytes;
    private final String baseUri;

    public MatrixPdfService(TemplateEngine templateEngine) throws IOException {
        this.templateEngine = templateEngine;
        ClassPathResource font = new ClassPathResource(FONT_PATH);
        if (!font.exists()) {
            throw new IllegalStateException("TTF not found in classpath: " + FONT_PATH);
        }
        try (InputStream is = font.getInputStream()) {
            this.fontBytes = is.readAllBytes();
        }
        this.baseUri = new ClassPathResource(ASSETS_DIR).getURL().toExternalForm();
    }

    public byte[] generate(Map<String, CellResult> cellsById) {
        // Шаблон получает готовые CSS-классы и не зависит от CellResult и CellStatus
        Map<String, String> cssById = new HashMap<>();
        cellsById.forEach((id, cell) -> cssById.put(id, cssClass(cell.status())));

        Context ctx = new Context();
        ctx.setVariable("cssById", cssById);
        String html = templateEngine.process(TEMPLATE, ctx);

        // jsoup терпим к HTML5, рендерер получает уже валидный DOM
        org.w3c.dom.Document dom = new W3CDom().fromJsoup(Jsoup.parse(html, baseUri));

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            new PdfRendererBuilder()
                    .useFastMode()
                    .useFont(() -> new ByteArrayInputStream(fontBytes), FONT_FAMILY)
                    .withW3cDocument(dom, baseUri)
                    .toStream(out)
                    .run();
            return out.toByteArray();
        } catch (IOException e) {
            throw new PdfGenerationException("Failed to render matrix PDF", e);
        }
    }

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

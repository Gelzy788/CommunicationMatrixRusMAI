package ru.matrix.matrix.report;

import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.matrix.matrix.auth.AuthUser;

@RestController
@RequestMapping("/api")
public class MatrixPdfController {
    private final MatrixReportService reportService;

    public MatrixPdfController(MatrixReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping(value = "/attempts/{attemptId}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long attemptId,
                                              @AuthenticationPrincipal AuthUser user) {
        byte[] pdf = reportService.buildPdf(attemptId, user.getId());

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename("matrix-" + attemptId + ".pdf")
                        .build()
                        .toString())
                // Персональные данные: браузер и прокси не должны сохранять файл в кэше
                .cacheControl(CacheControl.noStore())
                .body(pdf);
    }
}

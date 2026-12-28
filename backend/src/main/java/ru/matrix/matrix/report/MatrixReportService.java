package ru.matrix.matrix.report;

import org.springframework.stereotype.Service;
import ru.matrix.matrix.attempts.AttemptsService;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.scoring.CellResult;
import ru.matrix.matrix.scoring.CommunicationMatrixResult;
import ru.matrix.matrix.scoring.LevelResult;
import ru.matrix.matrix.scoring.MatrixScoringService;

import java.util.HashMap;
import java.util.Map;


@Service
public class MatrixReportService {
    private final AttemptsService attemptsService;
    private final MatrixScoringService scoringService;
    private final MatrixPdfService pdfService;

    public MatrixReportService(AttemptsService attemptsService,
                               MatrixScoringService scoringService,
                               MatrixPdfService pdfService) {
        this.attemptsService = attemptsService;
        this.scoringService = scoringService;
        this.pdfService = pdfService;
    }

    public byte[] buildPdf(Long attemptId, Long parentId) {
        return buildPdf(attemptsService.getMatrixResult(attemptId, parentId));
    }

    public byte[] buildPdf(AttemptResult result) {
        CommunicationMatrixResult scored = scoringService.score(result);

        // Уровней, до которых опрос не дошёл, здесь нет: шаблон покажет их ячейки белыми
        Map<String, CellResult> cellsById = new HashMap<>();
        for (LevelResult level : scored.levels()) {
            for (CellResult cell : level.cells()) {
                cellsById.put(cell.id(), cell);
            }
        }
        return pdfService.generate(cellsById);
    }
}

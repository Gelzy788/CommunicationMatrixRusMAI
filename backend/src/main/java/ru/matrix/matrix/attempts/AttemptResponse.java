package ru.matrix.matrix.attempts;

import ru.matrix.matrix.questionnaire.TestType;
import ru.matrix.matrix.scoring.CellResult;
import ru.matrix.matrix.scoring.CellStatus;
import ru.matrix.matrix.scoring.CommunicationMatrixResult;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public record AttemptResponse(Long id, TestType testType,
                              OffsetDateTime completedAt, OffsetDateTime sentToCenterAt,
                              Result result) {
    public static AttemptResponse from(AttemptEntity attempt, CommunicationMatrixResult scoring) {
        Map<String, CellStatus> statuses = scoring.levels().stream()
                .flatMap(level -> level.cells().stream())
                .collect(Collectors.toMap(CellResult::id, CellResult::status));
        AttemptResultJson stored = attempt.getTestResult();
        List<Level> levels = stored.levels().stream()
                .map(level -> new Level(level.id(), level.entry(), level.cells().stream()
                        .map(cell -> new Cell(cell.id(), cell.questions(), cell.comment(), statuses.get(cell.id())))
                        .toList()))
                .toList();

        return new AttemptResponse(attempt.getId(), attempt.getTestType(),
                attempt.getCompletedAt(), attempt.getSentToCenterAt(),
                new Result(stored.questionnaireVersion(), levels));
    }

    public record Result(String questionnaireVersion, List<Level> levels) {}

    public record Level(String id, String entry, List<Cell> cells) {}

    public record Cell(String id, List<AttemptResultJson.QuestionJson> questions, String comment, CellStatus status) {}
}

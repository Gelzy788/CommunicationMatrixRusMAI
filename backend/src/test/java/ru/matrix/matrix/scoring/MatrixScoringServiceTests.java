package ru.matrix.matrix.scoring;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import ru.matrix.matrix.attempts.answer.AnswerCell;
import ru.matrix.matrix.attempts.answer.AnswerLevel;
import ru.matrix.matrix.attempts.answer.AnswerQuestion;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.questionnaire.AnswerStage;
import ru.matrix.matrix.questionnaire.SkillAnswer;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class MatrixScoringServiceTest {

    private final MatrixScoringService service =
            new MatrixScoringService();

    @ParameterizedTest
    @CsvSource({
            "0,   NOT_USED",
            "39,  NOT_USED",
            "40,  EMERGING",
            "79,  EMERGING",
            "80,  MASTERED",
            "100, MASTERED"
    })
    void shouldCalculateStatusByPercentage(
            int percentage,
            CellStatus expectedStatus
    ) {
        // 100 вопросов позволяют точно проверить границы 39/40 и 79/80.
        int questionCount = 100;
        int points = percentage * SkillAnswer.getMaxPoints();

        AnswerCell cell = createCell("L1_A1", questionCount, points);
        AttemptResult attempt = createAttempt(normalStage(), List.of(cell));

        CommunicationMatrixResult actual = service.score(attempt);

        assertThat(actual)
                .usingRecursiveComparison()
                .isEqualTo(expectedResult(
                        expectedCell("L1_A1", expectedStatus, questionCount)
                ));
    }

    @Test
    void shouldMarkOutgrownLevelAsSurpassed() {
        AnswerCell cell = createCell("L1_A1", 2, 0);
        AttemptResult attempt = createAttempt(
                AnswerStage.NO_OUTGROWN,
                List.of(cell)
        );

        CommunicationMatrixResult actual = service.score(attempt);

        assertThat(actual)
                .usingRecursiveComparison()
                .isEqualTo(expectedResult(
                        expectedCell("L1_A1", CellStatus.SURPASSED, 2)
                ));
    }

    @Test
    void shouldCalculateEachCellIndependently() {
        int maxPoints = SkillAnswer.getMaxPoints();

        AnswerCell unused = createCell("L1_A1", 5, 0);
        AnswerCell emerging = createCell("L1_A2", 5, 2 * maxPoints);
        AnswerCell mastered = createCell("L1_A3", 5, 4 * maxPoints);

        AttemptResult attempt = createAttempt(
                normalStage(),
                List.of(unused, emerging, mastered)
        );

        CommunicationMatrixResult actual = service.score(attempt);

        assertThat(actual)
                .usingRecursiveComparison()
                .isEqualTo(expectedResult(
                        expectedCell("L1_A1", CellStatus.NOT_USED, 5),
                        expectedCell("L1_A2", CellStatus.EMERGING, 5),
                        expectedCell("L1_A3", CellStatus.MASTERED, 5)
                ));
    }

    @Test
    void shouldReturnEmptyResultWhenThereAreNoLevels() {
        AttemptResult attempt = mock(AttemptResult.class);
        when(attempt.levels()).thenReturn(List.of());

        CommunicationMatrixResult actual = service.score(attempt);

        assertThat(actual)
                .usingRecursiveComparison()
                .isEqualTo(new CommunicationMatrixResult(null, List.of()));
    }

    // Вспомогательные методы

    private AnswerCell createCell(
            String id,
            int questionCount,
            int totalPoints
    ) {
        AnswerCell cell = mock(AnswerCell.class);
        List<AnswerQuestion> questions = new ArrayList<>();

        int remainingPoints = totalPoints;
        int maxPoints = SkillAnswer.getMaxPoints();

        for (int i = 0; i < questionCount; i++) {
            AnswerQuestion question = mock(AnswerQuestion.class);

            int points = Math.min(remainingPoints, maxPoints);
            remainingPoints -= points;

            when(question.id()).thenReturn("Q" + i);
            when(question.getPoints()).thenReturn(points);

            questions.add(question);
        }

        when(cell.getId()).thenReturn(id);
        when(cell.getQuestionList()).thenReturn(questions);

        return cell;
    }

    private AttemptResult createAttempt(
            AnswerStage stage,
            List<AnswerCell> cells
    ) {
        AnswerLevel level = mock(AnswerLevel.class);

        when(level.getId()).thenReturn("L1");
        when(level.getAnswer()).thenReturn(stage);
        when(level.getCellList()).thenReturn(cells);

        AttemptResult attempt = mock(AttemptResult.class);
        when(attempt.levels()).thenReturn(List.of(level));

        return attempt;
    }

    private AnswerStage normalStage() {
        return Arrays.stream(AnswerStage.values())
                .filter(stage -> stage != AnswerStage.NO_OUTGROWN)
                .findFirst()
                .orElseThrow();
    }

    private CommunicationMatrixResult expectedResult(
            CellResult... cells
    ) {
        return new CommunicationMatrixResult(
                null,
                List.of(new LevelResult("L1", List.of(cells)))
        );
    }

    private CellResult expectedCell(
            String id,
            CellStatus status,
            int questionCount
    ) {
        List<QuestionResult> questions = new ArrayList<>();

        for (int i = 0; i < questionCount; i++) {
            questions.add(new QuestionResult("Q" + i, null));
        }

        return new CellResult(id, status, questions);
    }
}

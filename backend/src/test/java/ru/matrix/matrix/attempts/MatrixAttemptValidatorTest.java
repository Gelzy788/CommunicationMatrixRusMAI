package ru.matrix.matrix.attempts;

import org.junit.jupiter.api.Test;
import ru.matrix.matrix.attempts.answer.AnswerCell;
import ru.matrix.matrix.attempts.answer.AnswerLevel;
import ru.matrix.matrix.attempts.answer.AnswerQuestion;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;
import ru.matrix.matrix.questionnaire.AnswerStage;
import ru.matrix.matrix.questionnaire.SkillAnswer;
import ru.matrix.matrix.questionnaire.definition.Question;
import ru.matrix.matrix.questionnaire.definition.QuestionCell;
import ru.matrix.matrix.questionnaire.definition.QuestionCommunicationMatrix;
import ru.matrix.matrix.questionnaire.definition.QuestionQuestionLevel;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Анкета в тестах:
 * L1: C1 (Q1, Q2), C2 (Q3)
 * L2: C3 (Q4)
 */
class MatrixAttemptValidatorTest {
    private static final int COMMENT_LIMIT = 10;

    private final MatrixAttemptValidator validator =
            new MatrixAttemptValidator(COMMENT_LIMIT, questionnaire());

    // ---------- корректные попытки ----------

    @Test
    void validAttemptPasses() {
        assertThatCode(() -> validator.validate(validAttempt())).doesNotThrowAnyException();
    }

    @Test
    void levelsInAnyOrderPass() {
        AttemptResult attempt = new AttemptResult("1.0", List.of(level2(), level1(cell1(), cell2())));
        assertThatCode(() -> validator.validate(attempt)).doesNotThrowAnyException();
    }

    @Test
    void commentExactlyAtLimitPasses() {
        AnswerCell cell = new AnswerCell("C2", List.of(q("Q3")), "a".repeat(COMMENT_LIMIT));
        assertThatCode(() -> validator.validate(attempt(level1(cell1(), cell), level2())))
                .doesNotThrowAnyException();
    }

    // ---------- общие ----------

    @Test
    void nullAttemptFails() {
        assertInvalid(null, "attempt is null");
    }

    @Test
    void wrongVersionFails() {
        assertInvalid(new AttemptResult("2.0", validAttempt().levels()), "unknown questionnaire version");
    }

    // ---------- уровни ----------

    @Test
    void missingLevelFails() {
        assertInvalid(attempt(level1(cell1(), cell2())), "wrong number of levels");
    }

    @Test
    void extraLevelFails() {
        AnswerLevel extra = new AnswerLevel("L3", AnswerStage.YES, List.of());
        assertInvalid(attempt(level1(cell1(), cell2()), level2(), extra), "wrong number of levels");
    }

    @Test
    void unknownLevelFails() {
        AnswerLevel unknown = new AnswerLevel("L9", AnswerStage.YES, List.of(cell3()));
        assertInvalid(attempt(level1(cell1(), cell2()), unknown), "unknown level: L9");
    }

    @Test
    void duplicateLevelFails() {
        assertInvalid(attempt(level2(), level2()), "duplicate level: L2");
    }

    @Test
    void missingEntryAnswerFails() {
        AnswerLevel noEntry = new AnswerLevel("L2", null, List.of(cell3()));
        assertInvalid(attempt(level1(cell1(), cell2()), noEntry), "no entry answer for level L2");
    }

    // ---------- ячейки ----------

    @Test
    void missingCellFails() {
        assertInvalid(attempt(level1(cell1()), level2()), "wrong number of cells in level L1");
    }

    @Test
    void nullCellListFails() {
        AnswerLevel noCells = new AnswerLevel("L2", AnswerStage.YES, null);
        assertInvalid(attempt(level1(cell1(), cell2()), noCells), "wrong number of cells in level L2");
    }

    @Test
    void cellFromAnotherLevelFails() {
        assertInvalid(attempt(level1(cell1(), cell3()), level2()), "unknown cell C3 in level L1");
    }

    @Test
    void duplicateCellFails() {
        assertInvalid(attempt(level1(cell1(), cell1()), level2()), "duplicate cell: C1");
    }

    @Test
    void nullCellFails() {
        assertInvalid(attempt(level1(cell1(), null), level2()), "cell is null");
    }

    @Test
    void tooLongCommentFails() {
        AnswerCell cell = new AnswerCell("C2", List.of(q("Q3")), "a".repeat(COMMENT_LIMIT + 1));
        assertInvalid(attempt(level1(cell1(), cell), level2()), "comment too long in cell C2");
    }

    // ---------- вопросы ----------

    @Test
    void missingQuestionFails() {
        AnswerCell cell = new AnswerCell("C1", List.of(q("Q1")), "");
        assertInvalid(attempt(level1(cell, cell2()), level2()), "wrong number of questions in cell C1");
    }

    @Test
    void questionFromAnotherCellFails() {
        AnswerCell cell = new AnswerCell("C1", List.of(q("Q1"), q("Q3")), "");
        assertInvalid(attempt(level1(cell, cell2()), level2()), "unknown question Q3 in cell C1");
    }

    @Test
    void duplicateQuestionFails() {
        AnswerCell cell = new AnswerCell("C1", List.of(q("Q1"), q("Q1")), "");
        assertInvalid(attempt(level1(cell, cell2()), level2()), "duplicate question: Q1");
    }

    @Test
    void missingAnswerFails() {
        AnswerCell cell = new AnswerCell("C2", List.of(new AnswerQuestion("Q3", null)), "");
        assertInvalid(attempt(level1(cell1(), cell), level2()), "no answer for question Q3");
    }

    // ---------- помощники ----------

    private void assertInvalid(AttemptResult attempt, String reason) {
        assertThatThrownBy(() -> validator.validate(attempt))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining(reason)
                .extracting(e -> ((ApiException) e).getErrorCode())
                .isEqualTo(ErrorCode.VALIDATION_ERROR);
    }

    private static AttemptResult validAttempt() {
        return attempt(level1(cell1(), cell2()), level2());
    }

    private static AttemptResult attempt(AnswerLevel... levels) {
        return new AttemptResult("1.0", List.of(levels));
    }

    // Arrays.asList, а не List.of — чтобы можно было передать null-ячейку
    private static AnswerLevel level1(AnswerCell... cells) {
        return new AnswerLevel("L1", AnswerStage.YES, new ArrayList<>(Arrays.asList(cells)));
    }

    private static AnswerLevel level2() {
        return new AnswerLevel("L2", AnswerStage.NO_STOP, List.of(cell3()));
    }

    private static AnswerCell cell1() {
        return new AnswerCell("C1", List.of(q("Q1"), q("Q2")), "");
    }

    private static AnswerCell cell2() {
        return new AnswerCell("C2", List.of(q("Q3")), null);
    }

    private static AnswerCell cell3() {
        return new AnswerCell("C3", List.of(q("Q4")), "");
    }

    private static AnswerQuestion q(String id) {
        return new AnswerQuestion(id, SkillAnswer.MASTERED);
    }

    private static QuestionCommunicationMatrix questionnaire() {
        QuestionCommunicationMatrix matrix = new QuestionCommunicationMatrix();
        matrix.setQuestionnaireVersion("1.0");
        matrix.setLevels(List.of(
                level("L1", cell("C1", "Q1", "Q2"), cell("C2", "Q3")),
                level("L2", cell("C3", "Q4"))
        ));
        return matrix;
    }

    private static QuestionQuestionLevel level(String id, QuestionCell... cells) {
        QuestionQuestionLevel level = new QuestionQuestionLevel();
        level.setId(id);
        level.setCells(List.of(cells));
        return level;
    }

    private static QuestionCell cell(String id, String... questionIds) {
        QuestionCell cell = new QuestionCell();
        cell.setId(id);
        cell.setQuestions(Arrays.stream(questionIds).map(qid -> {
            Question question = new Question();
            question.setId(qid);
            return question;
        }).toList());
        return cell;
    }
}

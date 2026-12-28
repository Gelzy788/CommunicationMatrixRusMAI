package ru.matrix.matrix.attempts;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import ru.matrix.matrix.attempts.answer.AnswerCell;
import ru.matrix.matrix.attempts.answer.AnswerLevel;
import ru.matrix.matrix.attempts.answer.AnswerQuestion;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;
import ru.matrix.matrix.questionnaire.definition.Question;
import ru.matrix.matrix.questionnaire.definition.QuestionCell;
import ru.matrix.matrix.questionnaire.definition.QuestionCommunicationMatrix;
import ru.matrix.matrix.questionnaire.definition.QuestionQuestionLevel;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Проверяет, что попытка по матрице коммуникаций полностью совпадает со структурой анкеты:
 * те же уровни, ячейки и вопросы (без лишних, пропущенных и повторов), на всё есть ответы,
 * комментарии не длиннее лимита.
 * <p>
 * Причина ошибки пишется в текст исключения (для логов и тестов), клиенту по-прежнему
 * уходит только {@link ErrorCode#VALIDATION_ERROR}.
 */
@Component
public class MatrixAttemptValidator {
    private final QuestionCommunicationMatrix questionnaire;
    private final int commentLimit;

    public MatrixAttemptValidator(@Value("${attempts.commentLimit}") int commentLimit,
                                  QuestionCommunicationMatrix questionnaire) {
        this.commentLimit = commentLimit;
        this.questionnaire = questionnaire;
    }

    public void validate(AttemptResult result) {
        if (result == null) {
            throw invalid("attempt is null");
        }
        if (!questionnaire.getQuestionnaireVersion().equals(result.questionnaireVersion())) {
            throw invalid("unknown questionnaire version: " + result.questionnaireVersion());
        }

        Map<String, QuestionQuestionLevel> expectedLevels = byId(questionnaire.getLevels(), QuestionQuestionLevel::getId);
        checkSameSize("levels", "attempt", result.levels(), expectedLevels.size());

        Set<String> seenLevels = new HashSet<>();
        for (AnswerLevel level : result.levels()) {
            if (level == null) {
                throw invalid("level is null");
            }
            QuestionQuestionLevel expected = expectedLevels.get(level.getId());
            if (expected == null) {
                throw invalid("unknown level: " + level.getId());
            }
            if (!seenLevels.add(level.getId())) {
                throw invalid("duplicate level: " + level.getId());
            }
            if (level.getAnswer() == null) {
                throw invalid("no entry answer for level " + level.getId());
            }
            checkCells(level, expected);
        }
    }

    private void checkCells(AnswerLevel level, QuestionQuestionLevel expectedLevel) {
        Map<String, QuestionCell> expectedCells = byId(expectedLevel.getCells(), QuestionCell::getId);
        checkSameSize("cells", "level " + level.getId(), level.getCellList(), expectedCells.size());

        Set<String> seenCells = new HashSet<>();
        for (AnswerCell cell : level.getCellList()) {
            if (cell == null) {
                throw invalid("cell is null in level " + level.getId());
            }
            QuestionCell expected = expectedCells.get(cell.getId());
            if (expected == null) {
                throw invalid("unknown cell " + cell.getId() + " in level " + level.getId());
            }
            if (!seenCells.add(cell.getId())) {
                throw invalid("duplicate cell: " + cell.getId());
            }
            if (cell.getComment() != null && cell.getComment().length() > commentLimit) {
                throw invalid("comment too long in cell " + cell.getId());
            }
            checkQuestions(cell, expected);
        }
    }

    private void checkQuestions(AnswerCell cell, QuestionCell expectedCell) {
        Map<String, Question> expectedQuestions = byId(expectedCell.getQuestions(), Question::getId);
        checkSameSize("questions", "cell " + cell.getId(), cell.getQuestionList(), expectedQuestions.size());

        Set<String> seenQuestions = new HashSet<>();
        for (AnswerQuestion question : cell.getQuestionList()) {
            if (question == null) {
                throw invalid("question is null in cell " + cell.getId());
            }
            if (!expectedQuestions.containsKey(question.id())) {
                throw invalid("unknown question " + question.id() + " in cell " + cell.getId());
            }
            if (!seenQuestions.add(question.id())) {
                throw invalid("duplicate question: " + question.id());
            }
            if (question.answer() == null) {
                throw invalid("no answer for question " + question.id());
            }
        }
    }

    private static void checkSameSize(String what, String where, List<?> actual, int expected) {
        if (actual == null || actual.size() != expected) {
            throw invalid("wrong number of " + what + " in " + where + ": expected " + expected
                    + ", got " + (actual == null ? "null" : actual.size()));
        }
    }

    private static <T> Map<String, T> byId(List<T> items, Function<T, String> getId) {
        return items.stream().collect(Collectors.toMap(getId, Function.identity()));
    }

    private static ApiException invalid(String reason) {
        return new ApiException(ErrorCode.VALIDATION_ERROR, reason);
    }
}

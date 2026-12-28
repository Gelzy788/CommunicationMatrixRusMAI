package ru.matrix.matrix.attempts;

import org.springframework.stereotype.Component;
import ru.matrix.matrix.attempts.answer.AnswerCell;
import ru.matrix.matrix.attempts.answer.AnswerLevel;
import ru.matrix.matrix.attempts.answer.AnswerQuestion;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.questionnaire.AnswerStage;
import ru.matrix.matrix.questionnaire.SkillAnswer;

import java.util.List;

@Component
public class AttemptJsonMapper {
    public AttemptResultJson toJson(AttemptResult r) {
        return new AttemptResultJson(r.questionnaireVersion(),
                r.levels().stream().map(this::levelToJson).toList());
    }
    private AttemptResultJson.LevelJson levelToJson(AnswerLevel l) {
        return new AttemptResultJson.LevelJson(l.getId(), l.getAnswer().getCode(),
                l.getCellList().stream().map(this::cellToJson).toList());
    }
    private AttemptResultJson.CellJson cellToJson(AnswerCell c) {
        return new AttemptResultJson.CellJson(c.getId(),
                c.getQuestionList().stream()
                        .map(q -> new AttemptResultJson.QuestionJson(q.id(), q.answer().getCode())).toList(),
                c.getComment());
    }

    // Обратно: из jsonb в доменную модель (нужно для подсчёта статусов при выдаче PDF).
    // В БД лежат данные, уже прошедшие валидацию при сохранении, поэтому неизвестный код
    // здесь означает порчу данных, а не ошибку пользователя: 500, а не 400.
    public AttemptResult fromJson(AttemptResultJson json) {
        return new AttemptResult(json.questionnaireVersion(),
                json.levels().stream().map(this::levelFromJson).toList());
    }
    private AnswerLevel levelFromJson(AttemptResultJson.LevelJson l) {
        AnswerStage entry = AnswerStage.fromCode(l.entry())
                .orElseThrow(() -> corrupted("entry", l.entry()));
        return new AnswerLevel(l.id(), entry,
                l.cells().stream().map(this::cellFromJson).toList());
    }
    private AnswerCell cellFromJson(AttemptResultJson.CellJson c) {
        List<AnswerQuestion> questions = c.questions().stream()
                .map(q -> new AnswerQuestion(q.id(), SkillAnswer.fromCode(q.answer())
                        .orElseThrow(() -> corrupted("answer", q.answer()))))
                .toList();
        return new AnswerCell(c.id(), questions, c.comment());
    }
    private static IllegalStateException corrupted(String field, String code) {
        return new IllegalStateException("Unknown " + field + " code in stored attempt: " + code);
    }
}

package ru.matrix.matrix.questionnaire.definition;

import java.util.List;

public class QuestionCommunicationMatrix {
    private String testType;
    private String questionnaireVersion;
    private List<QuestionQuestionLevel> levels;

    public String getTestType() {
        return testType;
    }

    public void setTestType(String testType) {
        this.testType = testType;
    }

    public String getQuestionnaireVersion() {
        return questionnaireVersion;
    }

    public void setQuestionnaireVersion(String questionnaireVersion) {
        this.questionnaireVersion = questionnaireVersion;
    }

    public List<QuestionQuestionLevel> getLevels() {
        return levels;
    }

    public void setLevels(List<QuestionQuestionLevel> levels) {
        this.levels = levels;
    }
}

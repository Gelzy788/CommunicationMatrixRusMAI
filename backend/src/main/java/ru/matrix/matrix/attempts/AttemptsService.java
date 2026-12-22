package ru.matrix.matrix.attempts;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.children.ChildRepository;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;
import ru.matrix.matrix.questionnaire.TestType;
import ru.matrix.matrix.scoring.MatrixScoringService;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class AttemptsService {
    private static final int ATTEMPTS_LIMIT = 5;

    private final AttemptRepository attemptRepository;
    private final AttemptJsonMapper attemptJsonMapper;
    private final AttemptMapper attemptMapper;
    private final MatrixAttemptValidator matrixAttemptValidator;
    private final ChildRepository childRepository;
    private final MatrixScoringService scoringService;
    private final Clock clock;


    public AttemptsService(AttemptRepository attemptRepository,
                           AttemptJsonMapper attemptJsonMapper,
                           AttemptMapper attemptMapper,
                           MatrixAttemptValidator matrixAttemptValidator,
                           ChildRepository childRepository,
                           MatrixScoringService scoringService,
                           Clock clock) {
        this.attemptRepository = attemptRepository;
        this.attemptJsonMapper = attemptJsonMapper;
        this.attemptMapper = attemptMapper;
        this.matrixAttemptValidator = matrixAttemptValidator;
        this.childRepository = childRepository;
        this.scoringService = scoringService;
        this.clock = clock;
    }

    @Transactional
    public AttemptResponse saveChildAttempt(Long childId, Long parentId,
                                             TestType testType, AttemptRequest request) {
        checkChildOwner(childId, parentId);
        AttemptResult result = attemptMapper.toResult(request);
        matrixAttemptValidator.validate(result);

        // The limit is per test type: delete the oldest attempt of this type
        if (attemptRepository.countByChildIdAndTestType(childId, testType) >= ATTEMPTS_LIMIT) {
            attemptRepository
                    .findFirstByChildIdAndTestTypeOrderByCompletedAtAsc(childId, testType)
                    .ifPresent(attemptRepository::delete);
        }
        AttemptEntity newAttempt = new AttemptEntity(childId, testType,
                attemptJsonMapper.toJson(result),
                OffsetDateTime.now(clock).truncatedTo(ChronoUnit.MICROS));
        return AttemptResponse.from(attemptRepository.save(newAttempt), scoringService.score(result));
    }

    // Newest first: the frontend takes the first one as the latest attempt
    public List<AttemptSummaryResponse> getAttempts(Long childId, Long parentId, TestType testType) {
        checkChildOwner(childId, parentId);
        return attemptRepository.findTop5ByChildIdAndTestTypeOrderByCompletedAtDesc(childId, testType)
                .stream()
                .map(AttemptSummaryResponse::from)
                .toList();
    }

    public AttemptResponse getAttempt(Long attemptId, Long parentId) {
        AttemptEntity attempt = findAttempt(attemptId, parentId);
        return AttemptResponse.from(attempt, scoringService.score(toMatrixResult(attempt)));
    }

    @Transactional
    public void deleteAttempt(Long attemptId, Long parentId) {
        attemptRepository.delete(findAttempt(attemptId, parentId));
    }

    // Результат прохождения матрицы для отчётов (PDF, письмо в логоцентр).
    // Чужое прохождение или прохождение другой методики выглядит как отсутствующее: 404
    public AttemptResult getMatrixResult(Long attemptId, Long parentId) {
        return toMatrixResult(getMatrixAttempt(attemptId, parentId));
    }

    public AttemptEntity getMatrixAttempt(Long attemptId, Long parentId) {
        AttemptEntity attempt = findAttempt(attemptId, parentId);
        if (attempt.getTestType() != TestType.COMMUNICATION_MATRIX) {
            throw new ApiException(ErrorCode.NOT_FOUND);
        }
        return attempt;
    }

    public AttemptResult toMatrixResult(AttemptEntity attempt) {
        return attemptJsonMapper.fromJson(attempt.getTestResult());
    }

    @Transactional
    public AttemptSummaryResponse markSentToCenter(Long attemptId, Long parentId) {
        AttemptEntity attempt = findAttempt(attemptId, parentId);
        attempt.markSentToCenter(OffsetDateTime.now(clock).truncatedTo(ChronoUnit.MICROS));
        return AttemptSummaryResponse.from(attemptRepository.save(attempt));
    }

    // Someone else's attempt looks the same as a missing one: 404
    private AttemptEntity findAttempt(Long attemptId, Long parentId) {
        return attemptRepository.findByIdAndParentId(attemptId, parentId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
    }

    // Does the child belong to the user
    private void checkChildOwner(Long childId, Long parentId) {
        childRepository.findByChildIdAndParentId(childId, parentId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
    }
}

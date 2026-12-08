package ru.matrix.matrix.report;

import org.springframework.stereotype.Service;
import ru.matrix.matrix.attempts.AttemptEntity;
import ru.matrix.matrix.attempts.AttemptSummaryResponse;
import ru.matrix.matrix.attempts.AttemptsService;
import ru.matrix.matrix.auth.UserEntity;
import ru.matrix.matrix.auth.UserRepository;
import ru.matrix.matrix.children.ChildEntity;
import ru.matrix.matrix.children.ChildRepository;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;
import ru.matrix.matrix.report.CenterMailSender.CenterLetter;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

@Service
public class CenterSendService {
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd.MM.yyyy");
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");
    private static final ZoneId CENTER_ZONE = ZoneId.of("Europe/Moscow");
    private static final String MAIL_TAG = "[COMMUNICATION_MATRIX]";

    private final AttemptsService attemptsService;
    private final MatrixReportService reportService;
    private final UserRepository userRepository;
    private final ChildRepository childRepository;
    private final CenterMailSender mailSender;

    public CenterSendService(AttemptsService attemptsService,
                             MatrixReportService reportService,
                             UserRepository userRepository,
                             ChildRepository childRepository,
                             CenterMailSender mailSender) {
        this.attemptsService = attemptsService;
        this.reportService = reportService;
        this.userRepository = userRepository;
        this.childRepository = childRepository;
        this.mailSender = mailSender;
    }

    public AttemptSummaryResponse send(Long attemptId, Long parentId, SendToCenterRequest request) {
        AttemptEntity attempt = attemptsService.getMatrixAttempt(attemptId, parentId);
        if (attempt.getSentToCenterAt() != null) {
            throw new ApiException(ErrorCode.ALREADY_SENT);
        }

        UserEntity parent = userRepository.findById(parentId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
        ChildEntity child = childRepository.findByChildIdAndParentId(attempt.getChildId(), parentId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));

        byte[] pdf = reportService.buildPdf(attemptsService.toMatrixResult(attempt));

        mailSender.send(new CenterLetter(
                request.email(),
                "Матрица коммуникаций, прохождение №" + attempt.getId() + " " + MAIL_TAG,
                body(attempt, parent, child, request.email()),
                "matrix-" + attempt.getId() + ".pdf",
                pdf));

        return attemptsService.markSentToCenter(attemptId, parentId);
    }

    private static String body(AttemptEntity attempt, UserEntity parent, ChildEntity child, String contactEmail) {
        return """
                Родитель: %s
                Email родителя: %s
                Ребёнок: %s
                Дата рождения: %s
                Дата прохождения: %s (МСК)
                Прохождение: №%d

                %s
                """.formatted(
                parent.getUserFullname(),
                contactEmail,
                child.getChildName(),
                child.getBirthDate() == null ? "—" : child.getBirthDate().format(DATE),
                attempt.getCompletedAt().atZoneSameInstant(CENTER_ZONE).format(DATE_TIME),
                attempt.getId(),
                MAIL_TAG);
    }
}

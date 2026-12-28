package ru.matrix.matrix.report;

import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import ru.matrix.matrix.attempts.AttemptEntity;
import ru.matrix.matrix.attempts.AttemptSummaryResponse;
import ru.matrix.matrix.attempts.AttemptsService;
import ru.matrix.matrix.attempts.answer.AttemptResult;
import ru.matrix.matrix.auth.UserEntity;
import ru.matrix.matrix.auth.UserRepository;
import ru.matrix.matrix.children.ChildEntity;
import ru.matrix.matrix.children.ChildRepository;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;
import ru.matrix.matrix.questionnaire.TestType;
import ru.matrix.matrix.report.SendToCenterRequest.Recipient;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CenterSendServiceTest {
    private static final String CENTER = "slova@example.org";
    private static final String PARENT = "parent@example.org";
    private static final String CUSTOM = "personal@example.org";
    private static final OffsetDateTime COMPLETED = OffsetDateTime.parse("2026-12-01T10:00:00Z");
    private static final byte[] PDF = {1, 2, 3};

    private final AttemptsService attempts = mock(AttemptsService.class);
    private final MatrixReportService reports = mock(MatrixReportService.class);
    private final UserRepository users = mock(UserRepository.class);
    private final ChildRepository children = mock(ChildRepository.class);
    private final JavaMailSender smtp = mock(JavaMailSender.class);
    private final MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
    private final AttemptEntity attempt = mock(AttemptEntity.class);
    private final CenterSendService service = new CenterSendService(attempts, reports, users, children,
            new CenterMailSender(smtp, "sender@example.org"), CENTER);

    @BeforeEach
    void setUp() {
        when(attempt.getId()).thenReturn(1L);
        when(attempt.getChildId()).thenReturn(3L);
        when(attempt.getCompletedAt()).thenReturn(COMPLETED);
        when(attempts.getMatrixAttempt(1L, 2L)).thenReturn(attempt);
        when(users.findById(2L)).thenReturn(Optional.of(new UserEntity("Родитель", PARENT, "hash", true)));
        when(children.findByChildIdAndParentId(3L, 2L)).thenReturn(Optional.of(
                new ChildEntity(2L, "Ребёнок", LocalDate.of(2020, 1, 1), COMPLETED)));
        AttemptResult result = new AttemptResult("1.0", List.of());
        when(attempts.toMatrixResult(attempt)).thenReturn(result);
        when(reports.buildPdf(result)).thenReturn(PDF);
        when(smtp.createMimeMessage()).thenReturn(message);
    }

    @Test
    void slovaModeUsesConfiguredAddress() throws Exception {
        assertSent(new SendToCenterRequest(Recipient.SLOVA, null, true), CENTER);
    }

    @Test
    void slovaModeIgnoresSuppliedAddress() throws Exception {
        assertSent(new SendToCenterRequest(Recipient.SLOVA, CUSTOM, true), CENTER);
    }

    @Test
    void customModeUsesRequestedAddress() throws Exception {
        assertSent(new SendToCenterRequest(Recipient.CUSTOM, CUSTOM, true), CUSTOM);
    }

    @Test
    void mailFailureDoesNotMarkAttemptAsSent() {
        doThrow(new MailSendException("SMTP unavailable")).when(smtp).send(any(MimeMessage.class));

        ApiException error = assertThrows(ApiException.class,
                () -> service.send(1L, 2L, new SendToCenterRequest(Recipient.CUSTOM, CUSTOM, true)));

        assertThat(error.getErrorCode()).isEqualTo(ErrorCode.MAIL_SEND_FAILED);
        verify(attempts, never()).markSentToCenter(1L, 2L);
    }

    @Test
    void alreadySentAttemptCannotBeSentAgain() {
        when(attempt.getSentToCenterAt()).thenReturn(COMPLETED);

        ApiException error = assertThrows(ApiException.class,
                () -> service.send(1L, 2L, new SendToCenterRequest(Recipient.CUSTOM, CUSTOM, true)));

        assertThat(error.getErrorCode()).isEqualTo(ErrorCode.ALREADY_SENT);
        verify(smtp, never()).send(any(MimeMessage.class));
    }

    private void assertSent(SendToCenterRequest request, String expectedRecipient) throws Exception {
        AttemptSummaryResponse summary = new AttemptSummaryResponse(1L, TestType.COMMUNICATION_MATRIX,
                COMPLETED, COMPLETED.plusMinutes(1));
        when(attempts.markSentToCenter(1L, 2L)).thenReturn(summary);

        assertThat(service.send(1L, 2L, request)).isEqualTo(summary);

        verify(smtp).send(message);
        message.saveChanges();
        assertThat(message.getRecipients(Message.RecipientType.TO)).hasSize(1);
        assertThat(message.getRecipients(Message.RecipientType.TO)[0].toString()).isEqualTo(expectedRecipient);
        assertThat(message.getReplyTo()[0].toString()).isEqualTo(PARENT);
        MimeMultipart contents = (MimeMultipart) message.getContent();
        var attachment = contents.getBodyPart(contents.getCount() - 1);
        assertThat(attachment.getFileName()).isEqualTo("matrix-1.pdf");
        assertThat(attachment.getInputStream().readAllBytes()).isEqualTo(PDF);
    }
}

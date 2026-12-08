package ru.matrix.matrix.report;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;

import java.nio.charset.StandardCharsets;

@Component
public class CenterMailSender {
    private final JavaMailSender mailSender;
    private final String from;
    private final String centerEmail;

    public CenterMailSender(JavaMailSender mailSender,
                            @Value("${logocenter.from}") String from,
                            @Value("${logocenter.email}") String centerEmail) {
        this.mailSender = mailSender;
        this.from = from;
        this.centerEmail = centerEmail;
    }

    public void send(CenterLetter letter) {
        MimeMessage message = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(from);
            helper.setTo(centerEmail);
            helper.setReplyTo(letter.replyTo());
            helper.setSubject(letter.subject());
            helper.setText(letter.body(), false);
            helper.addAttachment(letter.attachmentName(), new ByteArrayResource(letter.pdf()), "application/pdf");
        } catch (MessagingException e) {
            throw new IllegalStateException("Failed to build mail to logocenter", e);
        }

        try {
            mailSender.send(message);
        } catch (MailException e) {
            throw new ApiException(ErrorCode.MAIL_SEND_FAILED, e.getMessage());
        }
    }

    public record CenterLetter(String replyTo, String subject, String body,
                               String attachmentName, byte[] pdf) {
    }
}

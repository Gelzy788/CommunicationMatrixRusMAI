package ru.matrix.matrix.report;

import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;
import ru.matrix.matrix.report.SendToCenterRequest.Recipient;

import static org.assertj.core.api.Assertions.assertThat;

class SendToCenterRequestTest {
    @Test
    void validatesModeEmailAndConsent() {
        try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();

            assertThat(validator.validate(new SendToCenterRequest(Recipient.SLOVA, null, true))).isEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.CUSTOM, "user@example.org", true))).isEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.CUSTOM, null, true))).isNotEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.CUSTOM, "", true))).isNotEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.CUSTOM, "wrong-email", true))).isNotEmpty();
            assertThat(validator.validate(new SendToCenterRequest(null, "user@example.org", true))).isNotEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.SLOVA, null, false))).isNotEmpty();
            assertThat(validator.validate(new SendToCenterRequest(Recipient.SLOVA, null, null))).isNotEmpty();
        }
    }
}

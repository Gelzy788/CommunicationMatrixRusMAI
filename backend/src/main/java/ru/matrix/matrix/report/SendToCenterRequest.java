package ru.matrix.matrix.report;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SendToCenterRequest(
        @NotNull Recipient recipient,
        @Email @Size(max = 254) String email,
        @NotNull @AssertTrue Boolean transferConsent
) {
    public enum Recipient {
        SLOVA,
        CUSTOM
    }

    @AssertTrue
    public boolean isRecipientEmailValid() {
        return recipient != Recipient.CUSTOM || (email != null && !email.isBlank());
    }
}

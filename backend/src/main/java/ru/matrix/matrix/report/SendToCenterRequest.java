package ru.matrix.matrix.report;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SendToCenterRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotNull @AssertTrue Boolean transferConsent
) {
}

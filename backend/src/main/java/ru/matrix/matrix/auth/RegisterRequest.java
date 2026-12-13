package ru.matrix.matrix.auth;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 8, max = 127) String password,
        @NotBlank @Size(max = 255) String fullName,
        @AssertTrue boolean consentAccepted
) {
}

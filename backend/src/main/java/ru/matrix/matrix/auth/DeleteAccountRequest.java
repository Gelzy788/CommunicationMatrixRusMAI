package ru.matrix.matrix.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeleteAccountRequest(
        @NotBlank @Size(min = 8, max = 127) String password
) {
}

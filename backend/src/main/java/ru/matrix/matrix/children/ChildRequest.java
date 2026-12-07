package ru.matrix.matrix.children;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ChildRequest(
        @NotBlank @Size(max = 255) String name,
        @NotNull @PastOrPresent LocalDate birthDate
) {
}

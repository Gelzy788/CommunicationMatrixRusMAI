package ru.matrix.matrix.children;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record ChildResponse(Long id, String name, LocalDate birthDate, OffsetDateTime createdAt) {
    public static ChildResponse toChildResponse(ChildEntity child) {
        return new ChildResponse(child.getChildId(), child.getChildName(),
                child.getBirthDate(), child.getCreatedAt());
    }
}

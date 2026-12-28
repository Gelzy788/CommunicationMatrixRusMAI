package ru.matrix.matrix.auth;

public record UserResponse(Long id, String email, String fullName) {

    static UserResponse from(UserEntity user) {
        return new UserResponse(user.getParentId(), user.getEmail(), user.getUserFullname());
    }
}

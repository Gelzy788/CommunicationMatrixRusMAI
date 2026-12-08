package ru.matrix.matrix.auth;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.matrix.matrix.attempts.AttemptRepository;
import ru.matrix.matrix.children.ChildRepository;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final ChildRepository childRepository;
    private final AttemptRepository attemptRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       ChildRepository childRepository,
                       AttemptRepository attemptRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.childRepository = childRepository;
        this.attemptRepository = attemptRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    @Transactional
    public UserResponse register(RegisterRequest userData) {
        String email = normalizeEmail(userData.email());

        if (userRepository.existsByEmail(email)) {
            throw new ApiException(ErrorCode.EMAIL_TAKEN);
        }

        UserEntity user = new UserEntity(userData.fullName().trim(),
                email,
                passwordEncoder.encode(userData.password()),
                userData.consentAccepted());

        try {
            return UserResponse.from(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(ErrorCode.EMAIL_TAKEN);
        }
    }

    @Transactional(readOnly = true)
    public UserResponse getByEmail(String email) {
        return userRepository.findByEmail(email)
                .map(UserResponse::from)
                .orElseThrow(() -> new ApiException(ErrorCode.UNAUTHORIZED));
    }

    @Transactional
    public void deleteAccount(Long userId, String rawPassword) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.UNAUTHORIZED));

        if (!passwordMatches(rawPassword, user.getHashPassword())) {
            throw new ApiException(ErrorCode.INVALID_PASSWORD);
        }

        attemptRepository.deleteAllByParentId(userId);
        childRepository.deleteAllByParentId(userId);
        userRepository.delete(user);
    }

    private boolean passwordMatches(String rawPassword, String hash) {
        try {
            return passwordEncoder.matches(rawPassword, hash);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}

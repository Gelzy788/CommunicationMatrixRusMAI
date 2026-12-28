package ru.matrix.matrix.attempts;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import ru.matrix.matrix.auth.AuthUser;
import ru.matrix.matrix.questionnaire.TestType;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AttemptsController {
    private final AttemptsService attemptsService;

    public AttemptsController(AttemptsService attemptsService) {
        this.attemptsService = attemptsService;
    }

    @PostMapping("/children/{childId}/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptResponse saveChildAttempt(@PathVariable Long childId, @RequestParam TestType testType,
                                            @AuthenticationPrincipal AuthUser user,
                                            @Valid @RequestBody AttemptRequest request) {
        return attemptsService.saveChildAttempt(childId, user.getId(), testType, request);
    }

    @GetMapping("/children/{childId}/attempts")
    public List<AttemptSummaryResponse> getAttempts(@PathVariable Long childId,
                                                    @RequestParam TestType testType,
                                                    @AuthenticationPrincipal AuthUser user) {
        return attemptsService.getAttempts(childId, user.getId(), testType);
    }

    @GetMapping("/attempts/{attemptId}")
    public AttemptResponse getAttempt(@PathVariable Long attemptId,
                                      @AuthenticationPrincipal AuthUser user) {
        return attemptsService.getAttempt(attemptId, user.getId());
    }

    @DeleteMapping("/attempts/{attemptId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAttempt(@PathVariable Long attemptId,
                              @AuthenticationPrincipal AuthUser user) {
        attemptsService.deleteAttempt(attemptId, user.getId());
    }
}

package ru.matrix.matrix.report;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.matrix.matrix.attempts.AttemptSummaryResponse;
import ru.matrix.matrix.auth.AuthUser;

@RestController
@RequestMapping("/api")
public class CenterSendController {
    private final CenterSendService centerSendService;

    public CenterSendController(CenterSendService centerSendService) {
        this.centerSendService = centerSendService;
    }

    @PostMapping("/attempts/{attemptId}/send")
    public AttemptSummaryResponse send(@PathVariable Long attemptId,
                                       @AuthenticationPrincipal AuthUser user,
                                       @Valid @RequestBody SendToCenterRequest request) {
        return centerSendService.send(attemptId, user.getId(), request);
    }
}

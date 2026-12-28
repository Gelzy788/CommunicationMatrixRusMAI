package ru.matrix.matrix.children;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.matrix.matrix.common.ApiException;
import ru.matrix.matrix.common.ErrorCode;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;

@Service
public class ChildrenService {
    private final ChildRepository childRepository;
    private final Clock clock;

    public ChildrenService(ChildRepository childRepository, Clock clock) {
        this.childRepository = childRepository;
        this.clock = clock;
    }

    public List<ChildResponse> getChildrenList(Long parentId) {
        return childRepository.findByParentIdOrderByCreatedAtAscChildIdAsc(parentId)
                .stream()
                .map(ChildResponse::toChildResponse)
                .toList();
    }

    @Transactional
    public ChildResponse addChild(Long userId, ChildRequest request) {
        ChildEntity newChild = new ChildEntity(userId,
                request.name().trim(),
                request.birthDate(),
                OffsetDateTime.now(clock));
        return ChildResponse.toChildResponse(childRepository.save(newChild));
    }

    public ChildResponse getChild(Long parentId, Long childId) {
        return ChildResponse.toChildResponse(findChildById(parentId, childId));
    }

    @Transactional
    public ChildResponse updateChild(Long parentId, Long childId, ChildRequest request) {
        ChildEntity child = findChildById(parentId, childId);
        child.setChildName(request.name().trim());
        child.setBirthDate(request.birthDate());
        return ChildResponse.toChildResponse(child);
    }

    @Transactional
    public void deleteChild(Long parentId, Long childId) {
        childRepository.delete(findChildById(parentId, childId));
    }

    private ChildEntity findChildById(Long parentId, Long childId) {
        return childRepository.findByChildIdAndParentId(childId, parentId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
    }
}

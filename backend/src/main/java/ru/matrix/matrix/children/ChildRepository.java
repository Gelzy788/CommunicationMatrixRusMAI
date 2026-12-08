package ru.matrix.matrix.children;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChildRepository extends JpaRepository<ChildEntity, Long> {

    List<ChildEntity> findByParentIdOrderByCreatedAtAscChildIdAsc(Long parentId);

    Optional<ChildEntity> findByChildIdAndParentId(Long childId, Long parentId);

    @Modifying
    @Query("DELETE FROM ChildEntity child WHERE child.parentId = :parentId")
    int deleteAllByParentId(@Param("parentId") Long parentId);
}

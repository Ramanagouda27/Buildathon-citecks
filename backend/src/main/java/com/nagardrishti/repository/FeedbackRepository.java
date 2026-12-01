package com.nagardrishti.repository;

import com.nagardrishti.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, String> {
    List<Feedback> findByRelatedId(String relatedId);
    List<Feedback> findByStatus(String status);
    List<Feedback> findByType(String type);
}
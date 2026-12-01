package com.nagardrishti.controller;

import com.nagardrishti.dto.FeedbackRequest;
import com.nagardrishti.entity.Feedback;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.FeedbackRepository;
import com.nagardrishti.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/feedback")
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public FeedbackController(FeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<Feedback> submitFeedback(@RequestBody FeedbackRequest request) {
        String userName = "Anonymous Citizen";
        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId()).orElse(null);
            if (user != null && user.getFullName() != null) {
                userName = user.getFullName();
            }
        }

        Feedback feedback = Feedback.builder()
                .userId(request.getUserId())
                .userName(userName)
                .type(request.getType())
                .relatedId(request.getRelatedId())
                .relatedName(request.getRelatedName())
                .description(request.getDescription())
                .complaintCategory(request.getComplaintCategory())
                .schemeReceived(request.getSchemeReceived())
                .amountReceived(request.getAmountReceived())
                .status("PENDING")
                .upvoteCount(0)
                .build();

        return ResponseEntity.ok(feedbackRepository.save(feedback));
    }

    @GetMapping("/related/{relatedId}")
    public ResponseEntity<List<Feedback>> getByRelatedId(@PathVariable String relatedId) {
        return ResponseEntity.ok(feedbackRepository.findByRelatedId(relatedId));
    }

    @GetMapping("/summary/{relatedId}")
    public ResponseEntity getSummary(@PathVariable String relatedId) {
        List<Feedback> list = feedbackRepository.findByRelatedId(relatedId);
        long total = list.size();
        long receivedCount = list.stream().filter(f -> Boolean.TRUE.equals(f.getSchemeReceived())).count();
        double totalAmount = list.stream().mapToDouble(f -> f.getAmountReceived() != null ? f.getAmountReceived() : 0.0).sum();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalResponses", total);
        summary.put("receivedCount", receivedCount);
        summary.put("totalAmountReported", totalAmount);
        return ResponseEntity.ok(summary);
    }

    @PutMapping("/{id}/upvote")
    public ResponseEntity<Feedback> upvote(@PathVariable String id) {
        return feedbackRepository.findById(id).map(fb -> {
            fb.setUpvoteCount(fb.getUpvoteCount() + 1);
            return ResponseEntity.ok(feedbackRepository.save(fb));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<Feedback>> getAllForAdmin() {
        return ResponseEntity.ok(feedbackRepository.findAll());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Feedback> updateStatus(@PathVariable String id, @RequestParam String status) {
        return feedbackRepository.findById(id).map(fb -> {
            fb.setStatus(status);
            return ResponseEntity.ok(feedbackRepository.save(fb));
        }).orElse(ResponseEntity.notFound().build());
    }
}
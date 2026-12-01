package com.nagardrishti.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedbacks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String userId;
    private String userName;
    private String type;
    private String relatedId;
    private String relatedName;

    @Column(length = 1000, nullable = false)
    private String description;

    private String complaintCategory;
    private Boolean schemeReceived;
    private Double amountReceived;

    @Builder.Default
    private String status = "PENDING";

    @Builder.Default
    private Integer upvoteCount = 0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
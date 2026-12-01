package com.nagardrishti.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String phoneNumber;

    @Column(nullable = false)
    private String password;

    private String fullName;
    private String email;
    private Integer age;
    private String gender;

    private String state;
    private String district;
    private String pincode;
    private String zone;
    private String ward;

    private String category;
    private Double annualIncome;

    @Builder.Default
    private Boolean bpl = false;

    private String educationLevel;
    private String occupation;

    @Builder.Default
    private Boolean disabled = false;

    private Integer disabilityPercentage;

    @Builder.Default
    private Boolean ownsLand = false;

    private Double landInAcres;

    @Builder.Default
    private String role = "CITIZEN";

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
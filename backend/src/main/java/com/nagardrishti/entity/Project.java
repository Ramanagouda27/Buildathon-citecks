package com.nagardrishti.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "projects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Project {
    @Id
    private String id;

    private String name;
    private String category;
    private String status;

    private String zone;
    private String pincode;
    private String ward;
    private String location;

    private Double budgetAllocated;
    private Double awardedValue;
    private Integer completionPercentage;

    @Column(length = 2000)
    private String description;
}
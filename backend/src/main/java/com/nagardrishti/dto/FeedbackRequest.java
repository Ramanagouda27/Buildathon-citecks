package com.nagardrishti.dto;

import lombok.Data;

@Data
public class FeedbackRequest {
    private String userId;
    private String type; // PROJECT_COMPLAINT or SCHEME_VERIFICATION
    private String relatedId;
    private String relatedName;
    private String description;
    private String complaintCategory;
    private Boolean schemeReceived;
    private Double amountReceived;
}
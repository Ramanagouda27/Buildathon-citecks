package com.nagardrishti.dto;

import lombok.Data;

@Data
public class AuthResponse {
    private String userId;
    private String fullName;
    private String phoneNumber;
    private String role;
    private String pincode;
    private String state;
    private String zone;
}
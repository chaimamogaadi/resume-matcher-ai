package com.resumematcher.dto;

import lombok.Data;

// Holds the data a user sends when registering
@Data
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
}
package com.resumematcher.dto;

import lombok.Data;

// Holds the data a user sends when logging in
@Data
public class LoginRequest {
    private String username;
    private String password;
}
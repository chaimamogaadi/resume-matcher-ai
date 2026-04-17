package com.resumematcher.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// What we send back after a successful login or register
@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;    // the JWT the frontend will store and send with every request
    private String username;
}
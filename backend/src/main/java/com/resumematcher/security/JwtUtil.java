package com.resumematcher.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

// Handles creating and validating JWT tokens
@Component
public class JwtUtil {

    // Reads the secret key from application.properties
    @Value("${app.jwt.secret}")
    private String jwtSecret;

    // Reads the expiration time from application.properties
    @Value("${app.jwt.expiration}")
    private long jwtExpiration;

    // Builds a signing key from the secret string
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    // Creates a new JWT token for a given username
    public String generateToken(String username) {
        return Jwts.builder()
                .setSubject(username)                          // who the token is about
                .setIssuedAt(new Date())                       // when it was created
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Extracts the username stored inside the token
    public String extractUsername(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // Returns true if the token is valid and not expired
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(getSigningKey()).build().parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
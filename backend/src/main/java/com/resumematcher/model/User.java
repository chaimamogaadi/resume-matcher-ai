package com.resumematcher.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data                  // Lombok: generates getters, setters, equals, hashCode, toString
@NoArgsConstructor     // Lombok: generates no-args constructor (required by JPA)
@AllArgsConstructor    // Lombok: generates constructor with all fields
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // auto-increment
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private String password; // stored as bcrypt hash

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Sets createdAt automatically before the record is first saved
    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
package com.resumematcher.repository;

import com.resumematcher.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Spring Data generates the SQL: SELECT * FROM users WHERE username = ?
    Optional<User> findByUsername(String username);

    // Used during registration to check if email is already taken
    boolean existsByEmail(String email);

    // Used during registration to check if username is already taken
    boolean existsByUsername(String username);
}
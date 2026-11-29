package com.example.smartlearn_ai.controller;

import com.example.smartlearn_ai.dto.RegisterRequest;
import com.example.smartlearn_ai.dto.UserResponse;
import com.example.smartlearn_ai.entity.User;
import com.example.smartlearn_ai.service.UserService;
import com.example.smartlearn_ai.dto.LoginRequest;
import com.example.smartlearn_ai.dto.LoginResponse;
import org.springframework.security.core.Authentication;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-learn-ai-henna.vercel.app"
})
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        User user = userService.registerUser(request);

        UserResponse response = new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
        
    }
    @PostMapping("/login")
public ResponseEntity<LoginResponse> login(
        @Valid @RequestBody LoginRequest request) {

    LoginResponse response = userService.loginUser(request);

    return ResponseEntity.ok(response);
}
@GetMapping("/me")
public ResponseEntity<UserResponse> getCurrentUser(
        Authentication authentication) {

    User user = (User) authentication.getPrincipal();

    UserResponse response = new UserResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole(),
            user.getCreatedAt()
    );

    return ResponseEntity.ok(response);
}
}
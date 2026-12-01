package com.nagardrishti.controller;

import com.nagardrishti.dto.AuthResponse;
import com.nagardrishti.dto.LoginRequest;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByPhoneNumber(request.getPhoneNumber());
        if (userOpt.isPresent() && userOpt.get().getPassword().equals(request.getPassword())) {
            User user = userOpt.get();
            AuthResponse response = new AuthResponse();
            response.setUserId(user.getId());
            response.setFullName(user.getFullName());
            response.setPhoneNumber(user.getPhoneNumber());
            response.setRole(user.getRole());
            response.setPincode(user.getPincode());
            response.setState(user.getState());
            response.setZone(user.getZone());
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(401).body("Invalid phone number or password");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User newUser) {
        if (userRepository.existsByPhoneNumber(newUser.getPhoneNumber())) {
            return ResponseEntity.badRequest().body("Phone number already registered");
        }
        if (newUser.getRole() == null || newUser.getRole().isBlank()) {
            newUser.setRole("CITIZEN");
        }
        User saved = userRepository.save(newUser);
        return ResponseEntity.ok(saved);
    }
}
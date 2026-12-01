package com.nagardrishti.controller;

import com.nagardrishti.entity.Scheme;
import com.nagardrishti.service.SchemeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/schemes")
@RequiredArgsConstructor
public class SchemeController {

    private final SchemeService schemeService;

    @GetMapping
    public ResponseEntity<List<Scheme>> getAllSchemes() {
        return ResponseEntity.ok(schemeService.getAllSchemes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Scheme> getSchemeById(@PathVariable String id) {
        Scheme scheme = schemeService.getSchemeById(id);
        return scheme != null ? ResponseEntity.ok(scheme) : ResponseEntity.notFound().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<Scheme>> searchSchemes(@RequestParam String q) {
        return ResponseEntity.ok(schemeService.searchSchemes(q));
    }

    @GetMapping("/eligible/{userId}")
    public ResponseEntity<List<Scheme>> getEligibleSchemes(@PathVariable String userId) {
        return ResponseEntity.ok(schemeService.getEligibleSchemes(userId));
    }
}
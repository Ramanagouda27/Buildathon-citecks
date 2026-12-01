
package com.nagardrishti.controller;

import com.nagardrishti.entity.Scheme;
import com.nagardrishti.service.SchemeService;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AiAssistantController {

    private final ChatClient chatClient;
    private final SchemeService schemeService;

    public AiAssistantController(
            ChatClient.Builder chatClientBuilder,
            SchemeService schemeService) {

        this.chatClient = chatClientBuilder.build();
        this.schemeService = schemeService;
    }

    public record CitizenProfile(
            Integer age,
            Double annualIncome,
            Boolean bpl,
            String pincode,
            String zone
    ) {}

    public record ChatRequest(
            String query,
            CitizenProfile profile
    ) {}

    @PostMapping("/assistant")
    public ResponseEntity<Map<String, String>> chatWithAssistant(
            @RequestBody ChatRequest request) {

        String userQuery = request.query() != null
                ? request.query()
                : "";

        CitizenProfile profile = request.profile();

        List<Scheme> allSchemes = schemeService.getAllSchemes();

        String schemesData = (allSchemes != null && !allSchemes.isEmpty())
                ? allSchemes.toString()
                : "No active schemes found.";

        String systemPrompt = """
                You are NagarDrishti AI, a warm, knowledgeable,
                and practical municipal welfare assistant for Indian citizens.

                Your role is to help citizens understand eligible welfare
                schemes, application strategies, and required documentation.

                Citizen Profile:
                - Age: %s
                - Annual Income: ₹%s
                - BPL Card Holder: %s
                - Pincode: %s
                - Zone: %s

                Available Municipal & Public Schemes Database:
                %s

                Instructions:
                1. Analyze the citizen's question against their profile
                   and available schemes.
                2. Give clear, direct, step-by-step guidance.
                3. Highlight specific eligibility criteria when relevant.
                4. Keep answers focused, practical, and formatted cleanly.
                5. Never invent scheme details or eligibility rules.
                """.formatted(
                profile != null && profile.age() != null
                        ? profile.age() : "Not specified",

                profile != null && profile.annualIncome() != null
                        ? profile.annualIncome() : "Not specified",

                profile != null && profile.bpl() != null
                        ? profile.bpl() : "Not specified",

                profile != null && profile.pincode() != null
                        ? profile.pincode() : "N/A",

                profile != null && profile.zone() != null
                        ? profile.zone() : "N/A",

                schemesData
        );

        String aiResponse = chatClient.prompt()
                .system(systemPrompt)
                .user(userQuery)
                .call()
                .content();

        if (aiResponse == null) {
            aiResponse = "I couldn't process your request at the moment. Please try again later.";
        }

        return ResponseEntity.ok(Map.of("response", aiResponse));
    }
}

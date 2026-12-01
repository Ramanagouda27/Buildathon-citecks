package com.nagardrishti.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nagardrishti.entity.Project;
import com.nagardrishti.entity.Scheme;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.ProjectRepository;
import com.nagardrishti.repository.SchemeRepository;
import com.nagardrishti.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SchemeRepository schemeRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(@NonNull String... args) throws Exception {
        if (userRepository.findByPhoneNumber("9999999999").isEmpty()) {
            userRepository.save(User.builder()
                    .fullName("Admin User")
                    .phoneNumber("9999999999")
                    .password("admin123")
                    .role("ADMIN")
                    .state("Karnataka")
                    .district("Bengaluru Urban")
                    .pincode("560001")
                    .zone("Central Zone")
                    .build());
        }

        if (schemeRepository.count() == 0 && projectRepository.count() == 0) {
            InputStream is = new ClassPathResource("seed_data.json").getInputStream();
            Map<String, Object> data = objectMapper.readValue(is, new TypeReference<>() {});

            List<Scheme> schemes = objectMapper.convertValue(data.get("schemes"), new TypeReference<>() {});
            List<Project> projects = objectMapper.convertValue(data.get("projects"), new TypeReference<>() {});

            schemeRepository.saveAll(schemes);
            projectRepository.saveAll(projects);
            System.out.println("Seeded " + schemes.size() + " schemes and " + projects.size() + " projects.");
        }
    }
}
package com.nagardrishti.service;

import com.nagardrishti.entity.Scheme;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.SchemeRepository;
import com.nagardrishti.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SchemeService {

    private final SchemeRepository schemeRepository;
    private final UserRepository userRepository;

    public List<Scheme> getAllSchemes() {
        return schemeRepository.findAll();
    }

    public List<Scheme> searchSchemes(String query) {
        return schemeRepository.searchSchemes(query);
    }

    public Scheme getSchemeById(String id) {
        return schemeRepository.findById(id).orElse(null);
    }

    public List<Scheme> getEligibleSchemes(String userId) {
        User user = userRepository.findById(userId).orElse(null);
        List<Scheme> allSchemes = schemeRepository.findAll();

        if (user == null) return allSchemes;

        return allSchemes.stream().filter(scheme -> {
            if (scheme.getMaxIncome() != null && user.getAnnualIncome() != null && user.getAnnualIncome() > scheme.getMaxIncome()) {
                return false;
            }
            if (Boolean.TRUE.equals(scheme.getRequiresBpl()) && !Boolean.TRUE.equals(user.getBpl())) {
                return false;
            }
            if (scheme.getMinAge() != null && user.getAge() != null && user.getAge() < scheme.getMinAge()) {
                return false;
            }
            if (scheme.getMaxAge() != null && user.getAge() != null && user.getAge() > scheme.getMaxAge()) {
                return false;
            }
            return true;
        }).collect(Collectors.toList());
    }
}
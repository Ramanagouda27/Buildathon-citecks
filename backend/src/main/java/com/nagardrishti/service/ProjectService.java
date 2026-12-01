package com.nagardrishti.service;

import com.nagardrishti.entity.Project;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.ProjectRepository;
import com.nagardrishti.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public List<Project> getMyAreaProjects(String userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return projectRepository.findAll();

        return projectRepository.findByPincodeOrZone(
                user.getPincode(),
                user.getZone() != null ? user.getZone() : ""
        );
    }

    public List<Project> searchByLocality(String pincode, String zone) {
        return projectRepository.findByPincodeOrZone(pincode, zone);
    }

    public Map<String, Object> getProjectStats(List<Project> projects) {
        Map<String, Object> stats = new HashMap<>();
        long total = projects.size();
        long completed = projects.stream().filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus())).count();
        long inProgress = projects.stream().filter(p -> "IN_PROGRESS".equalsIgnoreCase(p.getStatus())).count();
        long delayed = projects.stream().filter(p -> "DELAYED".equalsIgnoreCase(p.getStatus())).count();
        long planned = projects.stream().filter(p -> "PLANNED".equalsIgnoreCase(p.getStatus())).count();

        double totalBudget = projects.stream().mapToDouble(p -> p.getBudgetAllocated() != null ? p.getBudgetAllocated() : 0.0).sum();
        double totalSpent = projects.stream().mapToDouble(p -> p.getAwardedValue() != null ? p.getAwardedValue() : 0.0).sum();

        stats.put("totalProjects", total);
        stats.put("completedProjects", completed);
        stats.put("inProgressProjects", inProgress);
        stats.put("delayedProjects", delayed);
        stats.put("plannedProjects", planned);
        stats.put("totalBudgetAllocated", totalBudget);
        stats.put("totalBudgetSpent", totalSpent);

        return stats;
    }
}
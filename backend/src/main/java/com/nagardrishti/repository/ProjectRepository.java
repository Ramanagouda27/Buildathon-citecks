package com.nagardrishti.repository;

import com.nagardrishti.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, String> {
    @Query("SELECT p FROM Project p WHERE p.pincode = :pincode OR LOWER(p.zone) LIKE LOWER(CONCAT('%', :zone, '%'))")
    List<Project> findByPincodeOrZone(@Param("pincode") String pincode, @Param("zone") String zone);

    @Query("SELECT p FROM Project p WHERE LOWER(p.category) = LOWER(:category)")
    List<Project> findByCategory(@Param("category") String category);
}
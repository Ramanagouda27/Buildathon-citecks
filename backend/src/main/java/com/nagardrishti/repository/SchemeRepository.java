package com.nagardrishti.repository;

import com.nagardrishti.entity.Scheme;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SchemeRepository extends JpaRepository<Scheme, String> {
    @Query("SELECT s FROM Scheme s WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(s.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Scheme> searchSchemes(@Param("query") String query);

    @Query("SELECT s FROM Scheme s WHERE :category MEMBER OF s.category")
    List<Scheme> findByCategory(@Param("category") String category);
}
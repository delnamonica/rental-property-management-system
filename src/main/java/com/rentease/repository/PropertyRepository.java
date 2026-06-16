package com.rentease.repository;

import com.rentease.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByAvailableTrueOrderByCreatedAtDesc();
    List<Property> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}

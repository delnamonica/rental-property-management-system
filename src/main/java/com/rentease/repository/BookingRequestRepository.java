package com.rentease.repository;

import com.rentease.entity.BookingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRequestRepository extends JpaRepository<BookingRequest, Long> {
    List<BookingRequest> findByTenantIdOrderByRequestedAtDesc(Long tenantId);
    List<BookingRequest> findByPropertyOwnerIdOrderByRequestedAtDesc(Long ownerId);
}

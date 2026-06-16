package com.rentease.repository;

import com.rentease.entity.RentPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentPaymentRepository extends JpaRepository<RentPayment, Long> {
    List<RentPayment> findByBookingRequestTenantIdOrderByDueDateDesc(Long tenantId);
    List<RentPayment> findByBookingRequestPropertyOwnerIdOrderByDueDateDesc(Long ownerId);
}

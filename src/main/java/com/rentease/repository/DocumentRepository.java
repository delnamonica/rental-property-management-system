package com.rentease.repository;

import com.rentease.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByBookingRequestIdOrderByUploadedAtDesc(Long bookingRequestId);
}

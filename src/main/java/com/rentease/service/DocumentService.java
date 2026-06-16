package com.rentease.service;

import com.rentease.dto.DocumentResponse;
import com.rentease.dto.DocumentUploadRequest;
import com.rentease.entity.BookingRequest;
import com.rentease.entity.Document;
import com.rentease.entity.User;
import com.rentease.repository.BookingRequestRepository;
import com.rentease.repository.DocumentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final BookingRequestRepository bookingRequestRepository;
    private final CurrentUserService currentUserService;

    public DocumentService(DocumentRepository documentRepository,
                           BookingRequestRepository bookingRequestRepository,
                           CurrentUserService currentUserService) {
        this.documentRepository = documentRepository;
        this.bookingRequestRepository = bookingRequestRepository;
        this.currentUserService = currentUserService;
    }

    public DocumentResponse upload(String email, DocumentUploadRequest request) {
        User user = currentUserService.getCurrentUser(email);

        BookingRequest booking = bookingRequestRepository.findById(request.getBookingRequestId())
                .orElseThrow(() -> new IllegalStateException("Booking request not found"));

        if (!booking.getTenant().getId().equals(user.getId())) {
            throw new IllegalStateException("Only the booking tenant can upload documents");
        }

        Document document = new Document();
        document.setBookingRequest(booking);
        document.setFileName(request.getFileName());
        document.setFileType(request.getFileType());
        document.setFileUrl(request.getFileUrl());

        return toResponse(documentRepository.save(document));
    }

    public List<DocumentResponse> listByBooking(String email, Long bookingId) {
        User user = currentUserService.getCurrentUser(email);

        BookingRequest booking = bookingRequestRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking request not found"));

        boolean isTenant = booking.getTenant().getId().equals(user.getId());
        boolean isOwner = booking.getProperty().getOwner().getId().equals(user.getId());

        if (!isTenant && !isOwner) {
            throw new IllegalStateException("Not authorized to view these documents");
        }

        return documentRepository.findByBookingRequestIdOrderByUploadedAtDesc(bookingId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private DocumentResponse toResponse(Document document) {
        return new DocumentResponse(
                document.getId(),
                document.getBookingRequest().getId(),
                document.getFileName(),
                document.getFileType(),
                document.getFileUrl(),
                document.getUploadedAt()
        );
    }
}

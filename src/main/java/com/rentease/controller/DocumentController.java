package com.rentease.controller;

import com.rentease.dto.DocumentResponse;
import com.rentease.dto.DocumentUploadRequest;
import com.rentease.service.DocumentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public DocumentResponse upload(@AuthenticationPrincipal UserDetails user,
                                   @Valid @RequestBody DocumentUploadRequest request) {
        return documentService.upload(user.getUsername(), request);
    }

    @GetMapping("/booking/{bookingId}")
    @PreAuthorize("hasAnyRole('TENANT','OWNER')")
    public List<DocumentResponse> byBooking(@AuthenticationPrincipal UserDetails user,
                                            @PathVariable Long bookingId) {
        return documentService.listByBooking(user.getUsername(), bookingId);
    }
}

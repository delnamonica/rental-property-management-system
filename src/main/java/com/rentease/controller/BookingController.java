package com.rentease.controller;

import com.rentease.dto.BookingCreateRequest;
import com.rentease.dto.BookingResponse;
import com.rentease.dto.BookingStatusUpdateRequest;
import com.rentease.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public BookingResponse create(@AuthenticationPrincipal UserDetails user,
                                  @Valid @RequestBody BookingCreateRequest request) {
        return bookingService.createBooking(user.getUsername(), request);
    }

    @GetMapping("/tenant")
    @PreAuthorize("hasRole('TENANT')")
    public List<BookingResponse> tenantBookings(@AuthenticationPrincipal UserDetails user) {
        return bookingService.tenantBookings(user.getUsername());
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public List<BookingResponse> ownerBookings(@AuthenticationPrincipal UserDetails user) {
        return bookingService.ownerBookings(user.getUsername());
    }

    @PatchMapping("/{bookingId}/status")
    @PreAuthorize("hasRole('OWNER')")
    public BookingResponse updateStatus(@AuthenticationPrincipal UserDetails user,
                                        @PathVariable Long bookingId,
                                        @Valid @RequestBody BookingStatusUpdateRequest request) {
        return bookingService.updateStatus(user.getUsername(), bookingId, request.getStatus());
    }
}

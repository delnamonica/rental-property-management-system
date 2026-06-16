package com.rentease.service;

import com.rentease.dto.BookingCreateRequest;
import com.rentease.dto.BookingResponse;
import com.rentease.entity.BookingRequest;
import com.rentease.entity.BookingStatus;
import com.rentease.entity.Property;
import com.rentease.entity.Role;
import com.rentease.entity.User;
import com.rentease.repository.BookingRequestRepository;
import com.rentease.repository.PropertyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookingService {

    private final BookingRequestRepository bookingRequestRepository;
    private final PropertyRepository propertyRepository;
    private final CurrentUserService currentUserService;

    public BookingService(BookingRequestRepository bookingRequestRepository,
                          PropertyRepository propertyRepository,
                          CurrentUserService currentUserService) {
        this.bookingRequestRepository = bookingRequestRepository;
        this.propertyRepository = propertyRepository;
        this.currentUserService = currentUserService;
    }

    public BookingResponse createBooking(String email, BookingCreateRequest request) {
        User tenant = currentUserService.getCurrentUser(email);
        if (tenant.getRole() != Role.TENANT) {
            throw new IllegalStateException("Only tenants can create booking requests");
        }

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new IllegalStateException("Property not found"));

        if (!property.isAvailable()) {
            throw new IllegalStateException("Property is not available");
        }

        BookingRequest booking = new BookingRequest();
        booking.setTenant(tenant);
        booking.setProperty(property);
        booking.setMessage(request.getMessage());
        booking.setStatus(BookingStatus.PENDING);

        return toResponse(bookingRequestRepository.save(booking));
    }

    public List<BookingResponse> tenantBookings(String email) {
        User tenant = currentUserService.getCurrentUser(email);
        return bookingRequestRepository.findByTenantIdOrderByRequestedAtDesc(tenant.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<BookingResponse> ownerBookings(String email) {
        User owner = currentUserService.getCurrentUser(email);
        return bookingRequestRepository.findByPropertyOwnerIdOrderByRequestedAtDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public BookingResponse updateStatus(String email, Long bookingId, BookingStatus status) {
        User owner = currentUserService.getCurrentUser(email);

        BookingRequest booking = bookingRequestRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking request not found"));

        if (!booking.getProperty().getOwner().getId().equals(owner.getId())) {
            throw new IllegalStateException("You can only update bookings for your properties");
        }

        booking.setStatus(status);
        return toResponse(bookingRequestRepository.save(booking));
    }

    private BookingResponse toResponse(BookingRequest booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getProperty().getId(),
                booking.getProperty().getTitle(),
                booking.getTenant().getId(),
                booking.getTenant().getFullName(),
                booking.getMessage(),
                booking.getStatus(),
                booking.getRequestedAt()
        );
    }
}

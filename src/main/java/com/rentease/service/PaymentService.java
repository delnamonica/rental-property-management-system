package com.rentease.service;

import com.rentease.dto.PaymentResponse;
import com.rentease.dto.PaymentScheduleRequest;
import com.rentease.entity.BookingRequest;
import com.rentease.entity.PaymentStatus;
import com.rentease.entity.RentPayment;
import com.rentease.entity.User;
import com.rentease.repository.BookingRequestRepository;
import com.rentease.repository.RentPaymentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    private final RentPaymentRepository rentPaymentRepository;
    private final BookingRequestRepository bookingRequestRepository;
    private final CurrentUserService currentUserService;

    public PaymentService(RentPaymentRepository rentPaymentRepository,
                          BookingRequestRepository bookingRequestRepository,
                          CurrentUserService currentUserService) {
        this.rentPaymentRepository = rentPaymentRepository;
        this.bookingRequestRepository = bookingRequestRepository;
        this.currentUserService = currentUserService;
    }

    public PaymentResponse schedulePayment(String email, PaymentScheduleRequest request) {
        User owner = currentUserService.getCurrentUser(email);

        BookingRequest booking = bookingRequestRepository.findById(request.getBookingRequestId())
                .orElseThrow(() -> new IllegalStateException("Booking request not found"));

        if (!booking.getProperty().getOwner().getId().equals(owner.getId())) {
            throw new IllegalStateException("Only owner can schedule payment for this booking");
        }

        RentPayment payment = new RentPayment();
        payment.setBookingRequest(booking);
        payment.setAmount(request.getAmount());
        payment.setDueDate(request.getDueDate());
        payment.setStatus(PaymentStatus.PENDING);

        return toResponse(rentPaymentRepository.save(payment));
    }

    public PaymentResponse markPaid(String email, Long paymentId, String transactionReference) {
        User tenant = currentUserService.getCurrentUser(email);

        RentPayment payment = rentPaymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalStateException("Payment not found"));

        if (!payment.getBookingRequest().getTenant().getId().equals(tenant.getId())) {
            throw new IllegalStateException("Only assigned tenant can pay this rent");
        }

        payment.setStatus(PaymentStatus.PAID);
        payment.setTransactionReference(transactionReference);
        payment.setPaidDate(LocalDateTime.now());

        return toResponse(rentPaymentRepository.save(payment));
    }

    public List<PaymentResponse> tenantPayments(String email) {
        User tenant = currentUserService.getCurrentUser(email);
        return rentPaymentRepository.findByBookingRequestTenantIdOrderByDueDateDesc(tenant.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PaymentResponse> ownerPayments(String email) {
        User owner = currentUserService.getCurrentUser(email);
        return rentPaymentRepository.findByBookingRequestPropertyOwnerIdOrderByDueDateDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private PaymentResponse toResponse(RentPayment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getBookingRequest().getId(),
                payment.getAmount(),
                payment.getDueDate(),
                payment.getPaidDate(),
                payment.getStatus(),
                payment.getTransactionReference()
        );
    }
}

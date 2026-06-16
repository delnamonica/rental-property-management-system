package com.rentease.controller;

import com.rentease.dto.PaymentPayRequest;
import com.rentease.dto.PaymentResponse;
import com.rentease.dto.PaymentScheduleRequest;
import com.rentease.service.PaymentService;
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
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/schedule")
    @PreAuthorize("hasRole('OWNER')")
    public PaymentResponse schedule(@AuthenticationPrincipal UserDetails user,
                                    @Valid @RequestBody PaymentScheduleRequest request) {
        return paymentService.schedulePayment(user.getUsername(), request);
    }

    @PostMapping("/{paymentId}/pay")
    @PreAuthorize("hasRole('TENANT')")
    public PaymentResponse pay(@AuthenticationPrincipal UserDetails user,
                               @PathVariable Long paymentId,
                               @Valid @RequestBody PaymentPayRequest request) {
        return paymentService.markPaid(user.getUsername(), paymentId, request.getTransactionReference());
    }

    @GetMapping("/tenant")
    @PreAuthorize("hasRole('TENANT')")
    public List<PaymentResponse> tenantPayments(@AuthenticationPrincipal UserDetails user) {
        return paymentService.tenantPayments(user.getUsername());
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public List<PaymentResponse> ownerPayments(@AuthenticationPrincipal UserDetails user) {
        return paymentService.ownerPayments(user.getUsername());
    }
}

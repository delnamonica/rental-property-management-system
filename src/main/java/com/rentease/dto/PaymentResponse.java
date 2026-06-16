package com.rentease.dto;

import com.rentease.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        Long bookingRequestId,
        BigDecimal amount,
        LocalDate dueDate,
        LocalDateTime paidDate,
        PaymentStatus status,
        String transactionReference
) {
}

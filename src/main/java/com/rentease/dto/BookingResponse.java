package com.rentease.dto;

import com.rentease.entity.BookingStatus;

import java.time.LocalDateTime;

public record BookingResponse(
        Long id,
        Long propertyId,
        String propertyTitle,
        Long tenantId,
        String tenantName,
        String message,
        BookingStatus status,
        LocalDateTime requestedAt
) {
}

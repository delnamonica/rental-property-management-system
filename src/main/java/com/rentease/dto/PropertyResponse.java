package com.rentease.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PropertyResponse(
        Long id,
        String title,
        String description,
        String address,
        BigDecimal monthlyRent,
        boolean available,
        Long ownerId,
        String ownerName,
        LocalDateTime createdAt
) {
}

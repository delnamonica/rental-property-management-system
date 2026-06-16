package com.rentease.dto;

import java.time.LocalDateTime;

public record DocumentResponse(
        Long id,
        Long bookingRequestId,
        String fileName,
        String fileType,
        String fileUrl,
        LocalDateTime uploadedAt
) {
}

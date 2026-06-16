package com.rentease.dto;

import jakarta.validation.constraints.NotNull;

public class BookingCreateRequest {

    @NotNull
    private Long propertyId;

    private String message;

    public Long getPropertyId() {
        return propertyId;
    }

    public void setPropertyId(Long propertyId) {
        this.propertyId = propertyId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

package com.rentease.dto;

import jakarta.validation.constraints.NotBlank;

public class PaymentPayRequest {

    @NotBlank
    private String transactionReference;

    public String getTransactionReference() {
        return transactionReference;
    }

    public void setTransactionReference(String transactionReference) {
        this.transactionReference = transactionReference;
    }
}

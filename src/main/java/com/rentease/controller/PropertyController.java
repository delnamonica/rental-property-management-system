package com.rentease.controller;

import com.rentease.dto.PropertyRequest;
import com.rentease.dto.PropertyResponse;
import com.rentease.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping("/available")
    public List<PropertyResponse> listAvailable() {
        return propertyService.listAvailableProperties();
    }

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public PropertyResponse create(@AuthenticationPrincipal UserDetails user,
                                   @Valid @RequestBody PropertyRequest request) {
        return propertyService.createProperty(user.getUsername(), request);
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('OWNER')")
    public List<PropertyResponse> mine(@AuthenticationPrincipal UserDetails user) {
        return propertyService.listOwnerProperties(user.getUsername());
    }

    @PatchMapping("/{propertyId}/availability")
    @PreAuthorize("hasRole('OWNER')")
    public PropertyResponse updateAvailability(@AuthenticationPrincipal UserDetails user,
                                               @PathVariable Long propertyId,
                                               @RequestParam boolean available) {
        return propertyService.updateAvailability(user.getUsername(), propertyId, available);
    }
}

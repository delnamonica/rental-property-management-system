package com.rentease.service;

import com.rentease.dto.PropertyRequest;
import com.rentease.dto.PropertyResponse;
import com.rentease.entity.Property;
import com.rentease.entity.Role;
import com.rentease.entity.User;
import com.rentease.repository.PropertyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final CurrentUserService currentUserService;

    public PropertyService(PropertyRepository propertyRepository, CurrentUserService currentUserService) {
        this.propertyRepository = propertyRepository;
        this.currentUserService = currentUserService;
    }

    public PropertyResponse createProperty(String email, PropertyRequest request) {
        User owner = currentUserService.getCurrentUser(email);
        if (owner.getRole() != Role.OWNER) {
            throw new IllegalStateException("Only owners can add properties");
        }

        Property property = new Property();
        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setAddress(request.getAddress());
        property.setMonthlyRent(request.getMonthlyRent());
        property.setOwner(owner);

        return toResponse(propertyRepository.save(property));
    }

    public List<PropertyResponse> listAvailableProperties() {
        return propertyRepository.findByAvailableTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PropertyResponse> listOwnerProperties(String email) {
        User owner = currentUserService.getCurrentUser(email);
        return propertyRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PropertyResponse updateAvailability(String email, Long propertyId, boolean available) {
        User owner = currentUserService.getCurrentUser(email);

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property not found"));

        if (!property.getOwner().getId().equals(owner.getId())) {
            throw new IllegalStateException("You can only update your own property");
        }

        property.setAvailable(available);
        return toResponse(propertyRepository.save(property));
    }

    private PropertyResponse toResponse(Property property) {
        return new PropertyResponse(
                property.getId(),
                property.getTitle(),
                property.getDescription(),
                property.getAddress(),
                property.getMonthlyRent(),
                property.isAvailable(),
                property.getOwner().getId(),
                property.getOwner().getFullName(),
                property.getCreatedAt()
        );
    }
}

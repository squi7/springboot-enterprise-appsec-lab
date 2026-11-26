package com.user.api.learning_crud.dto;

import java.time.Instant;

public record UserResponse(
        Long id,
        String name,
        String email,
        Integer age,
        Instant createdAT,
        Instant updateAT
) {
}

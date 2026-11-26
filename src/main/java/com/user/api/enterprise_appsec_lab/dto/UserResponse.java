package com.user.api.enterprise_appsec_lab.dto;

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

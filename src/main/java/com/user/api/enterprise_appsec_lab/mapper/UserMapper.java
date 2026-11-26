package com.user.api.enterprise_appsec_lab.mapper;

import com.user.api.enterprise_appsec_lab.dto.UserResponse;
import com.user.api.enterprise_appsec_lab.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAge(),
                user.getCreatedAt(),
                user.getUpdateAt()
        );
    }
}

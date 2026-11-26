package com.user.api.learning_crud.mapper;

import com.user.api.learning_crud.dto.UserResponse;
import com.user.api.learning_crud.entity.User;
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

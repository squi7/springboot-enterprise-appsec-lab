package com.user.api.enterprise_appsec_lab.service;

import com.user.api.enterprise_appsec_lab.dto.UserRequest;
import com.user.api.enterprise_appsec_lab.dto.UserResponse;
import com.user.api.enterprise_appsec_lab.dto.UserUpdateRequest;
import com.user.api.enterprise_appsec_lab.entity.User;
import com.user.api.enterprise_appsec_lab.exception.EmailAlreadyExistsException;
import com.user.api.enterprise_appsec_lab.exception.UserNotFoundException;
import com.user.api.enterprise_appsec_lab.mapper.UserMapper;
import com.user.api.enterprise_appsec_lab.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.transaction.annotation.Transactional
public class UserService {
    private final UserRepository userRepository;
    private  final UserMapper userMapper;

    public UserService(
            UserRepository userRepository,
            UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    // CREATE
    public UserResponse createUser(UserRequest request) {
        String normalizedEmail = normalizeEmail(request.email());

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        User user = new User (
                request.name().trim(),
                normalizedEmail,
                request.age()
        );

        User savedUser = userRepository.save(user);

        return userMapper.toResponse(savedUser);
    }

    // READ ALL - pagination
    @Transactional( readOnly= true)
    public Page<UserResponse> getUsers(Pageable pageable) {
        return userRepository.findAll(pageable)
                .map(userMapper::toResponse);
    }

    // READ BY ID
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = findUserOrThrow(id);

        return userMapper.toResponse(user);
    }

    // UPDATE - PARTIAL UPDATE
    public UserResponse updateUser(
            Long id,
            UserUpdateRequest request
    ) {
        User user = findUserOrThrow(id);

        if (request.name() == null
                && request.email() == null
                && request.age() == null) {
            throw new IllegalArgumentException("At least onse field must be provided");
        }

        String name = request.name() != null
                ? request.name().trim()
                : user.getName();

        String email = request.email() != null
                ? normalizeEmail(request.email())
                : user.getEmail();

        Integer age = request.age() != null
                ? request.age()
                : user.getAge();

        if (request.name() != null && name.isBlank()){
            throw new IllegalArgumentException(
                    "Name must not be blank"
            );
        }

        if (request.email() != null
                && userRepository.existsByEmailIgnoreCaseAndIdNot(
                        email, id
        )) {
            throw new EmailAlreadyExistsException(email);
        }

        user.update(name, email, age);

        // JPA dirty checking upadates the entity at transaction commit.
        return userMapper.toResponse(user);
    }

    // DELETE
    public void deleteUser(Long id) {
        User user = findUserOrThrow(id);

        userRepository.delete(user);
    }

    // INTERNAL HELPER
    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow( () -> new UserNotFoundException(id));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }
}

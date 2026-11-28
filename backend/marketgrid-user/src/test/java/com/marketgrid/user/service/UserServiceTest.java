package com.marketgrid.user.service;

import com.marketgrid.user.config.JwtUtil;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(1L);
        sampleUser.setName("Test User");
        sampleUser.setEmail("test@marketgrid.com");
        sampleUser.setPassword("plainPassword123");
        sampleUser.setRole("USER");
    }

    @Test
    @DisplayName("Should successfully register a new user with encoded password")
    void signup_Success() {
        when(userRepository.existsByEmail("test@marketgrid.com")).thenReturn(false);
        when(passwordEncoder.encode("plainPassword123")).thenReturn("encodedPassword_XYZ");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User result = userService.signup(sampleUser);

        assertThat(result).isNotNull();
        assertThat(result.getEmail()).isEqualTo("test@marketgrid.com");
        assertThat(result.getPassword()).isEqualTo("encodedPassword_XYZ");
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Should throw exception when signing up with existing email (Negative Test)")
    void signup_EmailAlreadyExists_ThrowsException() {
        when(userRepository.existsByEmail("test@marketgrid.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.signup(sampleUser))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Email already exists");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should login successfully with correct credentials and return JWT")
    void login_Success() {
        when(userRepository.findByEmail("test@marketgrid.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("plainPassword123", sampleUser.getPassword())).thenReturn(true);
        when(jwtUtil.generateToken("test@marketgrid.com", "USER")).thenReturn("mocked.jwt.token");

        String token = userService.login("test@marketgrid.com", "plainPassword123");

        assertThat(token).isEqualTo("mocked.jwt.token");
        verify(jwtUtil, times(1)).generateToken("test@marketgrid.com", "USER");
    }

    @Test
    @DisplayName("Should throw exception when password does not match (Negative Test)")
    void login_InvalidPassword_ThrowsException() {
        when(userRepository.findByEmail("test@marketgrid.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("wrongPassword", sampleUser.getPassword())).thenReturn(false);

        assertThatThrownBy(() -> userService.login("test@marketgrid.com", "wrongPassword"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invalid credentials");
    }

    @Test
    @DisplayName("Should throw exception when user email is not found (Negative Test)")
    void login_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail("unknown@marketgrid.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.login("unknown@marketgrid.com", "password"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invalid credentials");
    }
}

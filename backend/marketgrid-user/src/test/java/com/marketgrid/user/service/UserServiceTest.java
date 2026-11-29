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

import java.util.Arrays;
import java.util.List;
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

    @Test
    @DisplayName("Should find user by email successfully")
    void getUserByEmail_Success() {
        when(userRepository.findByEmail("test@marketgrid.com")).thenReturn(Optional.of(sampleUser));

        User user = userService.getUserByEmail("test@marketgrid.com");

        assertThat(user).isNotNull();
        assertThat(user.getName()).isEqualTo("Test User");
    }

    @Test
    @DisplayName("Should throw exception when getting non-existent email (Negative Test)")
    void getUserByEmail_NotFound_ThrowsException() {
        when(userRepository.findByEmail("absent@marketgrid.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserByEmail("absent@marketgrid.com"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("User not found");
    }

    @Test
    @DisplayName("Should retrieve all users for administrative review")
    void getAllUsers_ReturnsList() {
        User u2 = new User();
        u2.setId(2L);
        u2.setName("User Two");
        u2.setEmail("u2@marketgrid.com");

        when(userRepository.findAll()).thenReturn(Arrays.asList(sampleUser, u2));

        List<User> users = userService.getAllUsers();

        assertThat(users).hasSize(2);
        assertThat(users.get(0).getEmail()).isEqualTo("test@marketgrid.com");
        assertThat(users.get(1).getEmail()).isEqualTo("u2@marketgrid.com");
    }

    @Test
    @DisplayName("Should update user details and encode new password if provided")
    void updateUser_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.encode("newPassword456")).thenReturn("hashedNewPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User updateData = new User();
        updateData.setName("Updated Name");
        updateData.setEmail("updated@marketgrid.com");
        updateData.setPassword("newPassword456");
        updateData.setRole("ADMIN");

        User updated = userService.updateUser(1L, updateData);

        assertThat(updated.getName()).isEqualTo("Updated Name");
        assertThat(updated.getEmail()).isEqualTo("updated@marketgrid.com");
        assertThat(updated.getPassword()).isEqualTo("hashedNewPassword");
        assertThat(updated.getRole()).isEqualTo("ADMIN");
    }

    @Test
    @DisplayName("Should delete user by ID")
    void deleteUser_Success() {
        when(userRepository.existsById(1L)).thenReturn(true);
        doNothing().when(userRepository).deleteById(1L);

        userService.deleteUser(1L);

        verify(userRepository, times(1)).deleteById(1L);
    }
}

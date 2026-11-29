package com.marketgrid.user.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketgrid.user.config.JwtUtil;
import com.marketgrid.user.dto.LoginRequest;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class UserControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserService userService;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private UserController userController;

    private ObjectMapper objectMapper;
    private User testUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(userController).build();
        objectMapper = new ObjectMapper();

        testUser = new User();
        testUser.setId(10L);
        testUser.setName("John Doe");
        testUser.setEmail("john@example.com");
        testUser.setPassword("password123");
        testUser.setRole("USER");
    }

    @Test
    @DisplayName("POST /users/signup - Success creates a new user")
    void signup_Success() throws Exception {
        when(userService.signup(any(User.class))).thenReturn(testUser);

        mockMvc.perform(post("/users/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUser)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User registered successfully"))
                .andExpect(jsonPath("$.data.email").value("john@example.com"));
    }

    @Test
    @DisplayName("POST /users/signup - Returns 403 Forbidden when registering as ADMIN")
    void signup_AdminRoleForbidden() throws Exception {
        User adminUser = new User();
        adminUser.setName("Malicious Admin");
        adminUser.setEmail("hacker@marketgrid.com");
        adminUser.setPassword("secretPass123");
        adminUser.setRole("ADMIN");

        mockMvc.perform(post("/users/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminUser)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Admin registration is not allowed"));
    }

    @Test
    @DisplayName("POST /users/login - Success returns JWT token")
    void login_Success() throws Exception {
        LoginRequest req = new LoginRequest("john@example.com", "password123");
        when(userService.login("john@example.com", "password123")).thenReturn("mocked.valid.jwt");

        mockMvc.perform(post("/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("mocked.valid.jwt"));
    }

    @Test
    @DisplayName("GET /users/by-email - Returns user profile without password")
    void getUserByEmail_Success() throws Exception {
        when(userService.getUserByEmail("john@example.com")).thenReturn(testUser);

        mockMvc.perform(get("/users/by-email")
                        .param("email", "john@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("John Doe"))
                .andExpect(jsonPath("$.data.password").doesNotExist());
    }

    @Test
    @DisplayName("GET /users - Administrative endpoint returns list of all users")
    void getAllUsers_AdminSuccess() throws Exception {
        doNothing().when(jwtUtil).validateToken("adminToken");
        when(userService.getAllUsers()).thenReturn(Arrays.asList(testUser));

        mockMvc.perform(get("/users")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].email").value("john@example.com"));
    }

    @Test
    @DisplayName("PUT /users/{id} - Admin can update user details")
    void updateUser_Success() throws Exception {
        doNothing().when(jwtUtil).validateToken("adminToken");
        when(userService.updateUser(eq(10L), any(User.class))).thenReturn(testUser);

        mockMvc.perform(put("/users/10")
                        .header("Authorization", "Bearer adminToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUser)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User updated successfully"));
    }

    @Test
    @DisplayName("DELETE /users/{id} - Admin can delete user account")
    void deleteUser_Success() throws Exception {
        doNothing().when(jwtUtil).validateToken("adminToken");
        doNothing().when(userService).deleteUser(10L);

        mockMvc.perform(delete("/users/10")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User deleted successfully"));
    }
}

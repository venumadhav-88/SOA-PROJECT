package com.marketgrid.vendor.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketgrid.vendor.config.JwtUtil;
import com.marketgrid.vendor.entity.BusinessAddress;
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.repository.VendorRepository;
import com.marketgrid.vendor.service.VendorService;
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

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class VendorControllerTest {

    private MockMvc mockMvc;

    @Mock
    private VendorService vendorService;

    @Mock
    private VendorRepository vendorRepository;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private VendorController vendorController;

    private ObjectMapper objectMapper;
    private Vendor sampleVendor;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(vendorController).build();
        objectMapper = new ObjectMapper();

        sampleVendor = new Vendor();
        sampleVendor.setId(1L);
        sampleVendor.setName("Apex TechZone Labs");
        sampleVendor.setEmail("vaishu@gmail.com");
        sampleVendor.setAddress(new BusinessAddress("42 Silicon Alley", "Tech City", "US"));
    }

    @Test
    @DisplayName("GET /vendors - Admin can retrieve all registered merchants")
    void getAllVendors_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(vendorService.getAllVendors()).thenReturn(List.of(sampleVendor));

        mockMvc.perform(get("/vendors")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Apex TechZone Labs"));
    }

    @Test
    @DisplayName("POST /vendors - Creates new merchant profile linked to authenticated email")
    void createVendor_Success() throws Exception {
        when(jwtUtil.getEmailFromToken("vendorToken")).thenReturn("vaishu@gmail.com");
        when(vendorService.createVendor(any(Vendor.class))).thenReturn(sampleVendor);

        mockMvc.perform(post("/vendors")
                        .header("Authorization", "Bearer vendorToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleVendor)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Vendor profile created successfully"))
                .andExpect(jsonPath("$.data.email").value("vaishu@gmail.com"));
    }

    @Test
    @DisplayName("GET /vendors/{id} - Admin can retrieve specific merchant profile")
    void getVendorById_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(vendorService.getVendorById(1L)).thenReturn(sampleVendor);

        mockMvc.perform(get("/vendors/1")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("GET /vendors/by-email - Resolves merchant record by query email")
    void getVendorByEmail_Success() throws Exception {
        when(vendorService.getVendorByEmail("vaishu@gmail.com")).thenReturn(sampleVendor);

        mockMvc.perform(get("/vendors/by-email")
                        .param("email", "vaishu@gmail.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Apex TechZone Labs"));
    }
}

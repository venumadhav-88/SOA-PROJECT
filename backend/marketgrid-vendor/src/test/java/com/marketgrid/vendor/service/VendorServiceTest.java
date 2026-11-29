package com.marketgrid.vendor.service;

import com.marketgrid.vendor.entity.BusinessAddress;
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.repository.VendorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class VendorServiceTest {

    @Mock
    private VendorRepository vendorRepository;

    @InjectMocks
    private VendorService vendorService;

    private Vendor sampleVendor;

    @BeforeEach
    void setUp() {
        sampleVendor = new Vendor();
        sampleVendor.setId(10L);
        sampleVendor.setName("Tech Corp");
        sampleVendor.setEmail("vendor@techcorp.com");
        sampleVendor.setAddress(new BusinessAddress("123 Tech Way", "Silicon Valley", "USA"));
    }

    @Test
    @DisplayName("Should successfully create a new vendor profile")
    void createVendor_Success() {
        when(vendorRepository.existsByEmail("vendor@techcorp.com")).thenReturn(false);
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Vendor created = vendorService.createVendor(sampleVendor);

        assertThat(created).isNotNull();
        assertThat(created.getName()).isEqualTo("Tech Corp");
        assertThat(created.getAddress().getCity()).isEqualTo("Silicon Valley");
        verify(vendorRepository, times(1)).save(any(Vendor.class));
    }

    @Test
    @DisplayName("Should reject vendor creation if email already registered (Negative Test)")
    void createVendor_DuplicateEmail_ThrowsException() {
        when(vendorRepository.existsByEmail("vendor@techcorp.com")).thenReturn(true);

        assertThatThrownBy(() -> vendorService.createVendor(sampleVendor))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("already registered");

        verify(vendorRepository, never()).save(any(Vendor.class));
    }

    @Test
    @DisplayName("Should retrieve vendor by ID successfully")
    void getVendorById_Success() {
        when(vendorRepository.findById(10L)).thenReturn(Optional.of(sampleVendor));

        Vendor found = vendorService.getVendorById(10L);

        assertThat(found).isNotNull();
        assertThat(found.getId()).isEqualTo(10L);
    }

    @Test
    @DisplayName("Should throw exception when vendor ID does not exist (Negative Test)")
    void getVendorById_NotFound_ThrowsException() {
        when(vendorRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.getVendorById(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Vendor not found");
    }

    @Test
    @DisplayName("Should retrieve vendor by authenticated email")
    void getVendorByEmail_Success() {
        when(vendorRepository.findByEmail("vendor@techcorp.com")).thenReturn(Optional.of(sampleVendor));

        Vendor found = vendorService.getVendorByEmail("vendor@techcorp.com");

        assertThat(found).isNotNull();
        assertThat(found.getEmail()).isEqualTo("vendor@techcorp.com");
    }

    @Test
    @DisplayName("Should retrieve all vendors for administrative view")
    void getAllVendors_ReturnsList() {
        Vendor v2 = new Vendor();
        v2.setId(11L);
        v2.setName("Second Vendor");

        when(vendorRepository.findAll()).thenReturn(Arrays.asList(sampleVendor, v2));

        List<Vendor> vendors = vendorService.getAllVendors();

        assertThat(vendors).hasSize(2);
        assertThat(vendors.get(0).getName()).isEqualTo("Tech Corp");
    }

    @Test
    @DisplayName("Should search vendors by keyword")
    void searchVendors_Success() {
        when(vendorRepository.findByNameContainingIgnoreCase("tech")).thenReturn(List.of(sampleVendor));

        List<Vendor> result = vendorService.searchVendors("tech");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Tech Corp");
    }

    @Test
    @DisplayName("Should update vendor profile information")
    void updateVendor_Success() {
        when(vendorRepository.findById(10L)).thenReturn(Optional.of(sampleVendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Vendor updatePayload = new Vendor();
        updatePayload.setName("Tech Corp International");
        updatePayload.setAddress(new BusinessAddress("456 Innovation Blvd", "Austin", "USA"));

        Vendor updated = vendorService.updateVendor(10L, updatePayload);

        assertThat(updated.getName()).isEqualTo("Tech Corp International");
        assertThat(updated.getAddress().getCity()).isEqualTo("Austin");
        verify(vendorRepository, times(1)).save(sampleVendor);
    }

    @Test
    @DisplayName("Should delete vendor when existing")
    void deleteVendor_Success() {
        when(vendorRepository.existsById(10L)).thenReturn(true);
        doNothing().when(vendorRepository).deleteById(10L);

        vendorService.deleteVendor(10L);

        verify(vendorRepository, times(1)).deleteById(10L);
    }

    @Test
    @DisplayName("Should throw exception when attempting to delete non-existent vendor (Negative Test)")
    void deleteVendor_NotFound_ThrowsException() {
        when(vendorRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> vendorService.deleteVendor(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Vendor not found");

        verify(vendorRepository, never()).deleteById(anyLong());
    }
}

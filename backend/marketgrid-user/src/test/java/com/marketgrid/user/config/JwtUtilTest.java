package com.marketgrid.user.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

public class JwtUtilTest {

    private JwtUtil jwtUtil;
    private final String secret = "5367566B59703373367639792F423F4528482B4D6251655468576D5A71347437";

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", secret);
    }

    @Test
    @DisplayName("Should generate valid JWT token with subject and role claim")
    void generateToken_Success() {
        String token = jwtUtil.generateToken("dev@marketgrid.com", "ADMIN");

        assertThat(token).isNotBlank();
        assertThat(token.split("\\.")).hasSize(3); // Header.Payload.Signature
    }

    @Test
    @DisplayName("Should parse and extract the correct email subject from token")
    void getEmailFromToken_ExtractsCorrectEmail() {
        String token = jwtUtil.generateToken("alice@marketgrid.com", "USER");

        String email = jwtUtil.getEmailFromToken(token);

        assertThat(email).isEqualTo("alice@marketgrid.com");
    }

    @Test
    @DisplayName("Should validate token successfully without throwing exception")
    void validateToken_Success() {
        String token = jwtUtil.generateToken("vendor@marketgrid.com", "VENDOR");

        jwtUtil.validateToken(token); // should not throw
    }

    @Test
    @DisplayName("Should throw exception when validating invalid or tampered token (Negative Test)")
    void validateToken_TamperedToken_ThrowsException() {
        String invalidToken = "eyJhbGciOiJIUzI1NiJ9.invalidpayload.invalidsignature";

        assertThatThrownBy(() -> jwtUtil.validateToken(invalidToken))
                .isInstanceOf(Exception.class);
    }
}

package com.marketgrid.gateway.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

import static org.assertj.core.api.Assertions.assertThat;

public class SecurityConfigTest {

    private SecurityConfig securityConfig;
    private final String secret = "5367566B59703373367639792F423F4528482B4D6251655468576D5A71347437";

    @BeforeEach
    void setUp() {
        securityConfig = new SecurityConfig();
        ReflectionTestUtils.setField(securityConfig, "secret", secret);
    }

    @Test
    @DisplayName("Should configure CORS to allow credentials and expected HTTP methods")
    void corsConfigurationSource_PermitsExpectedMethods() {
        CorsConfigurationSource source = securityConfig.corsConfigurationSource();
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/products").build());

        CorsConfiguration config = source.getCorsConfiguration(exchange);

        assertThat(config).isNotNull();
        assertThat(config.getAllowCredentials()).isTrue();
        assertThat(config.getAllowedMethods()).contains("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS");
        assertThat(config.getAllowedHeaders()).contains("Authorization", "Content-Type");
    }
}

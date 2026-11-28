package com.marketgrid.gateway.config;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.CredentialsExpiredException;
import org.springframework.security.authentication.ReactiveAuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.SecurityWebFiltersOrder;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.ServerAuthenticationEntryPoint;
import org.springframework.security.web.server.authentication.AuthenticationWebFilter;
import org.springframework.security.web.server.authentication.ServerAuthenticationConverter;
import org.springframework.security.web.server.authorization.ServerAccessDeniedHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.LocalDateTime;
import java.util.*;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Value("${jwt.secret}")
    private String secret;

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedHeaders(Arrays.asList("Origin", "Content-Type", "Accept", "Authorization", "X-Requested-With", "X-Internal-Service"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        AuthenticationWebFilter jwtFilter = new AuthenticationWebFilter(new JwtAuthenticationManager());
        jwtFilter.setServerAuthenticationConverter(new JwtAuthenticationConverter());

        return http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .httpBasic(httpBasic -> httpBasic.disable())
                .formLogin(formLogin -> formLogin.disable())
                .authorizeExchange(exchanges -> exchanges
                        // Actuator health/info endpoints
                        .pathMatchers("/actuator/**").permitAll()
                        
                        // Public endpoints
                        .pathMatchers(HttpMethod.OPTIONS).permitAll()
                        .pathMatchers(HttpMethod.POST, "/users/signup", "/users/login").permitAll()
                        .pathMatchers(HttpMethod.POST, "/products/intent-search").permitAll()
                        .pathMatchers(HttpMethod.GET, "/products", "/products/**").permitAll()
                        
                        // MarketGrid Intelligence Endpoints (Digital Twin, Chaos Lab, Autopilot, Trust Ledger)
                        .pathMatchers("/intelligence/**").hasAuthority("ADMIN")
                        
                        // Product endpoints allowing VENDOR or ADMIN
                        .pathMatchers(HttpMethod.POST, "/products", "/products/**").hasAnyAuthority("ADMIN", "VENDOR")
                        .pathMatchers(HttpMethod.PUT, "/products", "/products/**").hasAnyAuthority("ADMIN", "VENDOR")
                        .pathMatchers(HttpMethod.DELETE, "/products", "/products/**").hasAnyAuthority("ADMIN", "VENDOR")
                        
                        // Vendor endpoints allowing VENDOR or ADMIN
                        .pathMatchers(HttpMethod.GET, "/vendors").hasAnyAuthority("ADMIN", "VENDOR")
                        .pathMatchers(HttpMethod.DELETE, "/vendors/**").hasAnyAuthority("ADMIN", "VENDOR")
                        .pathMatchers(HttpMethod.PUT, "/vendors/**").hasAnyAuthority("ADMIN", "VENDOR")
                        .pathMatchers("/vendors/**").hasAnyAuthority("ADMIN", "VENDOR")
                        
                        // Order endpoints allowing USER or ADMIN
                        .pathMatchers(HttpMethod.DELETE, "/orders/**").hasAuthority("ADMIN")
                        .pathMatchers(HttpMethod.PUT, "/orders/**").hasAuthority("ADMIN")
                        .pathMatchers("/orders/**").hasAnyAuthority("ADMIN", "USER")
                        
                        // Master Admin User Management
                        .pathMatchers(HttpMethod.GET, "/users").hasAuthority("ADMIN")
                        .pathMatchers(HttpMethod.PUT, "/users/**").hasAuthority("ADMIN")
                        .pathMatchers(HttpMethod.DELETE, "/users/**").hasAuthority("ADMIN")
                        
                        // All other endpoints require authentication
                        .anyExchange().authenticated()
                )
                .addFilterAt(jwtFilter, SecurityWebFiltersOrder.AUTHENTICATION)
                .exceptionHandling(exceptionHandling -> exceptionHandling
                        .authenticationEntryPoint(new CustomAuthenticationEntryPoint())
                        .accessDeniedHandler(new CustomAccessDeniedHandler())
                )
                .build();
    }

    private static Mono<Void> writeErrorResponse(ServerHttpResponse response, HttpStatus status, String message) {
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> errorDetails = new LinkedHashMap<>();
        errorDetails.put("success", false);
        errorDetails.put("message", message);
        errorDetails.put("status", status.value());
        errorDetails.put("timestamp", LocalDateTime.now().toString());

        try {
            byte[] bytes = objectMapper.writeValueAsBytes(errorDetails);
            DataBuffer buffer = response.bufferFactory().wrap(bytes);
            return response.writeWith(Mono.just(buffer));
        } catch (JsonProcessingException e) {
            byte[] fallback = ("{\"success\":false,\"message\":\"" + message + "\"}").getBytes(StandardCharsets.UTF_8);
            return response.writeWith(Mono.just(response.bufferFactory().wrap(fallback)));
        }
    }

    private static class CustomAuthenticationEntryPoint implements ServerAuthenticationEntryPoint {
        @Override
        public Mono<Void> commence(ServerWebExchange exchange, AuthenticationException ex) {
            String msg = ex instanceof CredentialsExpiredException ? "JWT Token has expired" : "Authentication failed: " + ex.getMessage();
            return writeErrorResponse(exchange.getResponse(), HttpStatus.UNAUTHORIZED, msg);
        }
    }

    private static class CustomAccessDeniedHandler implements ServerAccessDeniedHandler {
        @Override
        public Mono<Void> handle(ServerWebExchange exchange, org.springframework.security.access.AccessDeniedException denied) {
            return writeErrorResponse(exchange.getResponse(), HttpStatus.FORBIDDEN, "Access Denied: Insufficient permissions for this resource");
        }
    }

    private class JwtAuthenticationConverter implements ServerAuthenticationConverter {
        @Override
        public Mono<Authentication> convert(ServerWebExchange exchange) {
            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                return Mono.just(new UsernamePasswordAuthenticationToken(token, token));
            }
            return Mono.empty();
        }
    }

    private class JwtAuthenticationManager implements ReactiveAuthenticationManager {
        @Override
        public Mono<Authentication> authenticate(Authentication authentication) {
            String token = authentication.getCredentials().toString();
            try {
                Claims claims = Jwts.parserBuilder()
                        .setSigningKey(getSigningKey())
                        .build()
                        .parseClaimsJws(token)
                        .getBody();

                String email = claims.getSubject();
                String role = claims.get("role", String.class);
                
                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(role);
                UsernamePasswordAuthenticationToken auth = 
                    new UsernamePasswordAuthenticationToken(email, null, Collections.singletonList(authority));
                return Mono.just(auth);
            } catch (ExpiredJwtException e) {
                return Mono.error(new CredentialsExpiredException("Token expired", e));
            } catch (SignatureException | MalformedJwtException e) {
                return Mono.error(new BadCredentialsException("Invalid token signature or format", e));
            } catch (Exception e) {
                return Mono.error(new BadCredentialsException("Invalid token", e));
            }
        }
    }
}

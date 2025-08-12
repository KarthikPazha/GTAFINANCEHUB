package com.gta.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    @Bean
    public RouteLocator routes(RouteLocatorBuilder builder) {
        return builder.routes()
                // Authentication Service
                .route("auth-service", r -> r.path("/api/auth/**")
                        .uri("http://localhost:8081"))
                
                // Account Service
                .route("account-service", r -> r.path("/api/accounts/**")
                        .uri("http://localhost:8082"))
                
                // Transaction Service
                .route("transaction-service", r -> r.path("/api/transactions/**")
                        .uri("http://localhost:8083"))
                
                // Loan Service
                .route("loan-service", r -> r.path("/api/loans/**")
                        .uri("http://localhost:8084"))
                
                // Market Data Service
                .route("market-service", r -> r.path("/api/market/**")
                        .uri("http://localhost:8085"))
                
                // Credit Score Service
                .route("credit-service", r -> r.path("/api/credit/**")
                        .uri("http://localhost:8086"))
                
                // Budget Service
                .route("budget-service", r -> r.path("/api/budget/**")
                        .uri("http://localhost:8087"))
                
                // Investment Service
                .route("investment-service", r -> r.path("/api/investments/**")
                        .uri("http://localhost:8088"))
                
                // Bill Pay Service
                .route("billpay-service", r -> r.path("/api/billpay/**")
                        .uri("http://localhost:8089"))
                
                // Fraud Detection Service
                .route("fraud-service", r -> r.path("/api/fraud/**")
                        .uri("http://localhost:8090"))
                        
                .build();
    }

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.addAllowedOriginPattern("*");
        corsConfig.addAllowedMethod("*");
        corsConfig.addAllowedHeader("*");
        corsConfig.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new CorsWebFilter(source);
    }
}

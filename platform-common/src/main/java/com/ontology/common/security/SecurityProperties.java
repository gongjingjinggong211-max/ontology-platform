package com.ontology.common.security;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "ontology.security")
public class SecurityProperties {

    private String jwtSecret = "ontology-platform-default-secret-change-in-production";
    private long jwtExpireSeconds = 86400;
    private List<String> excludePaths = new ArrayList<>();

    {
        excludePaths.add("/api/auth/login");
        excludePaths.add("/api/auth/register");
        excludePaths.add("/swagger-ui/**");
        excludePaths.add("/v3/api-docs/**");
        excludePaths.add("/actuator/health");
    }
}

package com.ontology.common.security;

import lombok.Getter;

import java.util.List;

@Getter
public class OntologyUser {

    private final String userId;
    private final String tenantId;
    private final List<String> roles;

    public OntologyUser(String userId, String tenantId) {
        this.userId = userId;
        this.tenantId = tenantId;
        this.roles = List.of("ROLE_USER");
    }

    public OntologyUser(String userId, String tenantId, List<String> roles) {
        this.userId = userId;
        this.tenantId = tenantId;
        this.roles = roles;
    }
}

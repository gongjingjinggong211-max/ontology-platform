package com.ontology.common.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

public final class ContextUtil {

    private ContextUtil() {}

    public static Optional<OntologyUser> currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof OntologyUser user) {
            return Optional.of(user);
        }
        return Optional.empty();
    }

    public static String currentUserId() {
        return currentUser().map(OntologyUser::getUserId).orElse(null);
    }

    public static String currentTenantId() {
        return currentUser().map(OntologyUser::getTenantId).orElse(null);
    }
}

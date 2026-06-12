package com.ontology.common.security;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import lombok.extern.slf4j.Slf4j;

import java.time.Instant;

@Slf4j
public final class JwtUtil {

    private JwtUtil() {}

    public static String generate(String userId, String tenantId, String secret, long expireSeconds) {
        return JWT.create()
                .withSubject(userId)
                .withClaim("tenantId", tenantId)
                .withExpiresAt(Instant.now().plusSeconds(expireSeconds))
                .sign(Algorithm.HMAC256(secret));
    }

    public static DecodedJWT verify(String token, String secret) {
        return JWT.require(Algorithm.HMAC256(secret)).build().verify(token);
    }

    public static String getUserId(DecodedJWT jwt) {
        return jwt.getSubject();
    }

    public static String getTenantId(DecodedJWT jwt) {
        return jwt.getClaim("tenantId").asString();
    }
}

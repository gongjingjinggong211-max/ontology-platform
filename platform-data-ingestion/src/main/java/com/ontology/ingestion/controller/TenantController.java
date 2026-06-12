package com.ontology.ingestion.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.Tenant;
import com.ontology.common.service.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    @GetMapping
    public ApiResponse<PageResult<Tenant>> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(tenantService.listByPage(page, pageSize, keyword));
    }

    @GetMapping("/{id}")
    public ApiResponse<Tenant> get(@PathVariable Long id) {
        return ApiResponse.ok(tenantService.getById(id));
    }

    @PostMapping
    public ApiResponse<Tenant> create(@RequestBody Map<String, String> body) {
        return ApiResponse.ok(tenantService.create(body.get("name"), body.get("code")));
    }

    @PutMapping("/{id}")
    public ApiResponse<Tenant> update(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok(tenantService.updateTenant(id, body.get("name")));
    }
}

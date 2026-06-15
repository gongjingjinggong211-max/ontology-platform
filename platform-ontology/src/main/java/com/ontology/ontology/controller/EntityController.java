package com.ontology.ontology.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.OntologyEntity;
import com.ontology.ontology.service.EntityService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/ontology/entities")
@RequiredArgsConstructor
public class EntityController {

    private final EntityService entityService;

    @GetMapping
    public ApiResponse<PageResult<OntologyEntity>> list(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(entityService.listByProject(page, pageSize, projectId));
    }

    @GetMapping("/tree")
    public ApiResponse<List<Map<String, Object>>> tree(@PathVariable Long projectId) {
        return ApiResponse.ok(entityService.buildTree(projectId));
    }

    @GetMapping("/{id}")
    public ApiResponse<OntologyEntity> get(@PathVariable Long projectId, @PathVariable Long id) {
        return ApiResponse.ok(entityService.getById(id));
    }

    @PostMapping
    public ApiResponse<OntologyEntity> create(@PathVariable Long projectId, @RequestBody Map<String, Object> body) {
        return ApiResponse.ok(entityService.create(projectId,
                (String) body.get("name"), (String) body.get("category"),
                toLong(body.get("parentId")), (String) body.get("owlIri"),
                (String) body.get("description")));
    }

    @PutMapping("/{id}")
    public ApiResponse<OntologyEntity> update(@PathVariable Long projectId, @PathVariable Long id,
                                               @RequestBody Map<String, Object> body) {
        return ApiResponse.ok(entityService.update(id,
                (String) body.get("name"), (String) body.get("category"),
                toLong(body.get("parentId")), (String) body.get("owlIri"),
                (String) body.get("description")));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long projectId, @PathVariable Long id) {
        entityService.delete(id);
        return ApiResponse.ok();
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        return null;
    }
}

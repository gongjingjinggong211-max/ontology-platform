package com.ontology.ontology.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.model.entity.OntologyAttribute;
import com.ontology.ontology.service.AttributeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/ontology/entities/{entityId}/attributes")
@RequiredArgsConstructor
public class AttributeController {

    private final AttributeService attributeService;

    @GetMapping
    public ApiResponse<List<OntologyAttribute>> list(@PathVariable Long projectId, @PathVariable Long entityId) {
        return ApiResponse.ok(attributeService.listByEntity(entityId));
    }

    @GetMapping("/{id}")
    public ApiResponse<OntologyAttribute> get(@PathVariable Long projectId, @PathVariable Long entityId,
                                               @PathVariable Long id) {
        return ApiResponse.ok(attributeService.getById(id));
    }

    @PostMapping
    public ApiResponse<OntologyAttribute> create(@PathVariable Long projectId, @PathVariable Long entityId,
                                                  @RequestBody Map<String, String> body) {
        return ApiResponse.ok(attributeService.create(entityId,
                body.get("name"), body.get("dataType"), body.get("owlIri")));
    }

    @PutMapping("/{id}")
    public ApiResponse<OntologyAttribute> update(@PathVariable Long projectId, @PathVariable Long entityId,
                                                  @PathVariable Long id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok(attributeService.update(id,
                body.get("name"), body.get("dataType"), body.get("owlIri")));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long projectId, @PathVariable Long entityId,
                                     @PathVariable Long id) {
        attributeService.delete(id);
        return ApiResponse.ok();
    }
}

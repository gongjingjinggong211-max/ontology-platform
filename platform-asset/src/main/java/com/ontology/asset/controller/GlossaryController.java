package com.ontology.asset.controller;

import com.ontology.asset.service.GlossaryService;
import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.GlossaryTerm;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/glossary")
@RequiredArgsConstructor
public class GlossaryController {

    private final GlossaryService glossaryService;

    @GetMapping
    public ApiResponse<PageResult<GlossaryTerm>> list(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(glossaryService.listByPage(page, pageSize, projectId, keyword));
    }

    @GetMapping("/{id}")
    public ApiResponse<GlossaryTerm> get(@PathVariable Long projectId, @PathVariable Long id) {
        return ApiResponse.ok(glossaryService.getById(id));
    }

    @PostMapping
    public ApiResponse<GlossaryTerm> create(@PathVariable Long projectId, @RequestBody Map<String, String> body) {
        return ApiResponse.ok(glossaryService.create(projectId,
                body.get("term"), body.get("definition"),
                body.get("category"), body.get("domain")));
    }

    @PutMapping("/{id}")
    public ApiResponse<GlossaryTerm> update(@PathVariable Long projectId, @PathVariable Long id,
                                             @RequestBody Map<String, String> body) {
        return ApiResponse.ok(glossaryService.update(id,
                body.get("term"), body.get("definition"),
                body.get("category"), body.get("domain")));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long projectId, @PathVariable Long id) {
        glossaryService.delete(id);
        return ApiResponse.ok();
    }
}

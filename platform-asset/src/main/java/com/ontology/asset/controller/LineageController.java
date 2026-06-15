package com.ontology.asset.controller;

import com.ontology.asset.service.LineageService;
import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.LineageSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/lineage")
@RequiredArgsConstructor
public class LineageController {

    private final LineageService lineageService;

    @GetMapping
    public ApiResponse<PageResult<LineageSummary>> list(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(lineageService.listByPage(page, pageSize, projectId));
    }

    @GetMapping("/graph")
    public ApiResponse<Map<String, Object>> getGraph(
            @PathVariable Long projectId,
            @RequestParam Long attributeId) {
        return ApiResponse.ok(lineageService.getLineageGraph(projectId, attributeId));
    }

    @GetMapping("/impact/{attributeId}")
    public ApiResponse<List<Map<String, Object>>> impactAnalysis(
            @PathVariable Long projectId,
            @PathVariable Long attributeId) {
        return ApiResponse.ok(lineageService.impactAnalysis(attributeId));
    }

    @PostMapping
    public ApiResponse<LineageSummary> addLineage(
            @PathVariable Long projectId,
            @RequestBody Map<String, Object> body) {
        Long source = toLong(body.get("sourceAttrId"));
        Long target = toLong(body.get("targetAttrId"));
        String transform = (String) body.get("transform");
        return ApiResponse.ok(lineageService.addLineage(projectId, source, target, transform));
    }

    @PostMapping("/batch")
    public ApiResponse<Map<String, Object>> batchAdd(
            @PathVariable Long projectId,
            @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> edges = (List<Map<String, Object>>) body.get("edges");
        int count = lineageService.batchAddLineage(projectId, edges);
        return ApiResponse.ok(Map.of("count", count));
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        return null;
    }
}

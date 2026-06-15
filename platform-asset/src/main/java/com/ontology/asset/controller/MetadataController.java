package com.ontology.asset.controller;

import com.ontology.asset.service.MetadataService;
import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.MetaAttribute;
import com.ontology.common.model.entity.MetaClass;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/metadata")
@RequiredArgsConstructor
public class MetadataController {

    private final MetadataService metadataService;

    @GetMapping("/classes")
    public ApiResponse<PageResult<MetaClass>> listClasses(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(metadataService.listClasses(page, pageSize, projectId, keyword));
    }

    @GetMapping("/classes/{classId}")
    public ApiResponse<MetaClass> getClass(@PathVariable Long projectId, @PathVariable Long classId) {
        return ApiResponse.ok(metadataService.getClassDetail(classId));
    }

    @GetMapping("/classes/{classId}/attributes")
    public ApiResponse<List<MetaAttribute>> listAttributes(@PathVariable Long projectId, @PathVariable Long classId) {
        return ApiResponse.ok(metadataService.listAttributes(classId));
    }

    @PostMapping("/import")
    public ApiResponse<Map<String, Object>> importSchema(
            @PathVariable Long projectId,
            @RequestBody Map<String, Object> body) {
        Long datasourceId = toLong(body.get("datasourceId"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> tables = (List<Map<String, Object>>) body.get("tables");
        int count = metadataService.importFromDiscovery(projectId, datasourceId, tables);
        return ApiResponse.ok(Map.of("imported", count));
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        return null;
    }
}

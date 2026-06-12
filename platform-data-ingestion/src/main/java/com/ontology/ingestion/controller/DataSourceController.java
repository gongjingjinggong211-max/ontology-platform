package com.ontology.ingestion.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.DataSource;
import com.ontology.ingestion.service.DataSourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/datasources")
@RequiredArgsConstructor
public class DataSourceController {

    private final DataSourceService dataSourceService;

    @GetMapping
    public ApiResponse<PageResult<DataSource>> list(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(dataSourceService.listByProject(page, pageSize, projectId));
    }

    @GetMapping("/{id}")
    public ApiResponse<DataSource> get(@PathVariable Long projectId, @PathVariable Long id) {
        return ApiResponse.ok(dataSourceService.getById(id));
    }

    @PostMapping
    public ApiResponse<DataSource> create(@PathVariable Long projectId, @RequestBody Map<String, Object> body) {
        String name = (String) body.get("name");
        String type = (String) body.get("type");
        @SuppressWarnings("unchecked")
        Map<String, Object> config = (Map<String, Object>) body.get("connectionConfig");
        return ApiResponse.ok(dataSourceService.create(projectId, name, type, config));
    }

    @PutMapping("/{id}")
    public ApiResponse<DataSource> update(@PathVariable Long projectId, @PathVariable Long id,
                                           @RequestBody Map<String, Object> body) {
        String name = (String) body.get("name");
        @SuppressWarnings("unchecked")
        Map<String, Object> config = (Map<String, Object>) body.get("connectionConfig");
        return ApiResponse.ok(dataSourceService.update(id, name, config));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long projectId, @PathVariable Long id) {
        dataSourceService.delete(id);
        return ApiResponse.ok();
    }

    @PostMapping("/{id}/test")
    public ApiResponse<Boolean> testConnection(@PathVariable Long projectId, @PathVariable Long id) {
        boolean ok = dataSourceService.testConnection(id);
        return ApiResponse.ok(ok);
    }

    @GetMapping("/{id}/schema")
    public ApiResponse<Object> discoverSchema(@PathVariable Long projectId, @PathVariable Long id) {
        return ApiResponse.ok(dataSourceService.discoverSchema(id));
    }

    @GetMapping("/{id}/preview")
    public ApiResponse<Object> previewData(@PathVariable Long projectId, @PathVariable Long id,
                                            @RequestParam String table,
                                            @RequestParam(defaultValue = "20") int limit) {
        return ApiResponse.ok(dataSourceService.previewData(id, table, limit));
    }
}

package com.ontology.ontology.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.OntologyActivity;
import com.ontology.ontology.service.ActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/ontology/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;

    @GetMapping
    public ApiResponse<PageResult<OntologyActivity>> list(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(activityService.listByProject(page, pageSize, projectId));
    }

    @GetMapping("/{id}")
    public ApiResponse<OntologyActivity> get(@PathVariable Long projectId, @PathVariable Long id) {
        return ApiResponse.ok(activityService.getById(id));
    }

    @PostMapping
    public ApiResponse<OntologyActivity> create(@PathVariable Long projectId, @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Long> inputs = (List<Long>) body.get("inputEntities");
        @SuppressWarnings("unchecked")
        List<Long> outputs = (List<Long>) body.get("outputEntities");
        return ApiResponse.ok(activityService.create(projectId,
                (String) body.get("name"), (String) body.get("description"), inputs, outputs));
    }

    @PutMapping("/{id}")
    public ApiResponse<OntologyActivity> update(@PathVariable Long projectId, @PathVariable Long id,
                                                 @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Long> inputs = (List<Long>) body.get("inputEntities");
        @SuppressWarnings("unchecked")
        List<Long> outputs = (List<Long>) body.get("outputEntities");
        return ApiResponse.ok(activityService.update(id,
                (String) body.get("name"), (String) body.get("description"), inputs, outputs));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long projectId, @PathVariable Long id) {
        activityService.delete(id);
        return ApiResponse.ok();
    }
}

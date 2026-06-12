package com.ontology.ingestion.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.Project;
import com.ontology.common.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ApiResponse<PageResult<Project>> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(projectService.listByPage(page, pageSize, keyword));
    }

    @GetMapping("/{id}")
    public ApiResponse<Project> get(@PathVariable Long id) {
        return ApiResponse.ok(projectService.getById(id));
    }

    @PostMapping
    public ApiResponse<Project> create(@RequestBody Map<String, String> body) {
        return ApiResponse.ok(projectService.create(
                body.get("name"),
                body.get("description")));
    }

    @PutMapping("/{id}")
    public ApiResponse<Project> update(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok(projectService.updateProject(
                id, body.get("name"), body.get("description"), body.get("status")));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ApiResponse.ok();
    }
}

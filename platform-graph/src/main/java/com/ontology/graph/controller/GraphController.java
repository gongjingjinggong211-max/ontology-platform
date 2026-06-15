package com.ontology.graph.controller;

import com.ontology.common.core.ApiResponse;
import com.ontology.graph.service.GraphService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects/{projectId}/graph")
@RequiredArgsConstructor
public class GraphController {

    private final GraphService graphService;

    @GetMapping("/entity/{iri}")
    public ApiResponse<Map<String, Object>> getEntityGraph(
            @PathVariable Long projectId,
            @PathVariable String iri,
            @RequestParam(defaultValue = "2") int depth) {
        return ApiResponse.ok(graphService.getEntitySubgraph(iri, depth));
    }

    @PostMapping("/sparql")
    public ApiResponse<Object> sparql(@PathVariable Long projectId, @RequestBody Map<String, String> body) {
        return ApiResponse.ok(graphService.executeSparql(body.get("query")));
    }

    @GetMapping("/export")
    public ApiResponse<Object> export(@PathVariable Long projectId,
                                       @RequestParam(defaultValue = "jsonld") String format) {
        return ApiResponse.ok(graphService.exportRdf(format));
    }
}

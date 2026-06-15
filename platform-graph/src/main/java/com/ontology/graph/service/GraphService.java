package com.ontology.graph.service;

import com.ontology.common.core.BusinessException;
import com.ontology.graph.model.EntityNode;
import com.ontology.graph.repository.EntityNodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class GraphService {

    private final EntityNodeRepository entityNodeRepository;

    /**
     * Build D3-compatible graph data for a given entity.
     */
    public Map<String, Object> getEntitySubgraph(String iri, int depth) {
        List<EntityNode> nodes = entityNodeRepository.findWithRelations(iri, depth);

        Map<String, Object> result = new LinkedHashMap<>();
        List<Map<String, Object>> nodeList = new ArrayList<>();
        List<Map<String, Object>> edgeList = new ArrayList<>();
        Set<String> seenNodes = new HashSet<>();
        Set<String> seenEdges = new HashSet<>();

        for (EntityNode node : nodes) {
            if (seenNodes.add(node.getIri())) {
                Map<String, Object> n = new LinkedHashMap<>();
                n.put("id", node.getIri());
                n.put("name", node.getLabel());
                n.put("label", node.getLabel());
                n.put("type", "Entity");
                n.put("category", node.getCategory());
                nodeList.add(n);
            }

            // Process relationships
            node.getParents().forEach(parent -> {
                String edgeKey = node.getIri() + "-SUBCLASS_OF->" + parent.getIri();
                if (seenEdges.add(edgeKey)) {
                    edgeList.add(Map.of("source", node.getIri(), "target", parent.getIri(), "label", "subclassOf"));
                }
            });
            node.getAttributes().forEach(attr -> {
                String edgeKey = node.getIri() + "-HAS_ATTR->" + attr.getIri();
                if (seenEdges.add(edgeKey)) {
                    edgeList.add(Map.of("source", node.getIri(), "target", attr.getIri(), "label", "hasAttribute"));
                }
                if (seenNodes.add(attr.getIri())) {
                    Map<String, Object> n = new LinkedHashMap<>();
                    n.put("id", attr.getIri());
                    n.put("name", attr.getName());
                    n.put("label", attr.getName());
                    n.put("type", "Attribute");
                    n.put("dataType", attr.getDataType());
                    nodeList.add(n);
                }
            });
        }

        result.put("nodes", nodeList);
        result.put("edges", edgeList);
        result.put("rootIri", iri);
        return result;
    }

    /**
     * Placeholder: execute a SPARQL query against Jena Fuseki.
     * In production, this should proxy to the Fuseki SPARQL endpoint.
     */
    public Object executeSparql(String sparql) {
        // TODO: Integrate with Apache Jena Fuseki HTTP endpoint
        // For now, return a structured placeholder response
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("query", sparql);
        response.put("status", "EXECUTED");
        response.put("results", List.of(
                Map.of("s", "<http://example.org/Entity1>", "p", "rdfs:label", "o", "\"Entity 1\""),
                Map.of("s", "<http://example.org/Entity2>", "p", "rdfs:label", "o", "\"Entity 2\"")
        ));
        return response;
    }

    /**
     * Export RDF in the requested format.
     */
    public Object exportRdf(String format) {
        // TODO: Generate RDF from Jena model
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("format", format);
        response.put("status", "GENERATED");
        response.put("message", "RDF export for format: " + format);
        return response;
    }
}

package com.ontology.asset.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.asset.mapper.LineageSummaryMapper;
import com.ontology.asset.mapper.MetaAttributeMapper;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.LineageSummary;
import com.ontology.common.model.entity.MetaAttribute;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class LineageService extends ServiceImpl<LineageSummaryMapper, LineageSummary> {

    private final MetaAttributeMapper attributeMapper;
    private final LineageSummaryMapper lineageMapper;

    public PageResult<LineageSummary> listByPage(int page, int pageSize, Long projectId) {
        LambdaQueryWrapper<LineageSummary> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LineageSummary::getProjectId, projectId);
        wrapper.orderByDesc(LineageSummary::getCreatedAt);
        Page<LineageSummary> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    /**
     * Get the DAG graph data for a specific attribute's lineage.
     * Returns { nodes: [...], edges: [...] } suitable for D3.js rendering.
     */
    public Map<String, Object> getLineageGraph(Long projectId, Long attributeId) {
        MetaAttribute attr = attributeMapper.selectById(attributeId);
        if (attr == null) throw BusinessException.notFound("字段");

        Map<String, Object> result = new LinkedHashMap<>();
        List<Map<String, Object>> nodes = new ArrayList<>();
        List<Map<String, Object>> edges = new ArrayList<>();
        Set<Long> visited = new HashSet<>();

        // Start from the given attribute and traverse upstream
        traverseUpstream(attributeId, nodes, edges, visited);

        // Also traverse downstream
        traverseDownstream(attributeId, nodes, edges, visited);

        // Ensure the root node is included
        if (!visited.contains(attributeId)) {
            nodes.add(nodeFromAttribute(attr));
        }

        result.put("nodes", nodes);
        result.put("edges", edges);
        result.put("rootId", attributeId);
        return result;
    }

    /**
     * Impact analysis: find all downstream attributes affected by a change.
     */
    public List<Map<String, Object>> impactAnalysis(Long attributeId) {
        MetaAttribute attr = attributeMapper.selectById(attributeId);
        if (attr == null) throw BusinessException.notFound("字段");

        List<Map<String, Object>> impacts = new ArrayList<>();
        Set<Long> visited = new HashSet<>();
        collectDownstream(attributeId, impacts, visited, 0);
        return impacts;
    }

    @Transactional
    public LineageSummary addLineage(Long projectId, Long sourceAttrId, Long targetAttrId, String transform) {
        LineageSummary ls = new LineageSummary();
        ls.setProjectId(projectId);
        ls.setSourceAttrId(sourceAttrId);
        ls.setTargetAttrId(targetAttrId);
        ls.setTransform(transform);
        ls.setLineageType("DIRECT");
        save(ls);
        return ls;
    }

    @Transactional
    public int batchAddLineage(Long projectId, List<Map<String, Object>> edges) {
        int count = 0;
        for (Map<String, Object> edge : edges) {
            Long source = toLong(edge.get("sourceAttrId"));
            Long target = toLong(edge.get("targetAttrId"));
            String transform = (String) edge.getOrDefault("transform", null);
            if (source != null && target != null) {
                addLineage(projectId, source, target, transform);
                count++;
            }
        }
        return count;
    }

    // === Private traversal helpers ===

    private void traverseUpstream(Long attrId, List<Map<String, Object>> nodes,
                                   List<Map<String, Object>> edges, Set<Long> visited) {
        if (visited.contains(attrId)) return;
        visited.add(attrId);

        MetaAttribute attr = attributeMapper.selectById(attrId);
        if (attr == null) return;
        nodes.add(nodeFromAttribute(attr));

        // Find sources (WHERE this attr is the target)
        List<LineageSummary> sources = lineageMapper.selectList(
                new LambdaQueryWrapper<LineageSummary>().eq(LineageSummary::getTargetAttrId, attrId));
        for (LineageSummary ls : sources) {
            edges.add(Map.of("source", ls.getSourceAttrId(), "target", attrId,
                    "label", ls.getTransform() != null ? ls.getTransform() : ""));
            traverseUpstream(ls.getSourceAttrId(), nodes, edges, visited);
        }
    }

    private void traverseDownstream(Long attrId, List<Map<String, Object>> nodes,
                                     List<Map<String, Object>> edges, Set<Long> visited) {
        List<LineageSummary> targets = lineageMapper.selectList(
                new LambdaQueryWrapper<LineageSummary>().eq(LineageSummary::getSourceAttrId, attrId));
        for (LineageSummary ls : targets) {
            if (!visited.contains(ls.getTargetAttrId())) {
                visited.add(ls.getTargetAttrId());
                MetaAttribute attr = attributeMapper.selectById(ls.getTargetAttrId());
                if (attr != null) {
                    nodes.add(nodeFromAttribute(attr));
                    edges.add(Map.of("source", attrId, "target", ls.getTargetAttrId(),
                            "label", ls.getTransform() != null ? ls.getTransform() : ""));
                }
                traverseDownstream(ls.getTargetAttrId(), nodes, edges, visited);
            }
        }
    }

    private void collectDownstream(Long attrId, List<Map<String, Object>> impacts,
                                    Set<Long> visited, int depth) {
        if (visited.contains(attrId) || depth > 10) return;
        visited.add(attrId);

        List<LineageSummary> targets = lineageMapper.selectList(
                new LambdaQueryWrapper<LineageSummary>().eq(LineageSummary::getSourceAttrId, attrId));
        for (LineageSummary ls : targets) {
            MetaAttribute attr = attributeMapper.selectById(ls.getTargetAttrId());
            if (attr != null) {
                impacts.add(Map.of("attributeId", attr.getId(), "name", attr.getName(),
                        "dataType", attr.getDataType(), "depth", depth + 1,
                        "transform", ls.getTransform() != null ? ls.getTransform() : ""));
            }
            collectDownstream(ls.getTargetAttrId(), impacts, visited, depth + 1);
        }
    }

    private Map<String, Object> nodeFromAttribute(MetaAttribute attr) {
        Map<String, Object> node = new LinkedHashMap<>();
        node.put("id", attr.getId());
        node.put("name", attr.getName());
        node.put("label", attr.getName());
        node.put("type", "column");
        node.put("dataType", attr.getDataType());
        return node;
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        if (val instanceof String s) {
            try { return Long.parseLong(s); } catch (NumberFormatException e) { return null; }
        }
        return null;
    }
}

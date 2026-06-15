package com.ontology.ontology.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.OntologyEntity;
import com.ontology.ontology.mapper.OntologyEntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class EntityService extends ServiceImpl<OntologyEntityMapper, OntologyEntity> {

    public PageResult<OntologyEntity> listByProject(int page, int pageSize, Long projectId) {
        LambdaQueryWrapper<OntologyEntity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OntologyEntity::getProjectId, projectId);
        wrapper.orderByDesc(OntologyEntity::getCreatedAt);
        Page<OntologyEntity> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public List<Map<String, Object>> buildTree(Long projectId) {
        List<OntologyEntity> all = lambdaQuery().eq(OntologyEntity::getProjectId, projectId).list();
        Map<Long, List<OntologyEntity>> childrenMap = new HashMap<>();
        List<OntologyEntity> roots = new ArrayList<>();

        for (OntologyEntity e : all) {
            if (e.getParentId() == null) {
                roots.add(e);
            } else {
                childrenMap.computeIfAbsent(e.getParentId(), k -> new ArrayList<>()).add(e);
            }
        }
        return buildTreeNodes(roots, childrenMap);
    }

    private List<Map<String, Object>> buildTreeNodes(List<OntologyEntity> entities,
                                                      Map<Long, List<OntologyEntity>> childrenMap) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (OntologyEntity e : entities) {
            Map<String, Object> node = new LinkedHashMap<>();
            node.put("id", e.getId());
            node.put("name", e.getName());
            node.put("label", e.getName());
            node.put("value", e.getId().toString());
            node.put("category", e.getCategory());
            List<OntologyEntity> children = childrenMap.get(e.getId());
            if (children != null && !children.isEmpty()) {
                node.put("children", buildTreeNodes(children, childrenMap));
            }
            result.add(node);
        }
        return result;
    }

    @Transactional
    public OntologyEntity create(Long projectId, String name, String category, Long parentId,
                                  String owlIri, String description) {
        OntologyEntity entity = new OntologyEntity();
        entity.setProjectId(projectId);
        entity.setName(name);
        entity.setCategory(category != null ? category : "CONCEPT");
        entity.setParentId(parentId);
        entity.setOwlIri(owlIri);
        entity.setDescription(description);
        save(entity);
        return entity;
    }

    @Transactional
    public OntologyEntity update(Long id, String name, String category, Long parentId,
                                  String owlIri, String description) {
        OntologyEntity entity = getById(id);
        if (entity == null) throw BusinessException.notFound("本体实体");
        if (name != null) entity.setName(name);
        if (category != null) entity.setCategory(category);
        if (parentId != null) entity.setParentId(parentId);
        if (owlIri != null) entity.setOwlIri(owlIri);
        if (description != null) entity.setDescription(description);
        updateById(entity);
        return entity;
    }

    @Transactional
    public void delete(Long id) {
        // Remove child references first
        lambdaUpdate().eq(OntologyEntity::getParentId, id)
                .set(OntologyEntity::getParentId, null)
                .update();
        if (!removeById(id)) throw BusinessException.notFound("本体实体");
    }
}

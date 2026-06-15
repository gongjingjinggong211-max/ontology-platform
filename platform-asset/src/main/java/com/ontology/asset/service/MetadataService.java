package com.ontology.asset.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.asset.mapper.MetaAttributeMapper;
import com.ontology.asset.mapper.MetaClassMapper;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.MetaAttribute;
import com.ontology.common.model.entity.MetaClass;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class MetadataService extends ServiceImpl<MetaClassMapper, MetaClass> {

    private final MetaAttributeMapper attributeMapper;

    public PageResult<MetaClass> listClasses(int page, int pageSize, Long projectId, String keyword) {
        LambdaQueryWrapper<MetaClass> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MetaClass::getProjectId, projectId);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(MetaClass::getName, keyword);
        }
        wrapper.orderByDesc(MetaClass::getCreatedAt);
        Page<MetaClass> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public List<MetaAttribute> listAttributes(Long classId) {
        return attributeMapper.selectList(
                new LambdaQueryWrapper<MetaAttribute>().eq(MetaAttribute::getMetaClassId, classId));
    }

    public MetaClass getClassDetail(Long id) {
        MetaClass mc = getById(id);
        if (mc == null) throw BusinessException.notFound("元数据表");
        return mc;
    }

    /** Import schema discovery results into metadata store */
    @Transactional
    public int importFromDiscovery(Long projectId, Long datasourceId, List<Map<String, Object>> tables) {
        int count = 0;
        for (Map<String, Object> table : tables) {
            String tableName = (String) table.get("name");
            String tableType = (String) table.get("type");

            // Check duplicate
            Long exists = lambdaQuery().eq(MetaClass::getProjectId, projectId)
                    .eq(MetaClass::getName, tableName)
                    .eq(MetaClass::getDatasourceId, datasourceId)
                    .count();
            if (exists > 0) continue;

            MetaClass mc = new MetaClass();
            mc.setProjectId(projectId);
            mc.setDatasourceId(datasourceId);
            mc.setName(tableName);
            mc.setType(tableType);
            save(mc);

            // Import columns
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> columns = (List<Map<String, Object>>) table.get("columns");
            @SuppressWarnings("unchecked")
            List<String> pks = (List<String>) table.getOrDefault("primaryKeys", List.of());

            if (columns != null) {
                for (Map<String, Object> col : columns) {
                    MetaAttribute attr = new MetaAttribute();
                    attr.setMetaClassId(mc.getId());
                    attr.setName((String) col.get("name"));
                    attr.setDataType((String) col.get("dataType"));
                    attr.setIsNullable((Boolean) col.getOrDefault("nullable", true));
                    attr.setIsPrimary(pks.contains(col.get("name")));
                    attributeMapper.insert(attr);
                }
            }
            count++;
        }
        return count;
    }
}

package com.ontology.ontology.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.OntologyActivity;
import com.ontology.ontology.mapper.OntologyActivityMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ActivityService extends ServiceImpl<OntologyActivityMapper, OntologyActivity> {

    public PageResult<OntologyActivity> listByProject(int page, int pageSize, Long projectId) {
        LambdaQueryWrapper<OntologyActivity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OntologyActivity::getProjectId, projectId);
        wrapper.orderByDesc(OntologyActivity::getCreatedAt);
        Page<OntologyActivity> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public OntologyActivity create(Long projectId, String name, String description,
                                    List<Long> inputEntities, List<Long> outputEntities) {
        OntologyActivity act = new OntologyActivity();
        act.setProjectId(projectId);
        act.setName(name);
        act.setDescription(description);
        act.setInputEntities(inputEntities);
        act.setOutputEntities(outputEntities);
        save(act);
        return act;
    }

    @Transactional
    public OntologyActivity update(Long id, String name, String description,
                                    List<Long> inputEntities, List<Long> outputEntities) {
        OntologyActivity act = getById(id);
        if (act == null) throw BusinessException.notFound("本体活动");
        if (name != null) act.setName(name);
        if (description != null) act.setDescription(description);
        if (inputEntities != null) act.setInputEntities(inputEntities);
        if (outputEntities != null) act.setOutputEntities(outputEntities);
        updateById(act);
        return act;
    }

    @Transactional
    public void delete(Long id) {
        if (!removeById(id)) throw BusinessException.notFound("本体活动");
    }
}

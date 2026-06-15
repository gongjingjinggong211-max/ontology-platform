package com.ontology.asset.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.asset.mapper.GlossaryTermMapper;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.GlossaryTerm;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GlossaryService extends ServiceImpl<GlossaryTermMapper, GlossaryTerm> {

    public PageResult<GlossaryTerm> listByPage(int page, int pageSize, Long projectId, String keyword) {
        LambdaQueryWrapper<GlossaryTerm> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(GlossaryTerm::getProjectId, projectId);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(GlossaryTerm::getTerm, keyword).or().like(GlossaryTerm::getDefinition, keyword);
        }
        wrapper.orderByDesc(GlossaryTerm::getCreatedAt);
        Page<GlossaryTerm> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public GlossaryTerm create(Long projectId, String term, String definition, String category, String domain) {
        GlossaryTerm gt = new GlossaryTerm();
        gt.setProjectId(projectId);
        gt.setTerm(term);
        gt.setDefinition(definition);
        gt.setCategory(category);
        gt.setDomain(domain);
        save(gt);
        return gt;
    }

    @Transactional
    public GlossaryTerm update(Long id, String term, String definition, String category, String domain) {
        GlossaryTerm gt = getById(id);
        if (gt == null) throw BusinessException.notFound("术语");
        if (term != null) gt.setTerm(term);
        if (definition != null) gt.setDefinition(definition);
        if (category != null) gt.setCategory(category);
        if (domain != null) gt.setDomain(domain);
        updateById(gt);
        return gt;
    }

    @Transactional
    public void delete(Long id) {
        if (!removeById(id)) throw BusinessException.notFound("术语");
    }
}

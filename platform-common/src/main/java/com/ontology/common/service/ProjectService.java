package com.ontology.common.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.mapper.ProjectMapper;
import com.ontology.common.model.entity.Project;
import com.ontology.common.security.ContextUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService extends ServiceImpl<ProjectMapper, Project> {

    public PageResult<Project> listByPage(int page, int pageSize, String keyword) {
        String tenantId = ContextUtil.currentTenantId();
        LambdaQueryWrapper<Project> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Project::getTenantId, tenantId);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Project::getName, keyword);
        }
        wrapper.orderByDesc(Project::getCreatedAt);

        Page<Project> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public Project create(String name, String description) {
        Project project = new Project();
        project.setTenantId(Long.valueOf(ContextUtil.currentTenantId()));
        project.setName(name);
        project.setDescription(description);
        project.setStatus("DRAFT");
        save(project);
        return project;
    }

    @Transactional
    public Project updateProject(Long id, String name, String description, String status) {
        Project project = getById(id);
        if (project == null) {
            throw BusinessException.notFound("项目");
        }
        if (name != null) project.setName(name);
        if (description != null) project.setDescription(description);
        if (status != null) project.setStatus(status);
        updateById(project);
        return project;
    }

    @Transactional
    public void deleteProject(Long id) {
        if (!removeById(id)) {
            throw BusinessException.notFound("项目");
        }
    }
}

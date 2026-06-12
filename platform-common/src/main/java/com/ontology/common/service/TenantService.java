package com.ontology.common.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.mapper.TenantMapper;
import com.ontology.common.model.entity.Tenant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class TenantService extends ServiceImpl<TenantMapper, Tenant> {

    public PageResult<Tenant> listByPage(int page, int pageSize, String keyword) {
        LambdaQueryWrapper<Tenant> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Tenant::getName, keyword).or().like(Tenant::getCode, keyword);
        }
        wrapper.orderByDesc(Tenant::getCreatedAt);

        Page<Tenant> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public Tenant create(String name, String code) {
        if (lambdaQuery().eq(Tenant::getCode, code).count() > 0) {
            throw BusinessException.duplicate("租户编码已存在: " + code);
        }
        Tenant tenant = new Tenant();
        tenant.setName(name);
        tenant.setCode(code);
        tenant.setStatus("ACTIVE");
        save(tenant);
        return tenant;
    }

    @Transactional
    public Tenant updateTenant(Long id, String name) {
        Tenant tenant = getById(id);
        if (tenant == null) {
            throw BusinessException.notFound("租户");
        }
        tenant.setName(name);
        updateById(tenant);
        return tenant;
    }
}

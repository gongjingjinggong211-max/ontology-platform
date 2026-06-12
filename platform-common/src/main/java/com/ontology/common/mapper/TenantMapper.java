package com.ontology.common.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ontology.common.model.entity.Tenant;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TenantMapper extends BaseMapper<Tenant> {
}

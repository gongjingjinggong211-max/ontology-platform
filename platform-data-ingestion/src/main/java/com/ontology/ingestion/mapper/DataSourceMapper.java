package com.ontology.ingestion.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ontology.common.model.entity.DataSource;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface DataSourceMapper extends BaseMapper<DataSource> {
}

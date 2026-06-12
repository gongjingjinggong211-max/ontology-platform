package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.Map;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "meta_class", autoResultMap = true)
public class MetaClass extends BaseEntity {

    private Long projectId;
    private Long datasourceId;
    private String name;
    private String type;
    private String description;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private Map<String, Object> schemaDef;
}

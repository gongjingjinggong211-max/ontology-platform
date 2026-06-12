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
@TableName(value = "ontology_attribute", autoResultMap = true)
public class OntologyAttribute extends BaseEntity {

    private Long entityId;
    private String name;
    private String dataType;
    private String owlIri;
    private String description;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private Map<String, Object> constraints;
}

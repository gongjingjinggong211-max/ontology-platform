package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "ontology_activity", autoResultMap = true)
public class OntologyActivity extends BaseEntity {

    private Long projectId;
    private String name;
    private String description;
    private String owlIri;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private List<Long> inputEntities;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private List<Long> outputEntities;
}

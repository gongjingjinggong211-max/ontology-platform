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
@TableName(value = "glossary_term", autoResultMap = true)
public class GlossaryTerm extends BaseEntity {

    private Long projectId;
    private String term;
    private String definition;
    private String category;
    private String domain;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private List<String> synonyms;
}

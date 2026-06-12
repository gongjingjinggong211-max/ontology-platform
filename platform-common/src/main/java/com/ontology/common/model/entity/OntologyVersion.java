package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "ontology_version", autoResultMap = true)
public class OntologyVersion extends BaseEntity {

    private Long projectId;
    private String version;
    private String status;
    private Long createdBy;
    private LocalDateTime publishedAt;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private Object snapshot;
}

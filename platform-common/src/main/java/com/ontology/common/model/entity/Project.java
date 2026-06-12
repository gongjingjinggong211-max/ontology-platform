package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("project")
public class Project extends BaseEntity {

    private Long tenantId;
    private String name;
    private String description;
    private String status;
    private Long createdBy;
}

package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("lineage_summary")
public class LineageSummary extends BaseEntity {

    private Long projectId;
    private Long sourceAttrId;
    private Long targetAttrId;
    private String transform;
    private String lineageType;
}

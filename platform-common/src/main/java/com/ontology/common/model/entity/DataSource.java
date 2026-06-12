package com.ontology.common.model.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.ontology.common.core.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "datasource", autoResultMap = true)
public class DataSource extends BaseEntity {

    private Long projectId;
    private String name;
    private String type;
    private String status;
    private String credentialRef;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private Map<String, Object> connectionConfig;

    @TableField(typeHandler = JacksonTypeHandler.class)
    private Map<String, Object> scheduleConfig;

    private LocalDateTime healthCheckAt;
}

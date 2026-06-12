package com.ontology.ingestion.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.core.PageResult;
import com.ontology.common.model.entity.DataSource;
import com.ontology.ingestion.mapper.DataSourceMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataSourceService extends ServiceImpl<DataSourceMapper, DataSource> {

    private final ConnectionTestService connectionTestService;
    private final SchemaDiscoveryService schemaDiscoveryService;

    public PageResult<DataSource> listByProject(int page, int pageSize, Long projectId) {
        LambdaQueryWrapper<DataSource> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DataSource::getProjectId, projectId);
        wrapper.orderByDesc(DataSource::getCreatedAt);

        Page<DataSource> result = page(new Page<>(page, pageSize), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public DataSource create(Long projectId, String name, String type,
                              java.util.Map<String, Object> connectionConfig) {
        DataSource ds = new DataSource();
        ds.setProjectId(projectId);
        ds.setName(name);
        ds.setType(type);
        ds.setConnectionConfig(connectionConfig);
        ds.setStatus("DISCONNECTED");
        save(ds);
        return ds;
    }

    @Transactional
    public DataSource update(Long id, String name, java.util.Map<String, Object> connectionConfig) {
        DataSource ds = getById(id);
        if (ds == null) throw BusinessException.notFound("数据源");
        if (name != null) ds.setName(name);
        if (connectionConfig != null) ds.setConnectionConfig(connectionConfig);
        updateById(ds);
        return ds;
    }

    @Transactional
    public void delete(Long id) {
        if (!removeById(id)) throw BusinessException.notFound("数据源");
    }

    public boolean testConnection(Long id) {
        DataSource ds = getById(id);
        if (ds == null) throw BusinessException.notFound("数据源");

        try {
            boolean ok = connectionTestService.test(ds);
            ds.setStatus(ok ? "CONNECTED" : "ERROR");
            ds.setHealthCheckAt(LocalDateTime.now());
            updateById(ds);
            return ok;
        } catch (Exception e) {
            log.error("Connection test failed for datasource {}", id, e);
            ds.setStatus("ERROR");
            ds.setHealthCheckAt(LocalDateTime.now());
            updateById(ds);
            return false;
        }
    }

    public Object discoverSchema(Long id) {
        DataSource ds = getById(id);
        if (ds == null) throw BusinessException.notFound("数据源");
        return schemaDiscoveryService.discover(ds);
    }

    public Object previewData(Long id, String tableName, int limit) {
        DataSource ds = getById(id);
        if (ds == null) throw BusinessException.notFound("数据源");
        return schemaDiscoveryService.preview(ds, tableName, Math.min(limit, 100));
    }
}

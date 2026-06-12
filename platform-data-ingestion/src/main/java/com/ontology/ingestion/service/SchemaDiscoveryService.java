package com.ontology.ingestion.service;

import com.ontology.common.model.entity.DataSource;

import java.util.List;
import java.util.Map;

public interface SchemaDiscoveryService {

    /** Discover all tables/collections in the datasource */
    List<Map<String, Object>> discover(DataSource ds);

    /** Preview sample data from a specific table */
    List<Map<String, Object>> preview(DataSource ds, String tableName, int limit);
}

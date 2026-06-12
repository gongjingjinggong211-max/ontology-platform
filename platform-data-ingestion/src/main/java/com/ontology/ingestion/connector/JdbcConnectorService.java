package com.ontology.ingestion.connector;

import com.ontology.common.model.entity.DataSource;
import com.ontology.ingestion.service.ConnectionTestService;
import com.ontology.ingestion.service.SchemaDiscoveryService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.sql.*;
import java.util.*;

@Slf4j
@Component
public class JdbcConnectorService implements ConnectionTestService, SchemaDiscoveryService {

    @Override
    public boolean test(DataSource ds) {
        try (Connection conn = getConnection(ds)) {
            return conn.isValid(5);
        } catch (Exception e) {
            log.warn("Connection test failed: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public List<Map<String, Object>> discover(DataSource ds) {
        List<Map<String, Object>> tables = new ArrayList<>();
        try (Connection conn = getConnection(ds)) {
            DatabaseMetaData meta = conn.getMetaData();
            String catalog = conn.getCatalog();
            String schema = getSchema(ds);

            try (ResultSet rs = meta.getTables(catalog, schema, "%", new String[]{"TABLE", "VIEW"})) {
                while (rs.next()) {
                    Map<String, Object> table = new LinkedHashMap<>();
                    String tableName = rs.getString("TABLE_NAME");
                    table.put("name", tableName);
                    table.put("type", rs.getString("TABLE_TYPE"));
                    table.put("schema", rs.getString("TABLE_SCHEM"));
                    table.put("columns", discoverColumns(meta, catalog, schema, tableName));
                    table.put("primaryKeys", discoverPrimaryKeys(meta, catalog, schema, tableName));
                    tables.add(table);
                }
            }
        } catch (Exception e) {
            log.error("Schema discovery failed", e);
            throw new RuntimeException("Schema discovery failed: " + e.getMessage());
        }
        return tables;
    }

    @Override
    public List<Map<String, Object>> preview(DataSource ds, String tableName, int limit) {
        List<Map<String, Object>> rows = new ArrayList<>();
        try (Connection conn = getConnection(ds)) {
            String sql = buildPreviewSql(ds.getType(), tableName, limit);
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery(sql)) {
                ResultSetMetaData rsmd = rs.getMetaData();
                int colCount = rsmd.getColumnCount();

                while (rs.next() && rows.size() < limit) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    for (int i = 1; i <= colCount; i++) {
                        row.put(rsmd.getColumnName(i), rs.getObject(i));
                    }
                    rows.add(row);
                }
            }
        } catch (Exception e) {
            log.error("Data preview failed", e);
            throw new RuntimeException("Data preview failed: " + e.getMessage());
        }
        return rows;
    }

    private List<Map<String, Object>> discoverColumns(DatabaseMetaData meta,
                                                       String catalog, String schema,
                                                       String tableName) throws SQLException {
        List<Map<String, Object>> columns = new ArrayList<>();
        try (ResultSet rs = meta.getColumns(catalog, schema, tableName, "%")) {
            while (rs.next()) {
                Map<String, Object> col = new LinkedHashMap<>();
                col.put("name", rs.getString("COLUMN_NAME"));
                col.put("dataType", rs.getString("TYPE_NAME"));
                col.put("size", rs.getInt("COLUMN_SIZE"));
                col.put("nullable", rs.getInt("NULLABLE") == DatabaseMetaData.columnNullable);
                col.put("isPrimary", false);
                columns.add(col);
            }
        }
        return columns;
    }

    private List<String> discoverPrimaryKeys(DatabaseMetaData meta,
                                              String catalog, String schema,
                                              String tableName) throws SQLException {
        List<String> pks = new ArrayList<>();
        try (ResultSet rs = meta.getPrimaryKeys(catalog, schema, tableName)) {
            while (rs.next()) {
                pks.add(rs.getString("COLUMN_NAME"));
            }
        }
        return pks;
    }

    private Connection getConnection(DataSource ds) throws SQLException {
        Map<String, Object> config = ds.getConnectionConfig();
        String url = (String) config.get("url");
        String username = (String) config.get("username");
        String password = (String) config.get("password");

        return DriverManager.getConnection(url, username, password);
    }

    private String getSchema(DataSource ds) {
        Map<String, Object> config = ds.getConnectionConfig();
        return (String) config.getOrDefault("schema", null);
    }

    private String buildPreviewSql(String dsType, String tableName, int limit) {
        return switch (dsType.toUpperCase()) {
            case "MYSQL", "POSTGRESQL" -> "SELECT * FROM " + tableName + " LIMIT " + limit;
            case "ORACLE" -> "SELECT * FROM " + tableName + " WHERE ROWNUM <= " + limit;
            case "SQLSERVER" -> "SELECT TOP " + limit + " * FROM " + tableName;
            default -> "SELECT * FROM " + tableName + " LIMIT " + limit;
        };
    }
}

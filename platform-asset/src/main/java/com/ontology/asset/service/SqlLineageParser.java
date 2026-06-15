package com.ontology.asset.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Simplified SQL lineage parser.
 * Extracts field-level lineage from INSERT ... SELECT statements.
 * Supports: INSERT INTO target(col1, col2) SELECT a, b FROM source
 */
@Slf4j
@Component
public class SqlLineageParser {

    private static final Pattern INSERT_PATTERN = Pattern.compile(
            "(?i)INSERT\\s+(INTO\\s+)?(\\w+(?:\\.\\w+)?)\\s*\\(([^)]+)\\)\\s*SELECT\\s+(.+?)\\s+FROM\\s+(\\w+(?:\\.\\w+)?)",
            Pattern.DOTALL);

    private static final Pattern SELECT_COL_PATTERN = Pattern.compile(
            "(?i)(?:AS\\s+)?(\\w+)$");

    /**
     * Parse an INSERT...SELECT SQL and return extracted lineage edges.
     * Each edge: { targetTable, targetColumn, sourceTable, sourceColumn, transform }
     */
    public List<Map<String, String>> parse(String sql) {
        List<Map<String, String>> results = new ArrayList<>();

        Matcher m = INSERT_PATTERN.matcher(sql.replaceAll("\\s+", " ").trim());
        if (!m.find()) {
            log.debug("No INSERT...SELECT pattern found in SQL");
            return results;
        }

        String targetTable = unqualify(m.group(2));
        String targetColsStr = m.group(3);
        String selectClause = m.group(4);
        String sourceTable = unqualify(m.group(5));

        List<String> targetCols = splitColumns(targetColsStr);
        List<SelectItem> selectItems = parseSelectItems(selectClause);

        for (int i = 0; i < Math.min(targetCols.size(), selectItems.size()); i++) {
            String targetCol = targetCols.get(i).trim();
            SelectItem item = selectItems.get(i);

            Map<String, String> edge = new LinkedHashMap<>();
            edge.put("targetTable", targetTable);
            edge.put("targetColumn", targetCol);
            edge.put("sourceTable", item.table != null ? item.table : sourceTable);
            edge.put("sourceColumn", item.column);
            edge.put("transform", item.expression.equals(item.column) ? null : item.expression);
            results.add(edge);
        }

        return results;
    }

    /**
     * Parse a full multi-statement SQL script and return all lineage edges.
     */
    public List<Map<String, String>> parseScript(String script) {
        return Arrays.stream(script.split(";(?=(?:[^']*'[^']*')*[^']*$)"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .flatMap(stmt -> parse(stmt).stream())
                .collect(Collectors.toList());
    }

    // --- helpers ---

    private List<String> splitColumns(String cols) {
        List<String> result = new ArrayList<>();
        int depth = 0;
        StringBuilder current = new StringBuilder();
        for (char c : cols.toCharArray()) {
            if (c == '(') depth++;
            else if (c == ')') depth--;
            if (c == ',' && depth == 0) {
                result.add(current.toString().trim());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        if (current.length() > 0) result.add(current.toString().trim());
        return result;
    }

    private List<SelectItem> parseSelectItems(String selectClause) {
        List<SelectItem> items = new ArrayList<>();
        for (String part : splitColumns(selectClause)) {
            items.add(parseSelectItem(part.trim()));
        }
        return items;
    }

    private SelectItem parseSelectItem(String expr) {
        // Handle "table.column" patterns
        Matcher qualified = Pattern.compile("(?i)(\\w+)\\.(\\w+)$").matcher(expr);
        if (qualified.find()) {
            return new SelectItem(qualified.group(1), qualified.group(2), expr);
        }

        // Handle "func(column) AS alias"
        Matcher aliasMatch = Pattern.compile("(?i)\\s+AS\\s+(\\w+)$").matcher(expr);
        String columnName;
        if (aliasMatch.find()) {
            columnName = aliasMatch.group(1);
        } else {
            columnName = expr.replaceAll("[^\\w]", "");
        }
        return new SelectItem(null, columnName, expr);
    }

    private String unqualify(String name) {
        int dot = name.indexOf('.');
        return dot > 0 ? name.substring(dot + 1) : name;
    }

    private static class SelectItem {
        final String table;
        final String column;
        final String expression;

        SelectItem(String table, String column, String expression) {
            this.table = table;
            this.column = column;
            this.expression = expression;
        }
    }
}

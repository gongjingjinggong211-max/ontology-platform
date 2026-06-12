package com.ontology.graph.model;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.HashSet;
import java.util.Set;

@Node("Column")
@Data
public class LineageNode {

    @Id
    private String id;

    @Property
    private String name;

    @Property
    private String tableName;

    @Property
    private Long projectId;

    @Relationship(type = "DERIVED_FROM", direction = Relationship.Direction.OUTGOING)
    private Set<LineageNode> sources = new HashSet<>();
}

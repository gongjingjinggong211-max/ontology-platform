package com.ontology.graph.model;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.HashSet;
import java.util.Set;

@Node("Entity")
@Data
public class EntityNode {

    @Id
    private String iri;

    @Property
    private String label;

    @Property
    private String category;

    @Property
    private Long projectId;

    @Relationship(type = "SUBCLASS_OF", direction = Relationship.Direction.OUTGOING)
    private Set<EntityNode> parents = new HashSet<>();

    @Relationship(type = "HAS_ATTRIBUTE", direction = Relationship.Direction.OUTGOING)
    private Set<AttributeNode> attributes = new HashSet<>();
}

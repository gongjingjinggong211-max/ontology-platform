package com.ontology.graph.model;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.HashSet;
import java.util.Set;

@Node("Activity")
@Data
public class ActivityNode {

    @Id
    private String iri;

    @Property
    private String name;

    @Property
    private Long projectId;

    @Relationship(type = "INPUT", direction = Relationship.Direction.OUTGOING)
    private Set<EntityNode> inputEntities = new HashSet<>();

    @Relationship(type = "OUTPUT", direction = Relationship.Direction.OUTGOING)
    private Set<EntityNode> outputEntities = new HashSet<>();

    @Relationship(type = "NEXT", direction = Relationship.Direction.OUTGOING)
    private Set<ActivityNode> nextActivities = new HashSet<>();
}

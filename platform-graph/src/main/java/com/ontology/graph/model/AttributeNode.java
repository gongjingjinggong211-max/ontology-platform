package com.ontology.graph.model;

import lombok.Data;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;

@Node("Attribute")
@Data
public class AttributeNode {

    @Id
    private String iri;

    @Property
    private String name;

    @Property
    private String dataType;

    @Property
    private Long projectId;
}

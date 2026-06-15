package com.ontology.graph.repository;

import com.ontology.graph.model.EntityNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EntityNodeRepository extends Neo4jRepository<EntityNode, String> {

    @Query("MATCH (e:Entity {projectId: $projectId}) RETURN e")
    List<EntityNode> findByProjectId(Long projectId);

    @Query("MATCH (e:Entity {iri: $iri})-[r*1..$depth]-(related) RETURN e, r, related")
    List<EntityNode> findWithRelations(String iri, int depth);
}

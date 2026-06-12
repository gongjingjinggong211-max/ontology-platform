// ============================================
// Neo4j Constraints & Indexes
// ============================================

// Entity nodes
CREATE CONSTRAINT entity_iri IF NOT EXISTS
FOR (e:Entity) REQUIRE e.iri IS UNIQUE;

CREATE INDEX entity_label IF NOT EXISTS FOR (e:Entity) ON (e.label);
CREATE INDEX entity_category IF NOT EXISTS FOR (e:Entity) ON (e.category);

// Attribute nodes
CREATE CONSTRAINT attribute_iri IF NOT EXISTS
FOR (a:Attribute) REQUIRE a.iri IS UNIQUE;

// Activity nodes
CREATE CONSTRAINT activity_iri IF NOT EXISTS
FOR (a:Activity) REQUIRE a.iri IS UNIQUE;

// Table nodes (for lineage)
CREATE CONSTRAINT table_fullname IF NOT EXISTS
FOR (t:Table) REQUIRE (t.projectId, t.name) IS NODE KEY;

// Column nodes (for lineage)
CREATE CONSTRAINT column_fullname IF NOT EXISTS
FOR (c:Column) REQUIRE (c.tableName, c.name) IS NODE KEY;

// GlossaryTerm nodes
CREATE CONSTRAINT glossary_term IF NOT EXISTS
FOR (g:GlossaryTerm) REQUIRE (g.projectId, g.term) IS NODE KEY;

-- ============================================
-- V1: Core Schema - Tenant, Project, User
-- ============================================

CREATE TABLE tenant (
    id          BIGINT PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    code        VARCHAR(50)  NOT NULL UNIQUE,
    config      JSONB        DEFAULT '{}',
    status      VARCHAR(20)  DEFAULT 'ACTIVE',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE platform_user (
    id          BIGINT PRIMARY KEY,
    tenant_id   BIGINT       NOT NULL REFERENCES tenant(id),
    username    VARCHAR(100) NOT NULL,
    password    VARCHAR(255) NOT NULL,
    email       VARCHAR(200),
    real_name   VARCHAR(100),
    roles       JSONB        DEFAULT '["ROLE_USER"]',
    status      VARCHAR(20)  DEFAULT 'ACTIVE',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);
CREATE UNIQUE INDEX idx_user_tenant_username ON platform_user(tenant_id, username);

CREATE TABLE project (
    id          BIGINT PRIMARY KEY,
    tenant_id   BIGINT       NOT NULL REFERENCES tenant(id),
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    status      VARCHAR(20)  DEFAULT 'DRAFT',
    created_by  BIGINT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

-- ============================================
-- V1: Data Source Management
-- ============================================

CREATE TABLE datasource (
    id                BIGINT PRIMARY KEY,
    project_id        BIGINT       NOT NULL REFERENCES project(id),
    name              VARCHAR(200) NOT NULL,
    type              VARCHAR(50)  NOT NULL,
    connection_config JSONB        DEFAULT '{}',
    credential_ref    VARCHAR(255),
    schedule_config   JSONB        DEFAULT '{}',
    status            VARCHAR(20)  DEFAULT 'DISCONNECTED',
    health_check_at   TIMESTAMP,
    created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted           BOOLEAN      DEFAULT FALSE
);

-- ============================================
-- V1: Metadata - Meta Model
-- ============================================

CREATE TABLE meta_class (
    id            BIGINT PRIMARY KEY,
    project_id    BIGINT       NOT NULL REFERENCES project(id),
    datasource_id BIGINT       REFERENCES datasource(id),
    name          VARCHAR(200) NOT NULL,
    type          VARCHAR(50)  NOT NULL,
    schema_def    JSONB        DEFAULT '{}',
    description   TEXT,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted       BOOLEAN      DEFAULT FALSE
);

CREATE TABLE meta_attribute (
    id            BIGINT PRIMARY KEY,
    meta_class_id BIGINT       NOT NULL REFERENCES meta_class(id),
    name          VARCHAR(200) NOT NULL,
    data_type     VARCHAR(100),
    constraints   JSONB        DEFAULT '{}',
    is_primary    BOOLEAN      DEFAULT FALSE,
    is_nullable   BOOLEAN      DEFAULT TRUE,
    description   TEXT,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted       BOOLEAN      DEFAULT FALSE
);

CREATE TABLE meta_relation (
    id                BIGINT PRIMARY KEY,
    project_id        BIGINT      NOT NULL REFERENCES project(id),
    source_class_id   BIGINT      NOT NULL REFERENCES meta_class(id),
    target_class_id   BIGINT      NOT NULL REFERENCES meta_class(id),
    relation_type     VARCHAR(100),
    source_attr_id    BIGINT      REFERENCES meta_attribute(id),
    target_attr_id    BIGINT      REFERENCES meta_attribute(id),
    created_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted           BOOLEAN     DEFAULT FALSE
);

-- ============================================
-- V1: Business Glossary
-- ============================================

CREATE TABLE glossary_term (
    id          BIGINT PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES project(id),
    term        VARCHAR(200) NOT NULL,
    definition  TEXT,
    category    VARCHAR(100),
    domain      VARCHAR(100),
    synonyms    JSONB        DEFAULT '[]',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE glossary_mapping (
    id                BIGINT PRIMARY KEY,
    glossary_term_id  BIGINT NOT NULL REFERENCES glossary_term(id),
    meta_attribute_id BIGINT NOT NULL REFERENCES meta_attribute(id),
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_glossary_attr ON glossary_mapping(glossary_term_id, meta_attribute_id);

-- ============================================
-- V1: Ontology - Entity, Attribute, Activity
-- ============================================

CREATE TABLE ontology_entity (
    id          BIGINT PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES project(id),
    name        VARCHAR(200) NOT NULL,
    parent_id   BIGINT,
    category    VARCHAR(100),
    owl_iri     VARCHAR(500),
    description TEXT,
    constraints JSONB        DEFAULT '{}',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE ontology_attribute (
    id          BIGINT PRIMARY KEY,
    entity_id   BIGINT       NOT NULL REFERENCES ontology_entity(id),
    name        VARCHAR(200) NOT NULL,
    data_type   VARCHAR(100),
    constraints JSONB        DEFAULT '{}',
    owl_iri     VARCHAR(500),
    description TEXT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE ontology_attribute_mapping (
    id                    BIGINT PRIMARY KEY,
    ontology_attribute_id BIGINT NOT NULL REFERENCES ontology_attribute(id),
    meta_attribute_id     BIGINT NOT NULL REFERENCES meta_attribute(id),
    transform_rule        TEXT,
    created_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_onto_attr_map ON ontology_attribute_mapping(ontology_attribute_id, meta_attribute_id);

CREATE TABLE ontology_activity (
    id          BIGINT PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES project(id),
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    input_entities  JSONB    DEFAULT '[]',
    output_entities JSONB    DEFAULT '[]',
    owl_iri     VARCHAR(500),
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

CREATE TABLE ontology_relation (
    id              BIGINT PRIMARY KEY,
    project_id      BIGINT       NOT NULL REFERENCES project(id),
    source_entity_id BIGINT      NOT NULL REFERENCES ontology_entity(id),
    target_entity_id BIGINT      NOT NULL REFERENCES ontology_entity(id),
    relation_type   VARCHAR(100) NOT NULL,
    owl_iri         VARCHAR(500),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted         BOOLEAN      DEFAULT FALSE
);

-- ============================================
-- V1: Ontology Version
-- ============================================

CREATE TABLE ontology_version (
    id          BIGINT PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES project(id),
    version     VARCHAR(50)  NOT NULL,
    status      VARCHAR(20)  DEFAULT 'DRAFT',
    snapshot    JSONB,
    published_at TIMESTAMP,
    created_by  BIGINT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted     BOOLEAN      DEFAULT FALSE
);

-- ============================================
-- V1: Data Lineage Summary (PostgreSQL)
-- ============================================

CREATE TABLE lineage_summary (
    id              BIGINT PRIMARY KEY,
    project_id      BIGINT      NOT NULL REFERENCES project(id),
    source_attr_id  BIGINT      NOT NULL REFERENCES meta_attribute(id),
    target_attr_id  BIGINT      NOT NULL REFERENCES meta_attribute(id),
    transform       TEXT,
    lineage_type    VARCHAR(50) DEFAULT 'DIRECT',
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted         BOOLEAN     DEFAULT FALSE
);

-- ============================================
-- Indexes
-- ============================================
CREATE INDEX idx_project_tenant ON project(tenant_id);
CREATE INDEX idx_datasource_project ON datasource(project_id);
CREATE INDEX idx_meta_class_project ON meta_class(project_id);
CREATE INDEX idx_meta_attr_class ON meta_attribute(meta_class_id);
CREATE INDEX idx_glossary_project ON glossary_term(project_id);
CREATE INDEX idx_onto_entity_project ON ontology_entity(project_id);
CREATE INDEX idx_onto_attr_entity ON ontology_attribute(entity_id);
CREATE INDEX idx_onto_activity_project ON ontology_activity(project_id);
CREATE INDEX idx_onto_version_project ON ontology_version(project_id);
CREATE INDEX idx_lineage_project ON lineage_summary(project_id);

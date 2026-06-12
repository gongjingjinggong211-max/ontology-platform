package com.ontology.ingestion.service;

import com.ontology.common.model.entity.DataSource;

public interface ConnectionTestService {
    boolean test(DataSource ds);
}

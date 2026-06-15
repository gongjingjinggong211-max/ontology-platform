package com.ontology.ontology.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ontology.common.core.BusinessException;
import com.ontology.common.model.entity.OntologyAttribute;
import com.ontology.ontology.mapper.OntologyAttributeMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AttributeService extends ServiceImpl<OntologyAttributeMapper, OntologyAttribute> {

    public List<OntologyAttribute> listByEntity(Long entityId) {
        return lambdaQuery().eq(OntologyAttribute::getEntityId, entityId).list();
    }

    @Transactional
    public OntologyAttribute create(Long entityId, String name, String dataType, String owlIri) {
        OntologyAttribute attr = new OntologyAttribute();
        attr.setEntityId(entityId);
        attr.setName(name);
        attr.setDataType(dataType);
        attr.setOwlIri(owlIri);
        save(attr);
        return attr;
    }

    @Transactional
    public OntologyAttribute update(Long id, String name, String dataType, String owlIri) {
        OntologyAttribute attr = getById(id);
        if (attr == null) throw BusinessException.notFound("本体属性");
        if (name != null) attr.setName(name);
        if (dataType != null) attr.setDataType(dataType);
        if (owlIri != null) attr.setOwlIri(owlIri);
        updateById(attr);
        return attr;
    }

    @Transactional
    public void delete(Long id) {
        if (!removeById(id)) throw BusinessException.notFound("本体属性");
    }
}

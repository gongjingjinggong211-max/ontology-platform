# 本体论数据管理平台 (Ontology Data Management Platform)

面向实施团队的企业级 SaaS 本体建模与数据管理平台。

## 核心能力

- **数据源引接管理** — 多模态数据源连接（MySQL/PostgreSQL/Oracle/HTTP API/MQTT/File）
- **数据资产管理** — 元数据管理、字段级数据血缘追踪、业务术语表
- **本体建模** — 实体本体、属性本体、活动本体三层建模 + 数据字段映射
- **知识图谱** — Neo4j 图存储 + Apache Jena RDF 三元组存储 + SPARQL 语义查询

## 技术栈

| 层次 | 技术 |
|------|------|
| 后端框架 | Spring Boot 3.2 + Spring Cloud |
| 关系型数据库 | MySQL / PostgreSQL |
| 图数据库 | Neo4j 5.x |
| 三元组存储 | Apache Jena + Fuseki 5.0 |
| 缓存 | Redis 7 |
| 前端 | React 18 + Vite + D3.js |
| 设计系统 | 自定义企业级 Design Token 体系（8px 网格 / 双模切换） |

## 项目结构

```
ontology-platform/
├── platform-common/         # 通用模块 (Core/Security/Model)
├── platform-gateway/        # API 网关 (Spring Cloud Gateway)
├── platform-data-ingestion/ # 数据接入服务
├── platform-asset/          # 资产管理服务
├── platform-ontology/       # 本体建模服务
├── platform-graph/          # 图谱服务 (Neo4j)
├── platform-web/            # React 前端
└── docker-compose.yml       # 基础设施编排
```

## 快速启动

```bash
# 1. 启动基础设施
docker-compose up -d

# 2. 启动数据接入服务
cd platform-data-ingestion
mvn spring-boot:run

# 3. 启动前端
cd platform-web
npm install
npm run dev
```

访问 `http://localhost:3000`

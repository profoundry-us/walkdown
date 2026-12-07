/*
 * The ports other tools use by default (ADR 0019 §3), as data.
 *
 * walkdown never hands one of these out of a pool and never suggests a range
 * that holds one, because the failure is quiet: a worktree is given 5432, the
 * day Postgres is started the second one to bind loses, and the error names
 * neither project. A project may still DECLARE one as its own app (a Rails app
 * on 3000, a database on 5432); that is shown, not refused.
 *
 * One entry per port, so a port that two tools share says both in its one line
 * (9000 is MinIO's, and also where PHP-FPM listens). Only ports whose usual
 * owner is not in doubt are here; a wrong line is worse than a missing one,
 * because a missing port is merely handed out, and a wrong line sends a person
 * looking for a tool that is not there. A machine adds its own through the
 * hub, beside this list and never inside it.
 */

/** @typedef {{ port: number, use: string }} StandardPort */

/** @type {readonly StandardPort[]} */
export const STANDARD_PORTS = Object.freeze(
  [
    // Databases, caches and queues.
    { port: 1433, use: 'Microsoft SQL Server' },
    { port: 1521, use: 'Oracle database listener' },
    { port: 2181, use: 'Apache ZooKeeper' },
    { port: 3306, use: 'MySQL and MariaDB' },
    { port: 4566, use: 'LocalStack, a local copy of AWS services' },
    { port: 5432, use: 'PostgreSQL' },
    { port: 5672, use: 'RabbitMQ' },
    { port: 5984, use: 'Apache CouchDB' },
    { port: 6333, use: 'Qdrant vector database' },
    { port: 6379, use: 'Redis' },
    { port: 7474, use: 'Neo4j browser' },
    { port: 7687, use: 'Neo4j Bolt connections' },
    { port: 8086, use: 'InfluxDB' },
    { port: 8123, use: 'ClickHouse over HTTP' },
    { port: 8529, use: 'ArangoDB' },
    { port: 9042, use: 'Apache Cassandra' },
    { port: 9092, use: 'Apache Kafka' },
    { port: 9200, use: 'Elasticsearch over HTTP' },
    { port: 9300, use: 'Elasticsearch between nodes' },
    { port: 11211, use: 'Memcached' },
    { port: 15672, use: 'RabbitMQ management page' },
    { port: 26257, use: 'CockroachDB' },
    { port: 27017, use: 'MongoDB' },

    // Object storage, observability and the like.
    { port: 3100, use: 'Grafana Loki' },
    { port: 4317, use: 'OpenTelemetry collector over gRPC' },
    { port: 4318, use: 'OpenTelemetry collector over HTTP' },
    { port: 5601, use: 'Kibana' },
    { port: 8200, use: 'HashiCorp Vault' },
    { port: 8500, use: 'HashiCorp Consul' },
    { port: 9001, use: 'MinIO console' },
    { port: 9090, use: 'Prometheus' },
    { port: 16686, use: 'Jaeger page' },

    // Web frameworks and dev servers.
    { port: 1313, use: 'Hugo dev server' },
    { port: 3000, use: 'Rails, Express, Next.js, Create React App and Grafana' },
    { port: 3001, use: 'second dev server next to one on 3000' },
    { port: 3333, use: 'AdonisJS dev server' },
    { port: 4000, use: 'Phoenix and Jekyll dev servers' },
    { port: 4173, use: 'Vite preview of a production build' },
    { port: 4200, use: 'Angular dev server' },
    { port: 4321, use: 'Astro dev server' },
    { port: 4444, use: 'Selenium server' },
    { port: 5000, use: 'Flask dev server, and AirPlay Receiver on macOS' },
    { port: 5173, use: 'Vite dev server' },
    { port: 5174, use: 'second Vite dev server' },
    { port: 5555, use: 'Prisma Studio' },
    { port: 6006, use: 'Storybook' },
    { port: 7000, use: 'AirPlay Receiver on macOS' },
    { port: 8000, use: 'Django and Python http.server' },
    { port: 8080, use: 'the usual second web server: Tomcat, Jenkins, proxies' },
    { port: 8081, use: 'Metro bundler for React Native, and a second web server' },
    { port: 8443, use: 'the usual second HTTPS server' },
    { port: 8787, use: 'Cloudflare Wrangler dev server' },
    { port: 8888, use: 'Jupyter' },
    { port: 9000, use: 'MinIO storage, and PHP-FPM' },
    { port: 9222, use: 'Chrome remote debugging' },
    { port: 9229, use: 'Node.js inspector' },
    { port: 24678, use: 'Vite hot reload connection' },
    { port: 35729, use: 'LiveReload' },

    // Mail catchers.
    { port: 1025, use: 'MailHog and Mailpit, catching mail sent by an app' },
    { port: 8025, use: 'MailHog and Mailpit, the page showing caught mail' },

    // Local AI and data tools.
    { port: 1234, use: 'LM Studio local server' },
    { port: 5678, use: 'n8n' },
    { port: 7860, use: 'Gradio' },
    { port: 8501, use: 'Streamlit' },
    { port: 11434, use: 'Ollama' },
  ].sort((a, b) => a.port - b.port),
);

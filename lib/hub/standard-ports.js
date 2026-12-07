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

/**
 * `kind` is what sort of thing uses the port, in a word or two (database,
 * cache, mail, dev server), for a list to name it by. `use` says which tool.
 * @typedef {{ port: number, kind: string, use: string }} StandardPort
 */

/** @type {readonly StandardPort[]} */
export const STANDARD_PORTS = Object.freeze(
  [
    // Databases, caches and queues.
    { port: 1433, kind: 'database', use: 'Microsoft SQL Server' },
    { port: 1521, kind: 'database', use: 'Oracle database listener' },
    { port: 2181, kind: 'cluster', use: 'Apache ZooKeeper' },
    { port: 3306, kind: 'database', use: 'MySQL and MariaDB' },
    { port: 4566, kind: 'cloud', use: 'LocalStack, a local copy of AWS services' },
    { port: 5432, kind: 'database', use: 'PostgreSQL' },
    { port: 5672, kind: 'queue', use: 'RabbitMQ' },
    { port: 5984, kind: 'database', use: 'Apache CouchDB' },
    { port: 6333, kind: 'database', use: 'Qdrant vector database' },
    { port: 6379, kind: 'cache', use: 'Redis' },
    { port: 7474, kind: 'database', use: 'Neo4j browser' },
    { port: 7687, kind: 'database', use: 'Neo4j Bolt connections' },
    { port: 8086, kind: 'database', use: 'InfluxDB' },
    { port: 8123, kind: 'database', use: 'ClickHouse over HTTP' },
    { port: 8529, kind: 'database', use: 'ArangoDB' },
    { port: 9042, kind: 'database', use: 'Apache Cassandra' },
    { port: 9092, kind: 'queue', use: 'Apache Kafka' },
    { port: 9200, kind: 'search', use: 'Elasticsearch over HTTP' },
    { port: 9300, kind: 'search', use: 'Elasticsearch between nodes' },
    { port: 11211, kind: 'cache', use: 'Memcached' },
    { port: 15672, kind: 'queue', use: 'RabbitMQ management page' },
    { port: 26257, kind: 'database', use: 'CockroachDB' },
    { port: 27017, kind: 'database', use: 'MongoDB' },

    // Object storage, observability and the like.
    { port: 3100, kind: 'monitoring', use: 'Grafana Loki' },
    { port: 4317, kind: 'monitoring', use: 'OpenTelemetry collector over gRPC' },
    { port: 4318, kind: 'monitoring', use: 'OpenTelemetry collector over HTTP' },
    { port: 5601, kind: 'search', use: 'Kibana' },
    { port: 8200, kind: 'secrets', use: 'HashiCorp Vault' },
    { port: 8500, kind: 'discovery', use: 'HashiCorp Consul' },
    { port: 9001, kind: 'storage', use: 'MinIO console' },
    { port: 9090, kind: 'monitoring', use: 'Prometheus' },
    { port: 16686, kind: 'monitoring', use: 'Jaeger page' },

    // Web frameworks and dev servers.
    { port: 1313, kind: 'dev server', use: 'Hugo dev server' },
    {
      port: 3000,
      kind: 'dev server',
      use: 'Rails, Express, Next.js, Create React App and Grafana',
    },
    { port: 3001, kind: 'dev server', use: 'second dev server next to one on 3000' },
    { port: 3333, kind: 'dev server', use: 'AdonisJS dev server' },
    { port: 4000, kind: 'dev server', use: 'Phoenix and Jekyll dev servers' },
    { port: 4173, kind: 'dev server', use: 'Vite preview of a production build' },
    { port: 4200, kind: 'dev server', use: 'Angular dev server' },
    { port: 4321, kind: 'dev server', use: 'Astro dev server' },
    { port: 4444, kind: 'testing', use: 'Selenium server' },
    { port: 5000, kind: 'macOS', use: 'Flask dev server, and AirPlay Receiver on macOS' },
    { port: 5173, kind: 'dev server', use: 'Vite dev server' },
    { port: 5174, kind: 'dev server', use: 'second Vite dev server' },
    { port: 5555, kind: 'dev tool', use: 'Prisma Studio' },
    { port: 6006, kind: 'dev tool', use: 'Storybook' },
    { port: 7000, kind: 'macOS', use: 'AirPlay Receiver on macOS' },
    { port: 8000, kind: 'dev server', use: 'Django and Python http.server' },
    {
      port: 8080,
      kind: 'dev server',
      use: 'the usual second web server: Tomcat, Jenkins, proxies',
    },
    {
      port: 8081,
      kind: 'dev server',
      use: 'Metro bundler for React Native, and a second web server',
    },
    { port: 8443, kind: 'dev server', use: 'the usual second HTTPS server' },
    { port: 8787, kind: 'dev server', use: 'Cloudflare Wrangler dev server' },
    { port: 8888, kind: 'notebook', use: 'Jupyter' },
    { port: 9000, kind: 'dev server', use: 'MinIO storage, and PHP-FPM' },
    { port: 9222, kind: 'debugging', use: 'Chrome remote debugging' },
    { port: 9229, kind: 'debugging', use: 'Node.js inspector' },
    { port: 24678, kind: 'dev server', use: 'Vite hot reload connection' },
    { port: 35729, kind: 'dev server', use: 'LiveReload' },

    // Mail catchers.
    { port: 1025, kind: 'mail', use: 'MailHog and Mailpit, catching mail sent by an app' },
    { port: 8025, kind: 'mail', use: 'MailHog and Mailpit, the page showing caught mail' },

    // Local AI and data tools.
    { port: 1234, kind: 'AI', use: 'LM Studio local server' },
    { port: 5678, kind: 'automation', use: 'n8n' },
    { port: 7860, kind: 'AI', use: 'Gradio' },
    { port: 8501, kind: 'AI', use: 'Streamlit' },
    { port: 11434, kind: 'AI', use: 'Ollama' },
  ].sort((a, b) => a.port - b.port),
);

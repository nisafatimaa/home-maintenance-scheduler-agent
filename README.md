# HazelJS Home Maintenance Scheduler Agent

An easy HazelJS agents blog example that still uses production-minded patterns for home maintenance scheduling automation.

It demonstrates:

- `@Agent`, `@Tool`, and `@Delegate` for focused agent responsibilities
- `AgentModule.forRoot()` with observability, metrics, retries, circuit breaker, and rate limiting
- Supervisor routing across maintenance intake, task search, scheduling, provider search, and reminder coordination specialists
- RAG over maintenance task database with `RAGPipeline` and `MemoryVectorStore`
- Guardrails for safer maintenance recommendations
- Evals with `@hazeljs/eval`
- Built-in HazelJS Inspector at `/__hazel`

## Run

```bash
npm install
npm run build
npm run eval
npm run dev
```

The app listens on `http://localhost:3000` by default.

## Try It

```bash
curl -s -X POST http://localhost:3000/maintenance/supervisor \
  -H 'content-type: application/json' \
  -d '{"message":"I have a house, need plumbing maintenance, budget $500, prefer DIY. Schedule my maintenance.","userId":"homeowner-1"}'
```

Open the inspector:

```txt
http://localhost:3000/__hazel
```

The demo uses a deterministic local provider, so no API key is required.

## Architecture

### Agents

- **MaintenanceIntakeAgent**: Extracts home type, maintenance needs, budget, DIY preference, and scheduling preferences
- **TaskSearchAgent**: Retrieves maintenance tasks from the knowledge base using RAG
- **TaskSchedulerAgent**: Creates maintenance schedules with task prioritization and timeline planning
- **ProviderSearchAgent**: Finds service providers based on category, rating, and availability
- **ReminderCoordinatorAgent**: Coordinates maintenance reminders and notifications
- **HomeManagerAgent**: Orchestrates the workflow with supervisor routing

### Features

- **Multi-agent delegation**: Each agent handles a specific aspect of maintenance scheduling
- **RAG-powered task search**: Semantic search over maintenance task database
- **Budget optimization**: Considers budget constraints and DIY preferences
- **Seasonal scheduling**: Creates schedules based on seasonal maintenance needs
- **Provider matching**: Finds reliable service providers for professional tasks
- **Reminder coordination**: Sets up reminders for maintenance tasks
- **Guardrails**: PII redaction and content safety for maintenance recommendations

## HazelJS Packages Used

- `@hazeljs/agent` ^1.0.3 - Agent runtime with tools, memory, and delegation
- `@hazeljs/ai` ^1.0.3 - AI integration module
- `@hazeljs/cache` ^1.0.3 - Caching layer
- `@hazeljs/config` ^1.0.3 - Configuration management
- `@hazeljs/core` ^1.0.3 - Core framework with DI and routing
- `@hazeljs/eval` ^1.0.3 - Evaluation toolkit
- `@hazeljs/guardrails` ^1.0.3 - Content safety and PII handling
- `@hazeljs/inspector` ^1.0.3 - Runtime inspector and DevTools
- `@hazeljs/observability` ^1.0.3 - OpenTelemetry observability
- `@hazeljs/prompts` ^1.0.3 - Prompt engineering utilities
- `@hazeljs/rag` ^1.0.3 - Retrieval-augmented generation
- `@hazeljs/resilience` ^1.0.3 - Resilience patterns (retry, circuit breaker)

## License

Apache-2.0

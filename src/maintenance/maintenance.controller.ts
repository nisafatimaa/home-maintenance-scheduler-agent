import { Body, Controller, Get, Post } from '@hazeljs/core';
import { AgentService } from '@hazeljs/agent';
import type { AgentExecutionResult } from '@hazeljs/agent';
import { HomeManagerAgent } from '../agents/home-manager.agent';
import { MaintenanceIntakeAgent } from '../agents/maintenance-intake.agent';
import { TaskSearchAgent } from '../agents/task-search.agent';
import { TaskSchedulerAgent } from '../agents/task-scheduler.agent';
import { ProviderSearchAgent } from '../agents/provider-search.agent';
import { ReminderCoordinatorAgent } from '../agents/reminder-coordinator.agent';
import { MaintenanceSchedulingLocalLLMProvider } from '../providers/maintenance-scheduling-llm.provider';
import { MaintenanceKnowledgeBaseService } from './maintenance-kb.service';

interface MaintenanceRequestBody {
  message: string;
  userId?: string;
  sessionId?: string;
}

@Controller('maintenance')
export class MaintenanceController {
  private runtimeConfigured = false;

  constructor(
    private readonly agentService: AgentService,
    private readonly knowledgeBase: MaintenanceKnowledgeBaseService
  ) {}

  @Post('intake')
  async intake(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('MaintenanceIntakeAgent', body);
  }

  @Post('tasks')
  async tasks(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('TaskSearchAgent', body);
  }

  @Post('schedule')
  async schedule(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('TaskSchedulerAgent', body);
  }

  @Post('providers')
  async providers(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('ProviderSearchAgent', body);
  }

  @Post('reminders')
  async reminders(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('ReminderCoordinatorAgent', body);
  }

  @Post('manager')
  async manager(@Body() body: MaintenanceRequestBody) {
    return this.executeAgent('HomeManagerAgent', body);
  }

  @Post('supervisor')
  async supervisor(@Body() body: MaintenanceRequestBody) {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    const supervisor = runtime.createSupervisor({
      name: 'maintenance-scheduling-supervisor',
      workers: ['MaintenanceIntakeAgent', 'TaskSearchAgent', 'TaskSchedulerAgent', 'ProviderSearchAgent', 'ReminderCoordinatorAgent'],
      maxRounds: 4,
      systemPrompt:
        'You supervise a maintenance scheduling assistant. Route maintenance analysis to MaintenanceIntakeAgent, task questions to TaskSearchAgent, scheduling to TaskSchedulerAgent, provider search to ProviderSearchAgent, and reminders to ReminderCoordinatorAgent. Finish as soon as the delegated result is sufficient.',
    });

    const result = await supervisor.run(body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
    });

    return {
      response: result.response,
      success: result.success,
      rounds: result.rounds.map((round) => ({
        round: round.round,
        worker: round.decision.worker ?? 'supervisor',
        action: round.decision.action,
        thought: round.decision.thought ?? null,
      })),
      duration: result.totalDuration,
    };
  }

  @Post('rag/search')
  async ragSearch(@Body() body: { query: string; topK?: number }) {
    return this.knowledgeBase.answer(body.query, body.topK ?? 3);
  }

  @Get('runtime')
  async runtime() {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    return {
      agents: runtime.getAgents(),
      tools: Object.fromEntries(
        runtime.getAgents().map((agent) => [
          agent,
          runtime.getAgentTools(agent).map((tool) => tool.name),
        ])
      ),
      metrics: runtime.getMetricsSummary(),
      circuitBreaker: runtime.getCircuitBreakerStatus(),
      rateLimiter: runtime.getRateLimiterStatus(),
      health: await runtime.healthCheck(),
    };
  }

  private async executeAgent(agentName: string, body: MaintenanceRequestBody) {
    this.ensureRuntimeConfigured();
    const result = await this.agentService.execute(agentName, body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
      enableMemory: true,
      enableRAG: agentName === 'TaskSearchAgent',
      metadata: {
        channel: 'api',
        demo: 'home-maintenance-scheduler-agent',
      },
    });

    return this.formatExecution(result);
  }

  private formatExecution(result: AgentExecutionResult) {
    return {
      executionId: result.executionId,
      agentId: result.agentId,
      state: result.state,
      response: result.response,
      error: result.error?.message,
      duration: result.duration,
      steps: result.steps.map((step) => ({
        step: step.stepNumber,
        state: step.state,
        action: step.action?.type,
        tool: step.action?.toolName ?? null,
        toolInput: step.action?.toolInput ?? null,
        toolOutput: step.result?.output ?? null,
        error: step.error?.message ?? step.result?.error ?? null,
        duration: step.duration ?? null,
      })),
    };
  }

  private ensureRuntimeConfigured() {
    if (this.runtimeConfigured) {
      return;
    }

    const runtime = this.agentService.getRuntime();
    runtime.setLLMProvider(new MaintenanceSchedulingLocalLLMProvider());
    (runtime as unknown as { toolRegistry?: { clear: () => void } }).toolRegistry?.clear();

    const registeredAgents = new Set(runtime.getAgents());
    if (!registeredAgents.has('MaintenanceIntakeAgent')) {
      runtime.registerAgent(MaintenanceIntakeAgent);
    }
    if (!registeredAgents.has('TaskSearchAgent')) {
      runtime.registerAgent(TaskSearchAgent as new (...args: unknown[]) => unknown);
    }
    if (!registeredAgents.has('TaskSchedulerAgent')) {
      runtime.registerAgent(TaskSchedulerAgent);
    }
    if (!registeredAgents.has('ProviderSearchAgent')) {
      runtime.registerAgent(ProviderSearchAgent);
    }
    if (!registeredAgents.has('ReminderCoordinatorAgent')) {
      runtime.registerAgent(ReminderCoordinatorAgent);
    }
    if (!registeredAgents.has('HomeManagerAgent')) {
      runtime.registerAgent(HomeManagerAgent);
    }

    runtime.registerAgentInstance('MaintenanceIntakeAgent', new MaintenanceIntakeAgent());
    runtime.registerAgentInstance('TaskSearchAgent', new TaskSearchAgent(this.knowledgeBase));
    runtime.registerAgentInstance('TaskSchedulerAgent', new TaskSchedulerAgent());
    runtime.registerAgentInstance('ProviderSearchAgent', new ProviderSearchAgent());
    runtime.registerAgentInstance('ReminderCoordinatorAgent', new ReminderCoordinatorAgent());
    runtime.registerAgentInstance('HomeManagerAgent', new HomeManagerAgent());
    this.runtimeConfigured = true;
  }
}

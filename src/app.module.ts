import { HazelModule } from '@hazeljs/core';
import { AIModule } from '@hazeljs/ai';
import { AgentModule } from '@hazeljs/agent';
import { CacheModule } from '@hazeljs/cache';
import { ConfigModule } from '@hazeljs/config';
import { GuardrailsModule } from '@hazeljs/guardrails';
import { InspectorModule } from '@hazeljs/inspector';
import { RAGModule } from '@hazeljs/rag';
import { HomeManagerAgent } from './agents/home-manager.agent';
import { MaintenanceIntakeAgent } from './agents/maintenance-intake.agent';
import { TaskSearchAgent } from './agents/task-search.agent';
import { TaskSchedulerAgent } from './agents/task-scheduler.agent';
import { ProviderSearchAgent } from './agents/provider-search.agent';
import { ReminderCoordinatorAgent } from './agents/reminder-coordinator.agent';
import { HealthController } from './health.controller';
import { MaintenanceSchedulingLocalLLMProvider } from './providers/maintenance-scheduling-llm.provider';
import { MaintenanceController } from './maintenance/maintenance.controller';
import { MaintenanceKnowledgeBaseService } from './maintenance/maintenance-kb.service';

@HazelModule({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env', '.env.local'],
      isGlobal: true,
    }) as any,
    CacheModule.forRoot({
      strategy: 'memory',
      isGlobal: true,
    }) as any,
    InspectorModule.forRoot({
      inspectorBasePath: '/__hazel',
      developmentOnly: true,
    }) as any,
    GuardrailsModule.forRoot({
      redactPIIByDefault: true,
      blockInjectionByDefault: true,
      blockToxicityByDefault: true,
    }) as any,
    AIModule,
    RAGModule,
    AgentModule.forRoot({
      runtime: {
        llmProvider: new MaintenanceSchedulingLocalLLMProvider(),
        defaultMaxSteps: 8,
        defaultTimeout: 15000,
        enableObservability: true,
        enableMetrics: true,
        enableRetry: true,
        enableCircuitBreaker: true,
        rateLimitPerMinute: 120,
      },
    }) as any,
  ],
  controllers: [HealthController, MaintenanceController],
  providers: [
    MaintenanceKnowledgeBaseService,
    MaintenanceIntakeAgent,
    TaskSearchAgent,
    TaskSchedulerAgent,
    ProviderSearchAgent,
    ReminderCoordinatorAgent,
    HomeManagerAgent,
  ],
})
export class AppModule {}

import { Service } from '@hazeljs/core';
import { Agent, Delegate } from '@hazeljs/agent';

@Agent({
  name: 'HomeManagerAgent',
  description: 'Coordinates maintenance intake, task search, scheduling, provider search, and reminders.',
  systemPrompt: 'You are the home manager orchestrator. Extract constraints, find tasks, create schedules, locate providers, and set reminders.',
  maxSteps: 8,
  temperature: 0,
})
@Service()
export class HomeManagerAgent {
  @Delegate({
    agent: 'MaintenanceIntakeAgent',
    description: 'Extract home type, maintenance needs, budget, and preferences from a user request.',
    inputField: 'input',
  })
  async analyzeMaintenanceRequest(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'TaskSearchAgent',
    description: 'Retrieve maintenance tasks based on category, season, and difficulty.',
    inputField: 'input',
  })
  async getTasks(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'TaskSchedulerAgent',
    description: 'Build a maintenance schedule from the user request.',
    inputField: 'input',
  })
  async buildSchedule(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'ProviderSearchAgent',
    description: 'Find service providers for maintenance tasks.',
    inputField: 'input',
  })
  async findProviders(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'ReminderCoordinatorAgent',
    description: 'Set reminders for maintenance tasks.',
    inputField: 'input',
  })
  async setReminders(input: string): Promise<string> {
    return '';
  }
}

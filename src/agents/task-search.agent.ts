import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import { MaintenanceKnowledgeBaseService } from '../maintenance/maintenance-kb.service';

@Agent({
  name: 'TaskSearchAgent',
  description: 'Retrieves maintenance tasks from the knowledge base based on category, season, and difficulty.',
  systemPrompt: 'You are a task search specialist. Use retrieved context only and cite source ids.',
  enableRAG: true,
  ragTopK: 3,
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class TaskSearchAgent {
  constructor(private readonly knowledgeBase: MaintenanceKnowledgeBaseService) {}

  @Tool({
    name: 'searchTasks',
    description: 'Search tasks based on category, season, difficulty, and frequency.',
    parameters: [
      {
        name: 'query',
        type: 'string',
        description: 'The task search query or maintenance context',
        required: true,
      },
      {
        name: 'topK',
        type: 'number',
        description: 'Number of tasks to retrieve',
        required: false,
        default: 3,
      },
    ],
  })
  async searchTasks(input: { query: string; topK?: number }) {
    return this.knowledgeBase.answer(input.query, input.topK ?? 3);
  }
}

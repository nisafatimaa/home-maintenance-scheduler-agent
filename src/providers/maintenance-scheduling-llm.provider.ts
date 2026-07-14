import type {
  LLMChatRequest,
  LLMChatResponse,
  LLMProvider,
  LLMToolCall,
} from '@hazeljs/agent';

export class MaintenanceSchedulingLocalLLMProvider implements LLMProvider {
  async chat(request: LLMChatRequest): Promise<LLMChatResponse> {
    const system = request.messages.find((message) => message.role === 'system')?.content ?? '';
    const user = request.messages[request.messages.length - 1]?.content ?? '';
    const transcript = request.messages.map((message) => message.content).join('\n');
    const toolNames = request.tools?.map((tool) => tool.function.name) ?? [];

    if (system.includes('Available workers:')) {
      return this.routeSupervisor(user);
    }

    if (toolNames.includes('extractMaintenanceProfile')) {
      return this.runIntake(user, transcript);
    }

    if (toolNames.includes('searchTasks')) {
      return this.runTaskSearch(user, transcript);
    }

    if (toolNames.includes('scheduleTasks')) {
      return this.runTaskScheduler(user, transcript);
    }

    if (toolNames.includes('findProviders')) {
      return this.runProviderSearch(user, transcript);
    }

    if (toolNames.includes('setReminders')) {
      return this.runReminderCoordinator(user, transcript);
    }

    if (toolNames.includes('analyzeMaintenanceRequest')) {
      return this.runManager(user, transcript);
    }

    return this.response('I can help schedule home maintenance tasks, find service providers, and set reminders.');
  }

  async *streamChat(request: LLMChatRequest): AsyncIterable<{ content?: string; done?: boolean }> {
    const response = await this.chat(request);
    for (const token of response.content.split(/(\s+)/).filter(Boolean)) {
      yield { content: token };
    }
    yield { done: true };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  getSupportedModels(): string[] {
    return ['local-maintenance-scheduler'];
  }

  private routeSupervisor(userMessage: string): LLMChatResponse {
    const task = this.extractOriginalTask(userMessage);
    const completed = userMessage.includes('Work completed so far:');

    if (completed) {
      return this.response(
        JSON.stringify({
          action: 'finish',
          thought: 'The specialist returned enough maintenance-scheduling context.',
          response: this.summarizeFromContext(userMessage),
        })
      );
    }

    const route = this.pickRoute(task);
    const workerByRoute: Record<string, string> = {
      intake: 'MaintenanceIntakeAgent',
      search: 'TaskSearchAgent',
      scheduler: 'TaskSchedulerAgent',
      provider: 'ProviderSearchAgent',
      reminder: 'ReminderCoordinatorAgent',
    };

    return this.response(
      JSON.stringify({
        action: 'delegate',
        worker: workerByRoute[route],
        subtask: task,
        thought: `Route to ${workerByRoute[route]} based on the maintenance scheduling request.`,
      })
    );
  }

  private runIntake(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: extractMaintenanceProfile]')) {
      return this.toolCall('extractMaintenanceProfile', {
        message: user,
        userId: this.extractUserId(user) ?? 'homeowner-demo',
      });
    }

    return this.response('Maintenance intake complete. The profile includes home type, maintenance needs, budget, and preferences.');
  }

  private runTaskSearch(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: searchTasks]')) {
      return this.toolCall('searchTasks', {
        query: user,
        topK: 3,
      });
    }

    return this.response('Task search complete. Use the retrieved tasks and cite source ids.');
  }

  private runTaskScheduler(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: scheduleTasks]')) {
      return this.toolCall('scheduleTasks', {
        category: this.extractCategory(user) ?? 'general',
        timeframe: this.extractTimeframe(user) ?? 'monthly',
        budget: this.extractBudget(user) ?? 500,
        diyPreference: this.extractDiyPreference(user) ?? 'either',
      });
    }

    return this.response('Task scheduling complete. Return the schedule, task details, and highlights from the tool result.');
  }

  private runProviderSearch(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: findProviders]')) {
      return this.toolCall('findProviders', {
        category: this.extractCategory(user) ?? 'general',
        location: this.extractLocation(user) ?? 'local',
      });
    }

    return this.response('Provider search complete. Return provider details and contact information.');
  }

  private runReminderCoordinator(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: setReminders]')) {
      return this.toolCall('setReminders', {
        tasks: user,
        frequency: this.extractFrequency(user) ?? 'monthly',
      });
    }

    return this.response('Reminder coordination complete. Return reminder schedule and notification settings.');
  }

  private runManager(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: analyzeMaintenanceRequest]')) {
      return this.toolCall('analyzeMaintenanceRequest', { input: user });
    }

    if (!transcript.includes('[Tool: getTasks]')) {
      return this.toolCall('getTasks', { input: user });
    }

    if (!transcript.includes('[Tool: buildSchedule]')) {
      return this.toolCall('buildSchedule', { input: user });
    }

    if (!transcript.includes('[Tool: findProviders]')) {
      return this.toolCall('findProviders', { input: user });
    }

    if (!transcript.includes('[Tool: setReminders]')) {
      return this.toolCall('setReminders', { input: user });
    }

    return this.response('Home maintenance plan complete. Combine maintenance profile, tasks, schedule, providers, and reminders into a comprehensive plan.');
  }

  private pickRoute(text: string): string {
    const lower = text.toLowerCase();
    if (/\bschedule|plan|calendar|timeline|when\b/.test(lower)) {
      return 'scheduler';
    }

    if (/\btask|find|search|maintenance|what needs\b/.test(lower)) {
      return 'search';
    }

    if ((/\bprovider|service|contractor|hire|professional\b/).test(lower)) {
      return 'provider';
    }

    if ((/\breminder|notify|alert|remember|notification\b/).test(lower)) {
      return 'reminder';
    }

    return 'intake';
  }

  private summarizeFromContext(context: string): string {
    const result = context
      .split('Result:')
      .pop()
      ?.split('Decide the next action.')[0]
      ?.trim();
    return result || 'The maintenance scheduling request was routed and completed.';
  }

  private extractOriginalTask(prompt: string): string {
    const match = prompt.match(/Original task:\s*([\s\S]*?)(?:\n\n|$)/i);
    return match?.[1]?.trim() || prompt;
  }

  private toolCall(name: string, args: Record<string, unknown>): LLMChatResponse {
    const call: LLMToolCall = {
      id: `call_${name}_${Date.now()}`,
      type: 'function',
      function: {
        name,
        arguments: JSON.stringify(args),
      },
    };

    return {
      content: `Calling ${name}.`,
      tool_calls: [call],
      finishReason: 'tool_calls',
    };
  }

  private response(content: string): LLMChatResponse {
    return {
      content,
      finishReason: 'stop',
      usage: {
        promptTokens: 0,
        completionTokens: content.length,
        totalTokens: content.length,
      },
    };
  }

  private extractUserId(text: string): string | undefined {
    return text.match(/\bhomeowner-\w+\b/i)?.[0].toLowerCase();
  }

  private extractCategory(text: string): string | undefined {
    const categories = ['plumbing', 'electrical', 'hvac', 'landscaping', 'cleaning', 'structural', 'appliance'];
    const lower = text.toLowerCase();
    for (const category of categories) {
      if (lower.includes(category)) {
        return category;
      }
    }
    return undefined;
  }

  private extractTimeframe(text: string): string | undefined {
    const lower = text.toLowerCase();
    if (lower.includes('monthly')) return 'monthly';
    if (lower.includes('quarterly')) return 'quarterly';
    if (lower.includes('annual') || lower.includes('yearly')) return 'annual';
    return undefined;
  }

  private extractBudget(text: string): number | undefined {
    const match = text.match(/\$(\d+)/);
    return match ? Number(match[1]) : undefined;
  }

  private extractDiyPreference(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('diy') || lower.includes('do it myself')) return 'diy';
    if (lower.includes('professional') || lower.includes('hire')) return 'professional';
    return 'either';
  }

  private extractLocation(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('local') || lower.includes('nearby')) return 'local';
    return 'local';
  }

  private extractFrequency(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('monthly')) return 'monthly';
    if (lower.includes('quarterly')) return 'quarterly';
    if (lower.includes('annual') || lower.includes('yearly')) return 'annual';
    return 'monthly';
  }
}

import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import type { MaintenanceTask } from '../data/maintenance-fixtures';
import { maintenanceTasks } from '../data/maintenance-fixtures';

interface ScheduledTask {
  task: MaintenanceTask;
  scheduledDate: string;
  estimatedDuration: number;
  estimatedCost: number;
  priority: string;
}

@Agent({
  name: 'TaskSchedulerAgent',
  description: 'Creates maintenance schedules with task prioritization and timeline planning.',
  systemPrompt: 'You are a task scheduling specialist. Create balanced schedules with proper prioritization and realistic timelines.',
  maxSteps: 5,
  temperature: 0,
})
@Service()
export class TaskSchedulerAgent {
  @Tool({
    name: 'scheduleTasks',
    description: 'Create a maintenance schedule from constraints and preferences.',
    parameters: [
      {
        name: 'category',
        type: 'string',
        description: 'Maintenance category',
        required: true,
      },
      {
        name: 'timeframe',
        type: 'string',
        description: 'Schedule timeframe (monthly, quarterly, annual)',
        required: true,
      },
      {
        name: 'budget',
        type: 'number',
        description: 'Available budget',
        required: true,
      },
      {
        name: 'diyPreference',
        type: 'string',
        description: 'DIY preference (diy, professional, either)',
        required: true,
      },
    ],
  })
  async scheduleTasks(input: {
    category: string;
    timeframe: string;
    budget: number;
    diyPreference: string;
  }) {
    const filteredTasks = this.filterTasks(input.category, input.diyPreference, input.budget);
    const scheduledTasks = this.createSchedule(filteredTasks, input.timeframe, input.budget);

    return {
      category: input.category,
      timeframe: input.timeframe,
      budget: input.budget,
      diyPreference: input.diyPreference,
      schedule: scheduledTasks,
      scheduleSummary: this.calculateScheduleSummary(scheduledTasks),
      maintenanceTips: this.generateMaintenanceTips(input.category),
    };
  }

  private filterTasks(category: string, diyPreference: string, budget: number): MaintenanceTask[] {
    return maintenanceTasks.filter((task) => {
      // Filter by category
      if (category !== 'general' && task.category !== category) return false;

      // Filter by DIY preference
      if (diyPreference === 'diy' && task.difficulty === 'professional') return false;
      if (diyPreference === 'professional' && task.difficulty === 'diy') return false;

      // Filter by budget
      if (task.estimatedCost > budget * 0.5) return false;

      return true;
    });
  }

  private createSchedule(filteredTasks: MaintenanceTask[], timeframe: string, budget: number): ScheduledTask[] {
    const scheduledTasks: ScheduledTask[] = [];
    const today = new Date();
    let totalCost = 0;

    for (let i = 0; i < filteredTasks.length; i++) {
      const task = filteredTasks[i];
      if (totalCost + task.estimatedCost <= budget) {
        const scheduledDate = this.calculateScheduledDate(today, i, timeframe);
        scheduledTasks.push({
          task,
          scheduledDate: scheduledDate.toISOString().split('T')[0],
          estimatedDuration: task.estimatedDuration,
          estimatedCost: task.estimatedCost,
          priority: task.priority,
        });
        totalCost += task.estimatedCost;
      }
    }

    return scheduledTasks;
  }

  private calculateScheduledDate(startDate: Date, index: number, timeframe: string): Date {
    const date = new Date(startDate);
    const daysToAdd = timeframe === 'monthly' ? 30 : timeframe === 'quarterly' ? 90 : 365;
    date.setDate(date.getDate() + (index * Math.floor(daysToAdd / Math.max(1, 3))));
    return date;
  }

  private calculateScheduleSummary(scheduledTasks: ScheduledTask[]) {
    const totalDuration = scheduledTasks.reduce((sum, item) => sum + item.estimatedDuration, 0);
    const totalCost = scheduledTasks.reduce((sum, item) => sum + item.estimatedCost, 0);
    const highPriorityTasks = scheduledTasks.filter((item) => item.priority === 'high').length;

    return {
      totalEstimatedDuration: totalDuration,
      totalEstimatedCost: totalCost,
      totalTasks: scheduledTasks.length,
      highPriorityTasks,
      avgDurationPerTask: Math.round(totalDuration / Math.max(1, scheduledTasks.length)),
    };
  }

  private generateMaintenanceTips(category: string): string[] {
    const tips: string[] = [
      'Keep a maintenance log to track completed tasks',
      'Schedule tasks during appropriate seasons for best results',
      'Budget for unexpected repairs',
      'Consider preventive maintenance to avoid costly repairs',
    ];

    if (category === 'plumbing') {
      tips.push('Know the location of your main water shut-off valve');
      tips.push('Regularly check for leaks under sinks and toilets');
    }

    if (category === 'electrical') {
      tips.push('Test smoke detectors monthly');
      tips.push('Keep electrical panel accessible and labeled');
    }

    if (category === 'hvac') {
      tips.push('Change filters regularly to maintain efficiency');
      tips.push('Schedule professional maintenance annually');
    }

    if (category === 'landscaping') {
      tips.push('Water plants according to seasonal needs');
      tips.push('Prune trees and shrubs during dormant seasons');
    }

    return tips;
  }
}

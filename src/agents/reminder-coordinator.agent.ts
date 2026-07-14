import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';

interface Reminder {
  taskId: string;
  taskName: string;
  reminderDate: string;
  frequency: string;
  notificationMethod: string;
}

@Agent({
  name: 'ReminderCoordinatorAgent',
  description: 'Coordinates maintenance reminders and notifications.',
  systemPrompt: 'You are a reminder coordination specialist. Set up reminders for maintenance tasks.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class ReminderCoordinatorAgent {
  @Tool({
    name: 'setReminders',
    description: 'Set up reminders for maintenance tasks.',
    parameters: [
      {
        name: 'tasks',
        type: 'string',
        description: 'Tasks to set reminders for',
        required: true,
      },
      {
        name: 'frequency',
        type: 'string',
        description: 'Reminder frequency (monthly, quarterly, annual)',
        required: true,
      },
    ],
  })
  async setReminders(input: { tasks: string; frequency: string }) {
    const reminders = this.generateReminders(input.tasks, input.frequency);

    return {
      tasks: input.tasks,
      frequency: input.frequency,
      reminders,
      reminderSummary: this.calculateReminderSummary(reminders),
      notificationSettings: this.getNotificationSettings(),
    };
  }

  private generateReminders(tasks: string, frequency: string): Reminder[] {
    const taskList = this.parseTasks(tasks);
    const reminders: Reminder[] = [];
    const today = new Date();

    taskList.forEach((task, index) => {
      const reminderDate = this.calculateReminderDate(today, index, frequency);
      reminders.push({
        taskId: `reminder-${index}`,
        taskName: task,
        reminderDate: reminderDate.toISOString().split('T')[0],
        frequency,
        notificationMethod: 'email',
      });
    });

    return reminders;
  }

  private parseTasks(tasks: string): string[] {
    const taskList = tasks.split(',').map((task) => task.trim());
    return taskList.length > 0 ? taskList : ['general maintenance'];
  }

  private calculateReminderDate(startDate: Date, index: number, frequency: string): Date {
    const date = new Date(startDate);
    const daysToAdd = frequency === 'monthly' ? 30 : frequency === 'quarterly' ? 90 : 365;
    date.setDate(date.getDate() + (index * Math.floor(daysToAdd / Math.max(1, 3))));
    return date;
  }

  private calculateReminderSummary(reminders: Reminder[]) {
    return {
      totalReminders: reminders.length,
      firstReminder: reminders[0]?.reminderDate,
      lastReminder: reminders[reminders.length - 1]?.reminderDate,
      notificationMethods: ['email', 'sms', 'push'],
    };
  }

  private getNotificationSettings() {
    return {
      email: true,
      sms: false,
      push: true,
      advanceNoticeDays: 7,
    };
  }
}

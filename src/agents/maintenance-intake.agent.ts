import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';

@Agent({
  name: 'MaintenanceIntakeAgent',
  description: 'Extracts home type, maintenance needs, budget, DIY preference, and scheduling preferences.',
  systemPrompt: 'You are a maintenance intake specialist. Extract the homeowner profile before any maintenance schedule is created.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class MaintenanceIntakeAgent {
  @Tool({
    name: 'extractMaintenanceProfile',
    description: 'Extract structured maintenance planning information from a user request.',
    parameters: [
      {
        name: 'message',
        type: 'string',
        description: 'The raw user request',
        required: true,
      },
      {
        name: 'userId',
        type: 'string',
        description: 'User id when available',
        required: false,
      },
    ],
  })
  async extractMaintenanceProfile(input: { message: string; userId?: string }) {
    const message = input.message;
    const homeType = this.extractHomeType(message);
    const maintenanceNeeds = this.extractMaintenanceNeeds(message);
    const budget = this.extractBudget(message);
    const diyPreference = this.extractDiyPreference(message);
    const timeframe = this.extractTimeframe(message);
    const season = this.extractSeason(message);

    return {
      userId: input.userId ?? 'homeowner-demo',
      homeType,
      maintenanceNeeds,
      budget,
      diyPreference,
      timeframe,
      season,
      preferences: {
        emergencyOnly: this.detectPreference(message, 'emergency', 'urgent', 'immediate'),
        preventive: this.detectPreference(message, 'preventive', 'maintenance', 'regular'),
        seasonal: this.detectPreference(message, 'seasonal', 'spring', 'fall'),
      },
    };
  }

  private extractHomeType(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('house') || lower.includes('single family')) return 'house';
    if (lower.includes('apartment') || lower.includes('condo')) return 'apartment';
    if (lower.includes('townhouse')) return 'townhouse';
    return 'house';
  }

  private extractMaintenanceNeeds(message: string): string[] {
    const needs: string[] = [];
    const lower = message.toLowerCase();

    if (lower.includes('plumbing') || lower.includes('water') || lower.includes('leak')) needs.push('plumbing');
    if (lower.includes('electrical') || lower.includes('wiring') || lower.includes('power')) needs.push('electrical');
    if (lower.includes('hvac') || lower.includes('heating') || lower.includes('cooling') || lower.includes('ac')) needs.push('hvac');
    if (lower.includes('landscaping') || lower.includes('lawn') || lower.includes('garden')) needs.push('landscaping');
    if (lower.includes('cleaning') || lower.includes('deep clean')) needs.push('cleaning');
    if (lower.includes('roof') || lower.includes('structural')) needs.push('structural');
    if (lower.includes('appliance') || lower.includes('fridge') || lower.includes('washer')) needs.push('appliance');

    return needs.length > 0 ? needs : ['general'];
  }

  private extractBudget(message: string): number | undefined {
    const match = message.match(/\$(\d+)/);
    return match ? Number(match[1]) : undefined;
  }

  private extractDiyPreference(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('diy') || lower.includes('do it myself')) return 'diy';
    if (lower.includes('professional') || lower.includes('hire')) return 'professional';
    return 'either';
  }

  private extractTimeframe(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('monthly')) return 'monthly';
    if (lower.includes('quarterly')) return 'quarterly';
    if (lower.includes('annual') || lower.includes('yearly')) return 'annual';
    return 'monthly';
  }

  private extractSeason(message: string): string {
    const lower = message.toLowerCase();
    if (lower.includes('spring')) return 'spring';
    if (lower.includes('summer')) return 'summer';
    if (lower.includes('fall') || lower.includes('autumn')) return 'fall';
    if (lower.includes('winter')) return 'winter';
    return 'all';
  }

  private detectPreference(message: string, ...keywords: string[]): boolean {
    const lower = message.toLowerCase();
    return keywords.some((keyword) => lower.includes(keyword));
  }
}

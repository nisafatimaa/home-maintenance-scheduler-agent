import { MaintenanceIntakeAgent } from '../agents/maintenance-intake.agent';
import { TaskSearchAgent } from '../agents/task-search.agent';
import { TaskSchedulerAgent } from '../agents/task-scheduler.agent';
import { ProviderSearchAgent } from '../agents/provider-search.agent';
import { ReminderCoordinatorAgent } from '../agents/reminder-coordinator.agent';
import { HomeManagerAgent } from '../agents/home-manager.agent';
import { MaintenanceKnowledgeBaseService } from '../maintenance/maintenance-kb.service';

async function runMaintenanceEval() {
  const knowledgeBase = new MaintenanceKnowledgeBaseService();
  await knowledgeBase.onModuleInit();

  console.log('Running Home Maintenance Scheduler Agent Evaluation...\n');

  console.log('=== Maintenance Intake Agent ===');
  
  const maintenanceIntakeAgent = new MaintenanceIntakeAgent();
  
  try {
    const result1 = await maintenanceIntakeAgent.extractMaintenanceProfile({
      message: 'I have a house, need plumbing maintenance, budget $500, prefer DIY',
      userId: 'homeowner-1',
    });
    const passed1 = 
      result1.homeType === 'house' &&
      result1.maintenanceNeeds.includes('plumbing') &&
      result1.diyPreference === 'diy';
    console.log(`${passed1 ? '✓' : '✗'} Extract house type and plumbing needs`);
  } catch (error) {
    console.log(`✗ Extract house type and plumbing needs - Error: ${error}`);
  }

  try {
    const result2 = await maintenanceIntakeAgent.extractMaintenanceProfile({
      message: 'Apartment, need HVAC maintenance, budget $300, prefer professional',
      userId: 'homeowner-2',
    });
    const passed2 = 
      result2.homeType === 'apartment' &&
      result2.maintenanceNeeds.includes('hvac') &&
      result2.diyPreference === 'professional';
    console.log(`${passed2 ? '✓' : '✗'} Extract apartment type and HVAC needs`);
  } catch (error) {
    console.log(`✗ Extract apartment type and HVAC needs - Error: ${error}`);
  }

  console.log('\n=== Task Search Agent ===');
  
  const taskSearchAgent = new TaskSearchAgent(knowledgeBase);

  try {
    const result1 = await taskSearchAgent.searchTasks({ query: 'Find HVAC maintenance tasks', topK: 3 });
    const parsed1 = JSON.parse(JSON.stringify(result1));
    const hasHVAC = parsed1.sources?.some((s: any) => s.category === 'hvac');
    console.log(`${hasHVAC ? '✓' : '✗'} Find HVAC maintenance tasks`);
  } catch (error) {
    console.log(`✗ Find HVAC maintenance tasks - Error: ${error}`);
  }

  try {
    const result2 = await taskSearchAgent.searchTasks({ query: 'Find plumbing maintenance tasks', topK: 3 });
    const parsed2 = JSON.parse(JSON.stringify(result2));
    const hasPlumbing = parsed2.sources?.some((s: any) => s.category === 'plumbing');
    console.log(`${hasPlumbing ? '✓' : '✗'} Find plumbing maintenance tasks`);
  } catch (error) {
    console.log(`✗ Find plumbing maintenance tasks - Error: ${error}`);
  }

  console.log('\n=== Task Scheduler Agent ===');
  
  const taskSchedulerAgent = new TaskSchedulerAgent();

  try {
    const result = await taskSchedulerAgent.scheduleTasks({
      category: 'hvac',
      timeframe: 'monthly',
      budget: 500,
      diyPreference: 'diy',
    });
    const passed = result.category === 'hvac' && result.schedule.length > 0;
    console.log(`${passed ? '✓' : '✗'} Create HVAC maintenance schedule`);
  } catch (error) {
    console.log(`✗ Create HVAC maintenance schedule - Error: ${error}`);
  }

  console.log('\n=== Provider Search Agent ===');
  
  const providerSearchAgent = new ProviderSearchAgent();

  try {
    const result = await providerSearchAgent.findProviders({
      category: 'plumbing',
      location: 'local',
    });
    const passed = result.providers.length > 0 && result.category === 'plumbing';
    console.log(`${passed ? '✓' : '✗'} Find plumbing service providers`);
  } catch (error) {
    console.log(`✗ Find plumbing service providers - Error: ${error}`);
  }

  console.log('\n=== Reminder Coordinator Agent ===');
  
  const reminderCoordinatorAgent = new ReminderCoordinatorAgent();

  try {
    const result = await reminderCoordinatorAgent.setReminders({
      tasks: 'HVAC filter replacement, gutter cleaning',
      frequency: 'monthly',
    });
    const passed = result.reminders.length > 0 && result.frequency === 'monthly';
    console.log(`${passed ? '✓' : '✗'} Set maintenance reminders`);
  } catch (error) {
    console.log(`✗ Set maintenance reminders - Error: ${error}`);
  }

  console.log('\nEvaluation complete!');
}

runMaintenanceEval().catch((error) => {
  console.error('Evaluation failed:', error);
  process.exit(1);
});

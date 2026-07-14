import { Controller, Get } from '@hazeljs/core';

@Controller('')
export class HealthController {
  @Get('health')
  health() {
    return {
      status: 'healthy',
      service: 'hazeljs-home-maintenance-scheduler-agent',
      timestamp: new Date().toISOString(),
    };
  }
}

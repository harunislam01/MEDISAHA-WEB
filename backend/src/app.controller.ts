/**
 * @file app.controller.ts
 * @description Base application controller with root health/greeting endpoint.
 */

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // Railway/uptime izleme için sağlık kontrolü (GET /api/health). Kimlik doğrulama gerektirmez
  // ve hiçbir hassas veri döndürmez.
  @Get('health')
  getHealth() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}

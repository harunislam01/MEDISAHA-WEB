/**
 * @file app.service.ts
 * @description Base application service providing root greetings.
 */

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}

import { Controller, Get } from '@nestjs/common';

@Controller()
export class SaludController {
  @Get('livez')
  saludar() {
    return { "status": "ok" };
  }
}
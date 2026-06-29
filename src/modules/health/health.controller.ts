import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';
import { HealthCheckService, HttpHealthIndicator, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { Public } from '../../common/decorators/public.decorator';

@Controller('health')
export class HealthController {
  constructor(
    private readonly healthService: HealthService,
    private readonly http: HttpHealthIndicator,
    private readonly db: TypeOrmHealthIndicator,
    private readonly healthCheckService: HealthCheckService,
  ) {}

  @Get()
  @Public()
  getHello() {
    return this.healthService.getHello();
  }

  @Get('live')
  @Public()
  async liveness() {
    return this.healthCheckService.check([
      () => this.http.pingCheck('localhost', 'https://localhost'),
    ]);
  }

  @Get('ready')
  @Public()
  async readiness() {
    return this.healthCheckService.check([
      () => this.db.pingCheck('database'),
      // Add other checks like Redis, etc.
    ]);
  }
}
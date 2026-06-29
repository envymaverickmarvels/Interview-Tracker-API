import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  getHello(): string {
    return 'Hello World!';
  }

  checkDatabase(): Promise<boolean> {
    // In a real app, you would check the database connection here.
    // For now, we return a resolved promise.
    return Promise.resolve(true);
  }

  checkRedis(): Promise<boolean> {
    // Similarly, check Redis connection.
    return Promise.resolve(true);
  }
}
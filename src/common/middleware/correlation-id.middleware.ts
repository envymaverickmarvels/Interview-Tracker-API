import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const id =
      req.headers['x-correlation-id'] ||
      Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
    req['correlationId'] = id;
    res.setHeader('x-correlation-id', id);
    next();
  }
}
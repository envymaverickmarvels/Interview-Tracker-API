import { User } from '@/modules/users/entities/user.entity';

/**
 * Extended Request interface that includes user and cookies properties
 */
export interface RequestWithUser extends Express.Request {
  user?: User;
  cookies?: Record<string, string>;
}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InterviewsController } from './interviews.controller';
import { InterviewsService } from './interviews.service';
import { Interview } from './entities/interview.entity';
import { Round } from './entities/round.entity';
import { UsersModule } from '../users/users.module';
import { InterviewsRepository } from './repositories/interviews.repository';
import { RoundsRepository } from './repositories/rounds.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Interview, Round]),
    UsersModule,
  ],
  controllers: [InterviewsController],
  providers: [InterviewsService, InterviewsRepository, RoundsRepository],
})
export class InterviewsModule {}
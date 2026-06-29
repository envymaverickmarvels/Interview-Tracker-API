import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsRelations } from 'typeorm';
import { Interview } from '@/modules/interviews/entities/interview.entity';

@Injectable()
export class InterviewsRepository {
  constructor(
    @InjectRepository(Interview)
    private repository: Repository<Interview>,
  ) {}

  findAll(userId: string): Promise<Interview[]> {
    return this.repository.find({
      where: { userId },
      relations: ['rounds'] as FindOptionsRelations<Interview>,
      order: { interviewDate: 'DESC' },
    });
  }

  findOne(id: string, userId: string): Promise<Interview | null> {
    return this.repository.findOne({
      where: { id, userId },
      relations: ['rounds'] as FindOptionsRelations<Interview>,
    });
  }

  create(interview: Interview): Promise<Interview> {
    return this.repository.save(interview);
  }

  update(id: string, userId: string, interview: Partial<Interview>): Promise<Interview> {
    return this.repository.save({
      id,
      userId,
      ...interview,
    } as Interview);
  }

  remove(id: string, userId: string): Promise<void> {
    return this.repository.delete({ id, userId }).then(() => undefined);
  }
}
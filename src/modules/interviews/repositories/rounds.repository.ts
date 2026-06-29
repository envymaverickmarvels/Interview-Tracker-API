import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsRelations } from 'typeorm';
import { Round } from '@/modules/interviews/entities/round.entity';

@Injectable()
export class RoundsRepository {
  constructor(
    @InjectRepository(Round)
    private repository: Repository<Round>,
  ) {}

  findByInterviewId(interviewId: string): Promise<Round[]> {
    return this.repository.find({
      where: { interview: { id: interviewId } },
      order: { roundNumber: 'ASC' },
    });
  }

  findOne(id: string): Promise<Round | null> {
    return this.repository.findOne({ where: { id } });
  }

  findOneWithRelation(id: string, relation: string): Promise<Round | null> {
    return this.repository.findOne({
      where: { id },
      relations: [relation] as FindOptionsRelations<Round>,
    });
  }

  findByNumberAndInterviewId(
    roundNumber: number,
    interviewId: string,
  ): Promise<Round | null> {
    return this.repository.findOne({
      where: {
        roundNumber,
        interview: { id: interviewId }
      }
    });
  }

  create(round: Round): Promise<Round> {
    return this.repository.save(round);
  }

  update(id: string, round: Partial<Round>): Promise<Round> {
    return this.repository.save({
      id,
      ...round,
    } as Round);
  }

  remove(id: string): Promise<void> {
    return this.repository.delete(id).then(() => undefined);
  }
}
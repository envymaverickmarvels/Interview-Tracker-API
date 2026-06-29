import { IsInt, Min, IsIn, IsOptional } from 'class-validator';
import { RoundStatus } from '../entities/round.entity';

export class CreateRoundDto {
  @IsInt()
  @Min(1)
  roundNumber: number;

  @IsIn(Object.values(RoundStatus))
  status: RoundStatus;
}
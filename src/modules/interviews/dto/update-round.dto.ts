import { IsInt, Min, IsIn, IsOptional } from 'class-validator';
import { RoundStatus } from '../entities/round.entity';

export class UpdateRoundDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  roundNumber?: number;

  @IsIn(Object.values(RoundStatus))
  @IsOptional()
  status?: RoundStatus;
}
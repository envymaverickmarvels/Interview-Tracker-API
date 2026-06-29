import { IsString, IsDate, IsUrl, IsOptional, IsIn, IsInt, Min, IsArray, IsPhoneNumber } from 'class-validator';
import { InterviewMode } from '../entities/interview.entity';
import { JobMode } from '../entities/interview.entity';

export class UpdateInterviewDto {
  @IsString()
  @IsOptional()
  companyName?: string;

  @IsString()
  @IsOptional()
  positionApplied?: string;

  @IsDate()
  @IsOptional()
  interviewDate?: Date;

  @IsIn(Object.values(InterviewMode))
  @IsOptional()
  mode?: InterviewMode;

  @IsUrl()
  @IsOptional()
  meetingLink?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  @IsPhoneNumber()
  consultantPhone?: string;

  @IsString()
  @IsOptional()
  @IsPhoneNumber()
  hrPhone?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  numberOfRounds?: number;

  @IsIn(Object.values(JobMode))
  @IsOptional()
  jobMode?: JobMode;

  @IsString()
  @IsOptional()
  workLocation?: string;

  // Validate conditional fields if they are being updated
  validate() {
    if (this.mode !== undefined && this.mode === 'online' && !this.meetingLink) {
      throw new Error('Meeting link is required for online interviews');
    }
    if (this.mode !== undefined && this.mode === 'offline' && !this.address) {
      throw new Error('Address is required for offline interviews');
    }
    if (this.jobMode !== undefined &&
        [JobMode.WFO, JobMode.HYBRID].includes(this.jobMode) &&
        !this.workLocation) {
      throw new Error('Work location is required for WFO or Hybrid job modes');
    }
  }
}
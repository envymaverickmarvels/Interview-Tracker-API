import { IsString, IsDate, IsNotEmpty, IsUrl, IsOptional, IsIn, IsInt, Min, IsArray, IsPhoneNumber } from 'class-validator';
import { InterviewMode } from '../entities/interview.entity';
import { JobMode } from '../entities/interview.entity';

export class CreateInterviewDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  positionApplied: string;

  @IsDate()
  interviewDate: Date;

  @IsIn(Object.values(InterviewMode))
  mode: InterviewMode;

  @IsUrl()
  @IsOptional()
  meetingLink?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsNotEmpty()
  @IsPhoneNumber()
  consultantPhone: string;

  @IsString()
  @IsNotEmpty()
  @IsPhoneNumber()
  hrPhone: string;

  @IsInt()
  @Min(1)
  numberOfRounds: number;

  @IsIn(Object.values(JobMode))
  jobMode: JobMode;

  @IsString()
  @IsOptional()
  workLocation?: string;

  // Validate conditional fields
  validate() {
    if (this.mode === InterviewMode.ONLINE && !this.meetingLink) {
      throw new Error('Meeting link is required for online interviews');
    }
    if (this.mode === InterviewMode.OFFLINE && !this.address) {
      throw new Error('Address is required for offline interviews');
    }
    if ([JobMode.WFO, JobMode.HYBRID].includes(this.jobMode) && !this.workLocation) {
      throw new Error('Work location is required for WFO or Hybrid job modes');
    }
    // Validate meeting link format (basic check)
    if (this.meetingLink && ![
      'meet.google.com',
      'teams.microsoft.com',
      'zoom.us',
      'zoom.com'
    ].some(domain => this.meetingLink!.includes(domain))) {
      // Allow other domains for flexibility
      // In production, you might want stricter validation
    }
  }
}
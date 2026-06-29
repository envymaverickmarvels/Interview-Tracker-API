import { IsEmail, IsString, MinLength, IsDate, IsArray, IsOptional, IsUrl, IsIn, IsInt, Min } from 'class-validator';
import { JobStatus } from '../../users/entities/user.entity';

export class RegisterDto {
  @IsString()
  fullName: string;

  @IsDate()
  dateOfBirth: Date;

  @IsString()
  currentRole: string;

  @IsString()
  @IsOptional()
  professionalSummary?: string;

  @IsArray()
  @IsString({ each: true })
  skills: string[];

  @IsArray()
  @IsString({ each: true })
  languages: string[];

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  panNumber?: string;

  @IsString()
  @IsOptional()
  epfNumber?: string;

  @IsIn(Object.values(JobStatus))
  currentJobStatus: JobStatus;

  @IsInt()
  @Min(0)
  noticePeriodDuration: number;

  @IsArray()
  @IsString({ each: true })
  preferredLocations: string[];

  @IsUrl()
  @IsOptional()
  cvUrl?: string;

  @IsString()
  @MinLength(8)
  password: string;
}
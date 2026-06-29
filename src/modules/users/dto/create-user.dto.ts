import { IsString, IsDate, IsOptional, IsArray, IsIn, IsInt, Min, IsUrl, IsEmail, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { JobStatus } from '../entities/user.entity';

export class CreateUserDto {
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

  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(10)
  phoneNumber: string;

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

  @IsString()
  @IsOptional()
  cvUrl?: string;

  @IsString()
  @MinLength(8)
  password: string;
}
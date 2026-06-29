import { IsString, IsDate, IsOptional, IsArray, IsIn, IsInt, Min, IsUrl, IsEmail, MinLength } from 'class-validator';
import { JobStatus } from '../entities/user.entity';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  fullName?: string;

  @IsDate()
  @IsOptional()
  dateOfBirth?: Date;

  @IsString()
  @IsOptional()
  currentRole?: string;

  @IsString()
  @IsOptional()
  professionalSummary?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  languages?: string[];

  @IsString()
  @IsEmail()
  @IsOptional()
  email?: string;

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
  @IsOptional()
  currentJobStatus?: JobStatus;

  @IsInt()
  @Min(0)
  @IsOptional()
  noticePeriodDuration?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  preferredLocations?: string[];

  @IsString()
  @IsOptional()
  cvUrl?: string;

  @IsString()
  @MinLength(8)
  @IsOptional()
  password?: string;
}
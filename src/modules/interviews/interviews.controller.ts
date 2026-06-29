import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request, ParseUUIDPipe, Query } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { UpdateRoundDto } from './dto/update-round.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiNotFoundResponse, ApiBadRequestResponse } from '@nestjs/swagger';

@ApiTags('interviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('interviews')
export class InterviewsController {
  constructor(private interviewsService: InterviewsService) {}

  @Get()
  async getAllInterviews(@Request() req) {
    const userId = req.user.id;
    return this.interviewsService.findAll(userId);
  }

  @Get(':id')
  async getInterviewById(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.interviewsService.findOne(id, userId);
  }

  @Post()
  async createInterview(
    @Body() createInterviewDto: CreateInterviewDto,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.interviewsService.create(userId, createInterviewDto);
  }

  @Put(':id')
  async updateInterview(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateInterviewDto: UpdateInterviewDto,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.interviewsService.update(id, userId, updateInterviewDto);
  }

  @Delete(':id')
  async deleteInterview(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req,
  ) {
    const userId = req.user.id;
    await this.interviewsService.remove(id, userId);
    return { message: 'Interview deleted successfully' };
  }

  // Round endpoints
  @Get(':interviewId/rounds')
  async getInterviewRounds(
    @Param('interviewId', ParseUUIDPipe) interviewId: string,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.interviewsService.getRounds(interviewId, userId);
  }

  @Put(':interviewId/rounds/:roundId')
  async updateRound(
    @Param('interviewId', ParseUUIDPipe) interviewId: string,
    @Param('roundId', ParseUUIDPipe) roundId: string,
    @Body() updateRoundDto: UpdateRoundDto,
    @Request() req,
  ) {
    const userId = req.user.id;
    return this.interviewsService.updateRound(
      interviewId,
      roundId,
      userId,
      updateRoundDto,
    );
  }
}
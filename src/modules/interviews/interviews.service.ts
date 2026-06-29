import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InterviewsRepository } from './repositories/interviews.repository';
import { RoundsRepository } from './repositories/rounds.repository';
import { Interview } from './entities/interview.entity';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { Round } from './entities/round.entity';
import { CreateRoundDto } from './dto/create-round.dto';
import { UpdateRoundDto } from './dto/update-round.dto';
import { RoundStatus } from './entities/round.entity';
import { InterviewMode } from './entities/interview.entity';
import { JobMode } from './entities/interview.entity';
import { FindOneOptions } from 'typeorm';

@Injectable()
export class InterviewsService {
  constructor(
    private interviewsRepository: InterviewsRepository,
    private roundsRepository: RoundsRepository,
  ) {}

  // Interview CRUD operations
  async create(userId: string, createInterviewDto: CreateInterviewDto): Promise<Interview> {
    // Validate conditional fields
    createInterviewDto.validate();

    const interview = new Interview();
    interview.userId = userId;
    interview.companyName = createInterviewDto.companyName;
    interview.positionApplied = createInterviewDto.positionApplied;
    interview.interviewDate = createInterviewDto.interviewDate;
    interview.mode = createInterviewDto.mode;
    interview.meetingLink = createInterviewDto.meetingLink;
    interview.address = createInterviewDto.address;
    interview.consultantPhone = createInterviewDto.consultantPhone;
    interview.hrPhone = createInterviewDto.hrPhone;
    interview.numberOfRounds = createInterviewDto.numberOfRounds;
    interview.jobMode = createInterviewDto.jobMode;
    interview.workLocation = createInterviewDto.workLocation;
    interview.rounds = [];

    // Initialize rounds
    for (let i = 1; i <= createInterviewDto.numberOfRounds; i++) {
      const round = new Round();
      round.roundNumber = i;
      round.status = RoundStatus.SCHEDULED; // First round is scheduled by default
      interview.rounds.push(round);
    }

    return this.interviewsRepository.create(interview);
  }

  async findAll(userId: string): Promise<Interview[]> {
    return this.interviewsRepository.findAll(userId);
  }

  async findOne(id: string, userId: string): Promise<Interview> {
    const interview = await this.interviewsRepository.findOne(id, userId);
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    return interview;
  }

  async update(
    id: string,
    userId: string,
    updateInterviewDto: UpdateInterviewDto,
  ): Promise<Interview> {
    const interview = await this.interviewsRepository.findOne(id, userId);
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }

    // Validate conditional fields if they are being updated
    updateInterviewDto.validate();

    // Update interview fields
    if (updateInterviewDto.companyName !== undefined) {
      interview.companyName = updateInterviewDto.companyName;
    }
    if (updateInterviewDto.positionApplied !== undefined) {
      interview.positionApplied = updateInterviewDto.positionApplied;
    }
    if (updateInterviewDto.interviewDate !== undefined) {
      interview.interviewDate = updateInterviewDto.interviewDate;
    }
    if (updateInterviewDto.mode !== undefined) {
      interview.mode = updateInterviewDto.mode;
    }
    if (updateInterviewDto.meetingLink !== undefined) {
      interview.meetingLink = updateInterviewDto.meetingLink;
    }
    if (updateInterviewDto.address !== undefined) {
      interview.address = updateInterviewDto.address;
    }
    if (updateInterviewDto.consultantPhone !== undefined) {
      interview.consultantPhone = updateInterviewDto.consultantPhone;
    }
    if (updateInterviewDto.hrPhone !== undefined) {
      interview.hrPhone = updateInterviewDto.hrPhone;
    }
    if (updateInterviewDto.numberOfRounds !== undefined) {
      interview.numberOfRounds = updateInterviewDto.numberOfRounds;
    }
    if (updateInterviewDto.jobMode !== undefined) {
      interview.jobMode = updateInterviewDto.jobMode;
    }
    if (updateInterviewDto.workLocation !== undefined) {
      interview.workLocation = updateInterviewDto.workLocation;
    }

    return this.interviewsRepository.update(id, userId, interview);
  }

  async remove(id: string, userId: string): Promise<void> {
    const interview = await this.interviewsRepository.findOne(id, userId);
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    await this.interviewsRepository.remove(id, userId);
  }

  // Round operations
  async getRounds(interviewId: string, userId: string): Promise<Round[]> {
    const interview = await this.interviewsRepository.findOne(interviewId, userId);
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${interviewId} not found`);
    }
    return this.roundsRepository.findByInterviewId(interviewId);
  }

  async updateRound(
    interviewId: string,
    roundId: string,
    userId: string,
    updateRoundDto: UpdateRoundDto,
  ): Promise<Round> {
    // Verify interview belongs to user
    const interview = await this.interviewsRepository.findOne(interviewId, userId);
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${interviewId} not found`);
    }

    // Get the round
    const round = await this.roundsRepository.findOneWithRelation(roundId, 'interview');
    if (!round) {
      throw new NotFoundException(`Round with ID ${roundId} not found`);
    }

    // Verify round belongs to interview
    if (round.interview!.id !== interviewId) {
      throw new BadRequestException('Round does not belong to this interview');
    }

    // Apply state machine logic for round transitions if status is provided
    let updatedRound = round;
    if (updateRoundDto.status !== undefined) {
      updatedRound = await this.applyRoundTransition(
        round,
        updateRoundDto.status,
      );
    }

    // Update other fields if provided
    if (updateRoundDto.roundNumber !== undefined) {
      updatedRound.roundNumber = updateRoundDto.roundNumber;
    }

    return this.roundsRepository.update(roundId, updatedRound);
  }

  /**
   * Apply round status transition based on state machine rules
   */
  private async applyRoundTransition(
    round: Round,
    newStatus: RoundStatus,
  ): Promise<Round> {
    const currentStatus = round.status;

    // If status doesn't change, return as-is
    if (currentStatus === newStatus) {
      return round;
    }

    // Define valid transitions based on state machine rules
    const validTransitions: Record<RoundStatus, RoundStatus[]> = {
      [RoundStatus.SCHEDULED]: [
        RoundStatus.COMPLETED, // Can move from scheduled to completed
      ],
      [RoundStatus.COMPLETED]: [
        RoundStatus.SELECTED,   // Can move from completed to selected/rejected
        RoundStatus.REJECTED,
      ],
      [RoundStatus.SELECTED]: [], // Terminal state (unless not final round)
      [RoundStatus.REJECTED]: [], // Terminal state
    };

    // Check if transition is valid
    if (
      !validTransitions[currentStatus] ||
      !validTransitions[currentStatus].includes(newStatus)
    ) {
      throw new Error(
        `Invalid transition from ${currentStatus} to ${newStatus}`,
      );
    }

    // Update the round
    round.status = newStatus;
    if (newStatus === RoundStatus.COMPLETED) {
      round.completedAt = new Date();
    }

    // If this is not the final round and we're moving to SELECTED,
    // schedule the next round
    if (
      newStatus === RoundStatus.SELECTED &&
      round.roundNumber < (await this.getTotalRounds(round.interview.id))
    ) {
      const nextRound = await this.roundsRepository.findByNumberAndInterviewId(
        round.roundNumber + 1,
        round.interview.id,
      );
      if (nextRound && nextRound.status === RoundStatus.SCHEDULED) {
        // Already scheduled, no action needed
      } else if (nextRound) {
        // Schedule the next round
        nextRound.status = RoundStatus.SCHEDULED;
        await this.roundsRepository.update(nextRound.id, nextRound);
      }
    }

    // Save and return updated round
    return this.roundsRepository.update(round.id, round);
  }

  /**
   * Get total rounds for an interview
   */
  private async getTotalRounds(interviewId: string): Promise<number> {
    const rounds = await this.roundsRepository.findByInterviewId(interviewId);
    return rounds.length;
  }

  // Helper method to get a round by number and interview ID
  async getRoundByNumber(
    interviewId: string,
    roundNumber: number,
  ): Promise<Round | null> {
    const rounds = await this.roundsRepository.findByInterviewId(interviewId);
    return rounds.find(r => r.roundNumber === roundNumber) || null;
  }
}
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Inject,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";

export type InvestigationTaskStatus = "OPEN" | "COMPLETE";

export interface InvestigationTask {
  id: string;
  title: string;
  assignedStaffId: string;
  status: InvestigationTaskStatus;
  createdAt: string;
}

export interface InvestigationEvent {
  id: string;
  actorStaffId: string;
  note: string;
  occurredAt: string;
}

export interface InvestigationRecord {
  id: string;
  title: string;
  caseReference: string;
  leadStaffId: string;
  objective: string;
  status: "OPEN" | "CLOSED";
  createdAt: string;
  updatedAt: string;
  tasks: InvestigationTask[];
  events: InvestigationEvent[];
}

function requiredText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string") {
    throw new BadRequestException(`${field} must be a string`);
  }
  const clean = value.trim();
  if (!clean || clean.length > maxLength) {
    throw new BadRequestException(`${field} must contain 1-${maxLength} characters`);
  }
  return clean;
}

/**
 * Development adapter only: records are held in process memory and are lost
 * on restart. This service is deliberately not represented as durable storage.
 * Replace it with an authenticated, organization-scoped PostgreSQL repository
 * before any operational data is accepted.
 */
@Injectable()
export class InvestigationsService {
  private readonly records = new Map<string, InvestigationRecord>();

  list(): InvestigationRecord[] {
    return [...this.records.values()].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }

  get(id: string): InvestigationRecord {
    const record = this.records.get(id);
    if (!record) throw new NotFoundException("Investigation not found");
    return record;
  }

  create(input: unknown): InvestigationRecord {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A JSON object is required");
    }
    const body = input as Record<string, unknown>;
    const now = new Date().toISOString();
    const record: InvestigationRecord = {
      id: `INV-${randomUUID()}`,
      title: requiredText(body.title, "title", 100),
      caseReference: requiredText(body.caseReference, "caseReference", 80),
      leadStaffId: requiredText(body.leadStaffId, "leadStaffId", 80),
      objective: requiredText(body.objective, "objective", 1000),
      status: "OPEN",
      createdAt: now,
      updatedAt: now,
      tasks: [],
      events: [],
    };
    this.records.set(record.id, record);
    return record;
  }

  addTask(id: string, input: unknown): InvestigationRecord {
    const record = this.get(id);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A JSON object is required");
    }
    const body = input as Record<string, unknown>;
    record.tasks.push({
      id: randomUUID(),
      title: requiredText(body.title, "title", 200),
      assignedStaffId: requiredText(body.assignedStaffId, "assignedStaffId", 80),
      status: "OPEN",
      createdAt: new Date().toISOString(),
    });
    record.updatedAt = new Date().toISOString();
    return record;
  }

  updateTask(
    id: string,
    taskId: string,
    input: unknown,
  ): InvestigationRecord {
    const record = this.get(id);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A JSON object is required");
    }
    const body = input as Record<string, unknown>;
    if (body.status !== "OPEN" && body.status !== "COMPLETE") {
      throw new BadRequestException("status must be OPEN or COMPLETE");
    }
    const task = record.tasks.find((item) => item.id === taskId);
    if (!task) throw new NotFoundException("Investigation task not found");
    task.status = body.status;
    record.updatedAt = new Date().toISOString();
    return record;
  }

  addEvent(id: string, input: unknown): InvestigationRecord {
    const record = this.get(id);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A JSON object is required");
    }
    const body = input as Record<string, unknown>;
    record.events.push({
      id: randomUUID(),
      actorStaffId: requiredText(body.actorStaffId, "actorStaffId", 80),
      note: requiredText(body.note, "note", 2000),
      occurredAt: new Date().toISOString(),
    });
    record.updatedAt = new Date().toISOString();
    return record;
  }
}

@Controller("api/investigations")
export class InvestigationsController {
  constructor(
    @Inject(InvestigationsService)
    private readonly investigations: InvestigationsService,
  ) {}

  @Get()
  list() {
    return {
      dataMode: "synthetic-development-only",
      persistence: "process-memory",
      items: this.investigations.list(),
    };
  }

  @Post()
  create(@Body() body: unknown) {
    return {
      dataMode: "synthetic-development-only",
      persistence: "process-memory",
      item: this.investigations.create(body),
    };
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.investigations.get(id);
  }

  @Post(":id/tasks")
  addTask(@Param("id") id: string, @Body() body: unknown) {
    return this.investigations.addTask(id, body);
  }

  @Patch(":id/tasks/:taskId")
  updateTask(
    @Param("id") id: string,
    @Param("taskId") taskId: string,
    @Body() body: unknown,
  ) {
    return this.investigations.updateTask(id, taskId, body);
  }

  @Post(":id/events")
  addEvent(@Param("id") id: string, @Body() body: unknown) {
    return this.investigations.addEvent(id, body);
  }
}

@Module({
  controllers: [InvestigationsController],
  providers: [InvestigationsService],
  exports: [InvestigationsService],
})
export class InvestigationsModule {}

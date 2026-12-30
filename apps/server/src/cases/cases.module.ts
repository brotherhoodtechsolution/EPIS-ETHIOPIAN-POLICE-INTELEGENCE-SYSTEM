import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Inject,
  Module,
  Post,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";

export interface CaseRecord {
  id: string;
  title: string;
  category: string;
  summary: string;
  status: "DRAFT" | "AWAITING REVIEW" | "IN PROGRESS";
  createdAt: string;
  updatedAt: string;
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
 * Synthetic development adapter only. Case records are held in process memory
 * and disappear when the server restarts. Replace with an authenticated,
 * organization-scoped repository and auditable workflow before operational use.
 */
@Injectable()
export class CasesService {
  private readonly records = new Map<string, CaseRecord>();

  constructor() {
    const now = new Date().toISOString();
    const samples: CaseRecord[] = [
      {
        id: "EPIS-DEMO-014",
        title: "Missing property report",
        category: "GENERAL REPORT",
        summary: "Synthetic demonstration intake record.",
        status: "AWAITING REVIEW",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "EPIS-DEMO-018",
        title: "Evidence receipt review",
        category: "EVIDENCE WORKFLOW",
        summary: "Synthetic demonstration evidence workflow record.",
        status: "IN PROGRESS",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "EPIS-DEMO-021",
        title: "Scene documentation",
        category: "SCENE DOCUMENTATION",
        summary: "Synthetic demonstration scene record.",
        status: "DRAFT",
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const sample of samples) this.records.set(sample.id, sample);
  }

  list(): CaseRecord[] {
    return [...this.records.values()].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }

  create(input: unknown): CaseRecord {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A JSON object is required");
    }
    const body = input as Record<string, unknown>;
    const now = new Date().toISOString();
    const record: CaseRecord = {
      id: `EPIS-${randomUUID().slice(0, 8).toUpperCase()}`,
      title: requiredText(body.title, "title", 100),
      category: requiredText(body.category, "category", 60),
      summary: requiredText(body.summary, "summary", 1000),
      status: "DRAFT",
      createdAt: now,
      updatedAt: now,
    };
    this.records.set(record.id, record);
    return record;
  }
}

@Controller("api/cases")
export class CasesController {
  constructor(@Inject(CasesService) private readonly cases: CasesService) {}

  @Get()
  list() {
    return {
      dataMode: "synthetic-development-only",
      persistence: "process-memory",
      items: this.cases.list(),
    };
  }

  @Post()
  create(@Body() body: unknown) {
    return {
      dataMode: "synthetic-development-only",
      persistence: "process-memory",
      item: this.cases.create(body),
    };
  }
}

@Module({
  controllers: [CasesController],
  providers: [CasesService],
  exports: [CasesService],
})
export class CasesModule {}

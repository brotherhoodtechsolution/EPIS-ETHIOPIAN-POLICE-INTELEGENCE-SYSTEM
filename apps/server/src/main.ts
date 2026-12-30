import "reflect-metadata";
import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { InvestigationsModule } from "./investigations/investigations.module";
import { CasesModule } from "./cases/cases.module";

@Controller("api")
class SystemController {
  @Get("health")
  health() {
    return {
      status: "ok",
      service: "epis-api",
      environment: process.env.NODE_ENV ?? "development",
      dataMode: "synthetic-development-only",
    };
  }

  @Get("metadata")
  metadata() {
    return {
      name: "Ethiopian Police Intelligence System",
      acronym: "EPIS",
      version: "0.1.0",
      readiness: "foundation",
    };
  }
}

@Module({ controllers: [SystemController], imports: [InvestigationsModule, CasesModule] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });
  app.enableCors({
    origin: ["null", "http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  });
  app.setGlobalPrefix("v1");
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, "127.0.0.1");
}
void bootstrap();

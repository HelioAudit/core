import "dotenv/config";
import { RequestMethod, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableCors();

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        })
    );

    app.setGlobalPrefix("api/v1", {
        exclude: [
            { path: "health", method: RequestMethod.GET },
            { path: "api/repository/scan", method: RequestMethod.POST },
            { path: "api/repository/scan/stream", method: RequestMethod.POST },
        ],
    });

    const port = Number(process.env.PORT ?? 3001);
    await app.listen(port);
    console.log(`HelioAudit API listening on http://localhost:${port}`);
    console.log("Health: GET /health");
    console.log("Quick scan: POST /api/repository/scan (unchanged, no v1 prefix)");
    console.log("Auth: /api/v1/auth/*, /api/v1/users, /api/v1/organizations/*, /api/v1/invites/*");
}

bootstrap();

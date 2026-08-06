// Entry point of the NestJS app.
// Sets up global middleware, validation, CORS, and Swagger docs before starting the server.

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Increase body size limit to 10 MB so base64-encoded images can be sent
  app.use(require('express').json({ limit: '10mb' }));
  app.use(require('express').urlencoded({ limit: '10mb', extended: true }));

  // ValidationPipe automatically validates every incoming request body against its DTO.
  // whitelist: strips any extra fields not declared in the DTO
  // forbidNonWhitelisted: throws an error if extra fields are sent
  // transform: converts types (e.g. string "5" → number 5)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS - allows requests from frontend (localhost, Vercel deployments, or FRONTEND_URL)
  app.enableCors({
    origin: process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL, /\.vercel\.app$/, 'http://localhost:3000']
      : true,
    credentials: true, // Allows cookies and auth headers to be sent cross-origin
  });

  // Swagger — auto-generates interactive API docs from decorators like @ApiProperty
  const config = new DocumentBuilder()
    .setTitle('DEALPORT Admin API')
    .setDescription('NestJS REST API for the DEALPORT Admin Dashboard')
    .setVersion('1.0')
    .addBearerAuth() // Adds the "Authorize" button in Swagger UI for JWT
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Docs are available at /api

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 DEALPORT API running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api`);
}

bootstrap();

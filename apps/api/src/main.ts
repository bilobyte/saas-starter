import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './main.module';
import { NextFunction, Request } from 'express';
import { AllExceptionFilter } from './common/filters/all-exception.filter';

const PORT = process.env.PORT ?? 4000;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Enable raw body for webhook signature verification    
  });
  app.getHttpAdapter().getInstance().set("query parser", "extended");

  app.useGlobalFilters(new AllExceptionFilter());

  // Enable global validation pipe
  // todo: we are moving to zod. this may be removed soon
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  app.use("/", (req: Request, _, next: NextFunction) => {
    console.log(req.method, req.url);
    next();
  })

  await app.listen(PORT, () => {
    console.log("Server is running on port", PORT);
  });
}
bootstrap();

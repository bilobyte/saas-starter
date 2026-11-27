import { NestFactory } from '@nestjs/core';
import { AppModule } from './main.module';
import { NextFunction, Request } from 'express';
import { AllExceptionFilter } from './common/filters/all-exception.filter';
import { ZodValidationPipe } from './common/pipes/zod-validation.pipe';

const PORT = process.env.PORT ?? 4000;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Enable raw body for webhook signature verification
  });
  app.getHttpAdapter().getInstance().set("query parser", "extended");


  app.useGlobalFilters(new AllExceptionFilter());

  // For zod schema validation
  app.useGlobalPipes(new ZodValidationPipe());

  app.use("/", (req: Request, _, next: NextFunction) => {
    console.log(req.method, req.url);
    next();
  })

  await app.listen(PORT, () => {
    console.log("Server is running on port", PORT);
  });
}
bootstrap();

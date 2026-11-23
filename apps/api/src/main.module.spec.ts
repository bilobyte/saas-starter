import type { Server } from 'node:http';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DatabaseService, SupabaseService } from '@repo/modules';
import request from 'supertest';
import { AllExceptionFilter } from './common/filters/all-exception.filter';
import { AppModule } from './main.module';

describe('AppModule', () => {
  let app: INestApplication<Server>;
  let server: Server;
  const signInWithPassword = jest.fn();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({})
      .overrideProvider(SupabaseService)
      .useValue({ client: { auth: { signInWithPassword } } })
      .compile();

    app = moduleRef.createNestApplication<INestApplication<Server>>({
      logger: false,
    });
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => {
    await app?.close();
  });

  beforeEach(() => {
    signInWithPassword.mockReset();
  });

  it('wires shared providers and request context for public login', async () => {
    const session = {
      user: { id: 'user-1', email: 'test@example.com' },
      session: { access_token: 'access-token', refresh_token: 'refresh-token' },
    };
    signInWithPassword.mockResolvedValue({ data: session, error: null });
    const credentials = { email: 'test@example.com', password: 'password123' };

    const response = await request(server)
      .post('/auth/login')
      .send(credentials)
      .expect(201);

    expect(signInWithPassword).toHaveBeenCalledWith(credentials);
    expect(response.body).toEqual(session);
  });

  it('rejects unauthenticated access to the admin channel', async () => {
    const response = await request(server)
      .get('/admin/profiles/me')
      .expect(401);

    expect(response.body).toEqual(
      expect.objectContaining({ code: 'UNAUTHENTICATED' }),
    );
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it('preserves signup validation and error responses', async () => {
    const response = await request(server)
      .post('/auth/signup')
      .send({})
      .expect(400);

    expect(response.body).toEqual(
      expect.objectContaining({ code: 'VALIDATION_ERROR' }),
    );
    expect(signInWithPassword).not.toHaveBeenCalled();
  });
});

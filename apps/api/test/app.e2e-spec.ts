import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Communities API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/communities', () => {
    it('should return all communities', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/communities')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should search communities by name', async () => {
      const created = await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Kakuma Developers',
          description: 'A developer community',
          type: 'other',
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get('/api/communities?search=Kakuma')
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: created.body.id,
            name: 'Kakuma Developers',
          }),
        ]),
      );
    });
  });

  describe('GET /api/communities/:id', () => {
    it('should return a community by ID', async () => {
      const created = await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Nairobi Students',
          description: 'A student community',
          type: 'school',
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/api/communities/${created.body.id}`)
        .expect(200);

      expect(response.body.id).toBe(created.body.id);
      expect(response.body.name).toBe('Nairobi Students');
    });

    it('should return 404 for an unknown community ID', async () => {
      await request(app.getHttpServer())
        .get('/api/communities/unknown-id')
        .expect(404);
    });
  });

  describe('POST /api/communities', () => {
    it('should create a new community', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Kakuma Youth',
          description: 'A youth community in Kakuma',
          type: 'other',
        })
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Kakuma Youth',
          description: 'A youth community in Kakuma',
          type: 'other',
          createdAt: expect.any(String),
        }),
      );
    });
  });
});

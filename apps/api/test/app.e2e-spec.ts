
import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from './../src/app.module';
import { User } from '../src/core/users/schemas/user.schema';
import { Community as CommunityModel } from '../src/core/communities/schemas/community.schema';
import { Membership } from '../src/core/memberships/schemas/membership.schema';

describe('Core Data Layer API (e2e)', () => {
  jest.setTimeout(30000);

  let app: INestApplication<App>;

  let userModel: Model<User>;
  let communityModel: Model<CommunityModel>;
  let membershipModel: Model<Membership>;

  let creatorId: string;
  let memberId: string;
  let communityId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    userModel = app.get<Model<User>>(getModelToken(User.name));
    communityModel = app.get<Model<CommunityModel>>(
      getModelToken(CommunityModel.name),
    );
    membershipModel = app.get<Model<Membership>>(
      getModelToken(Membership.name),
    );

    // Ensure indexes exist before running tests.
    await Promise.all([
      userModel.init(),
      communityModel.init(),
      membershipModel.init(),
    ]);

    // Clean only the isolated test database.
    await Promise.all([
      membershipModel.deleteMany({}),
      communityModel.deleteMany({}),
      userModel.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    // Remove test records, not development database records.
    await Promise.all([
      membershipModel.deleteMany({}),
      communityModel.deleteMany({}),
      userModel.deleteMany({}),
    ]);

    await app.close();
  });

  describe('POST /api/users', () => {
    it('should create a user with an embedded profile and skills', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'E2E Community Creator',
          email: 'e2e.creator@example.com',
          profile: {
            bio: 'Testing the community platform',
            location: 'Kakuma, Kenya',
            skills: ['JavaScript', 'TypeScript', 'NestJS'],
          },
        })
        .expect(201);

      creatorId = response.body.id;

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'E2E Community Creator',
          email: 'e2e.creator@example.com',
          profile: expect.objectContaining({
            skills: ['JavaScript', 'TypeScript', 'NestJS'],
          }),
          createdAt: expect.any(String),
        }),
      );
    });

    it('should reject duplicate user emails with 409', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Duplicate User',
          email: 'e2e.creator@example.com',
        })
        .expect(409);
    });

    it('should create a second user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'E2E Community Member',
          email: 'e2e.member@example.com',
          profile: {
            skills: ['Python', 'JavaScript'],
          },
        })
        .expect(201);

      memberId = response.body.id;
    });

    it('should reject an invalid user ID with 400', async () => {
      await request(app.getHttpServer())
        .get('/api/users/not-a-valid-id')
        .expect(400);
    });

    it('should retrieve a user by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/users/${creatorId}`)
        .expect(200);

      expect(response.body.id).toBe(creatorId);
    });
  });

  describe('POST /api/communities', () => {
    it('should create a community with an automatic slug', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Week Two E2E Community',
          description: 'A community for orbital robotics builders',
          type: 'other',
          userId: creatorId,
        })
        .expect(201);

      communityId = response.body.id;

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Week Two E2E Community',
          slug: 'week-two-e2e-community',
          type: 'other',
        }),
      );
    });

    it('should automatically make the creator an admin', async () => {
      const membership = await membershipModel.findOne({
        user: creatorId,
        community: communityId,
      });

      expect(membership).not.toBeNull();
      expect(membership?.role).toBe('admin');
    });

    it('should reject an invalid userId with 400', async () => {
      await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Invalid User Community',
          description: 'Testing invalid user IDs',
          type: 'other',
          userId: 'not-a-valid-id',
        })
        .expect(400);
    });

    it('should reject a client-supplied role', async () => {
      await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: 'Unexpected Role Community',
          description: 'Testing DTO whitelist',
          type: 'other',
          userId: creatorId,
          role: 'admin',
        })
        .expect(400);
    });
  });

  describe('GET /api/communities', () => {
    it('should return all communities', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/communities')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: communityId,
            slug: 'week-two-e2e-community',
          }),
        ]),
      );
    });

    it('should search community descriptions using the text index', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/communities?search=orbital')
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: communityId,
          }),
        ]),
      );
    });
  });

  describe('GET /api/communities/:id', () => {
    it('should retrieve a community by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/communities/${communityId}`)
        .expect(200);

      expect(response.body.id).toBe(communityId);
      expect(response.body.slug).toBe('week-two-e2e-community');
    });

    it('should reject an invalid community ID with 400', async () => {
      await request(app.getHttpServer())
        .get('/api/communities/not-a-valid-id')
        .expect(400);
    });

    it('should return 404 for a valid but unknown community ID', async () => {
      await request(app.getHttpServer())
        .get('/api/communities/507f1f77bcf86cd799439011')
        .expect(404);
    });
  });

  describe('POST /api/communities/:id/members', () => {
    it('should allow another user to join as a member', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({
          userId: memberId,
        })
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          userId: memberId,
          communityId,
          role: 'member',
        }),
      );
    });

    it('should reject duplicate memberships with 409', async () => {
      await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({
          userId: memberId,
        })
        .expect(409);
    });

    it('should reject an invalid community ID with 400', async () => {
      await request(app.getHttpServer())
        .post('/api/communities/not-a-valid-id/members')
        .send({
          userId: memberId,
        })
        .expect(400);
    });

    it('should reject an invalid userId with 400', async () => {
      await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({
          userId: 'not-a-valid-id',
        })
        .expect(400);
    });
  });
});

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { HydratedDocument, Model, Types } from 'mongoose';

import { CommunitiesService } from './communities.service';
import { Community as CommunityModel } from './schemas/community.schema';
import { User } from '../users/schemas/user.schema';
import { Membership } from '../memberships/schemas/membership.schema';

type CommunityModelMock = jest.Mock & {
  find: jest.Mock;
  findById: jest.Mock;
};

describe('CommunitiesService', () => {
  let service: CommunitiesService;
  let communityModel: CommunityModelMock;
  let userModel: { findById: jest.Mock };
  let membershipModel: jest.Mock;

  const userId = new Types.ObjectId();
  const communityId = new Types.ObjectId();

  function makeCommunityDocument(
    overrides: Record<string, unknown> = {},
  ): HydratedDocument<CommunityModel> {
    return {
      _id: new Types.ObjectId(),
      name: 'Kakuma Developers',
      slug: 'kakuma-developers',
      description: 'A developer community',
      type: 'other',
      createdAt: new Date(),
      ...overrides,
    } as unknown as HydratedDocument<CommunityModel>;
  }

  beforeEach(() => {
    communityModel = Object.assign(jest.fn(), {
      find: jest.fn(),
      findById: jest.fn(),
    });

    userModel = {
      findById: jest.fn(),
    };

    membershipModel = jest.fn();

    service = new CommunitiesService(
      communityModel as unknown as Model<CommunityModel>,
      userModel as unknown as Model<User>,
      membershipModel as unknown as Model<Membership>,
    );
  });

  describe('findAll', () => {
    it('should return all communities', async () => {
      const document = makeCommunityDocument();

      const query = {
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([document]),
      };

      communityModel.find.mockReturnValue(query);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Kakuma Developers');
    });

    it('should search communities by name and description', async () => {
      const document = makeCommunityDocument();

      const query = {
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([document]),
      };

      communityModel.find.mockReturnValue(query);

      const result = await service.findAll('kakuma');

      expect(communityModel.find).toHaveBeenCalledWith({
        $text: { $search: 'kakuma' },
      });

      expect(result[0].name).toBe('Kakuma Developers');
    });

    it('should return an empty array when no match exists', async () => {
      const query = {
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      };

      communityModel.find.mockReturnValue(query);

      expect(await service.findAll('unknown')).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a community by ID', async () => {
      const document = makeCommunityDocument({
        _id: communityId,
      });

      communityModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(document),
      });

      const result = await service.findOne(communityId.toString());

      expect(result.id).toBe(communityId.toString());
      expect(result.name).toBe('Kakuma Developers');
    });

    it('should reject an invalid ObjectId', async () => {
      await expect(
        service.findOne('invalid-id'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should throw NotFoundException when community does not exist', async () => {
      communityModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.findOne(communityId.toString()),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a community and assign its creator as admin', async () => {
      const document = makeCommunityDocument({
        _id: communityId,
      });

      userModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: userId }),
      });

      communityModel.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(document),
      }));

      membershipModel.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue({}),
      }));

      const result = await service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
        userId: userId.toString(),
      });

      expect(result.slug).toBe('kakuma-developers');

      expect(membershipModel).toHaveBeenCalledWith({
        user: userId,
        community: communityId,
        role: 'admin',
      });
    });

    it('should reject when the creator does not exist', async () => {
      userModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.create({
          name: 'Kakuma Developers',
          description: 'A developer community',
          type: 'other',
          userId: userId.toString(),
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('should return 409 for a duplicate community slug', async () => {
      userModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: userId }),
      });

      communityModel.mockImplementation(() => ({
        save: jest.fn().mockRejectedValue({ code: 11000 }),
      }));

      await expect(
        service.create({
          name: 'Kakuma Developers',
          description: 'A developer community',
          type: 'other',
          userId: userId.toString(),
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('join', () => {
    it('should create a member membership', async () => {
      const document = makeCommunityDocument({
        _id: communityId,
      });

      const joinedAt = new Date();

      communityModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(document),
      });

      userModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: userId }),
      });

      membershipModel.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue({
          _id: new Types.ObjectId(),
          user: userId,
          community: communityId,
          role: 'member',
          joinedAt,
        }),
      }));

      const result = await service.join(
        communityId.toString(),
        { userId: userId.toString() },
      );

      expect(result.role).toBe('member');
      expect(result.userId).toBe(userId.toString());
    });

    it('should return 409 for duplicate membership', async () => {
      const document = makeCommunityDocument({
        _id: communityId,
      });

      communityModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(document),
      });

      userModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: userId }),
      });

      membershipModel.mockImplementation(() => ({
        save: jest.fn().mockRejectedValue({ code: 11000 }),
      }));

      await expect(
        service.join(communityId.toString(), {
          userId: userId.toString(),
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });
});
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  HydratedDocument,
  isValidObjectId,
  Model,
} from 'mongoose';

import { Community as CommunityModel } from './schemas/community.schema';
import { Community } from './types/community.interface';

import { User } from '../users/schemas/user.schema';

import { Membership } from '../memberships/schemas/membership.schema';

import { CreateCommunityDto } from './dto/create-community.dto';
import { JoinCommunityDto } from './dto/join-community.dto';

type CommunityDocument = HydratedDocument<CommunityModel>;

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(CommunityModel.name)
    private readonly communityModel: Model<CommunityModel>,

    @InjectModel(User.name)
    private readonly userModel: Model<User>,

    @InjectModel(Membership.name)
    private readonly membershipModel: Model<Membership>,
  ) {}

  async findAll(search?: string): Promise<Community[]> {
    const filter = search?.trim()
      ? { $text: { $search: search.trim() } }
      : {};

    const communities = await this.communityModel
      .find(filter)
      .sort({ createdAt: -1 })
      .exec();

    return communities.map((community) =>
      this.toCommunity(community),
    );
  }

  async findOne(id: string): Promise<Community> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid community ID');
    }

    const community = await this.communityModel
      .findById(id)
      .exec();

    if (!community) {
      throw new NotFoundException(
        `Community with ID ${id} not found`,
      );
    }

    return this.toCommunity(community);
  }

  async create(data: CreateCommunityDto): Promise<Community> {
    const user = await this.userModel
      .findById(data.userId)
      .exec();

    if (!user) {
      throw new NotFoundException(
        `User with ID ${data.userId} not found`,
      );
    }

    const slug = this.createSlug(data.name);

    if (!slug) {
      throw new BadRequestException(
        'Community name must contain letters or numbers',
      );
    }

  const communityData = {
  name: data.name,
  description: data.description,
  type: data.type,
};

    let savedCommunity: CommunityDocument;

    try {
      const createdCommunity = new this.communityModel({
        ...communityData,
        slug,
      });

      savedCommunity = await createdCommunity.save();
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'A community with this slug already exists',
        );
      }

      throw error;
    }

    // The community creator automatically becomes an admin.
    try {
      const adminMembership = new this.membershipModel({
        user: user._id,
        community: savedCommunity._id,
        role: 'admin',
      });

      await adminMembership.save();
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'Membership already exists',
        );
      }

      throw error;
    }

    return this.toCommunity(savedCommunity);
  }

  async join(id: string, data: JoinCommunityDto) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid community ID');
    }

    const community = await this.communityModel
      .findById(id)
      .exec();

    if (!community) {
      throw new NotFoundException(
        `Community with ID ${id} not found`,
      );
    }

    const user = await this.userModel
      .findById(data.userId)
      .exec();

    if (!user) {
      throw new NotFoundException(
        `User with ID ${data.userId} not found`,
      );
    }

    try {
      const membership = new this.membershipModel({
        user: user._id,
        community: community._id,
        role: 'member',
      });

      const savedMembership = await membership.save();

      return {
        id: savedMembership._id.toString(),
        userId: savedMembership.user.toString(),
        communityId: savedMembership.community.toString(),
        role: savedMembership.role,
        joinedAt: savedMembership.joinedAt,
      };
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'This user is already a member of this community',
        );
      }

      throw error;
    }
  }

  private createSlug(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    );
  }

  private toCommunity(
    document: CommunityDocument,
  ): Community {
    return {
      id: document._id.toString(),
      name: document.name,
      slug: document.slug,
      description: document.description,
      type: document.type,
      createdAt: document.createdAt,
    };
  }
}
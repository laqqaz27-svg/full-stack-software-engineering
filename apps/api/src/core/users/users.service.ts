import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async create(data: CreateUserDto) {
    try {
      const user = new this.userModel(data);
      const savedUser = await user.save();

      return {
        id: savedUser._id.toString(),
        name: savedUser.name,
        email: savedUser.email,
        profile: savedUser.profile,
        createdAt: savedUser.createdAt,
      };
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'A user with this email already exists',
        );
      }

      throw error;
    }
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      profile: user.profile,
      createdAt: user.createdAt,
    };
  }
}
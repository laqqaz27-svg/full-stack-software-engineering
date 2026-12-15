import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';

import {
  Community,
  CommunitySchema,
} from './schemas/community.schema';

import {
  Membership,
  MembershipSchema,
} from '../memberships/schemas/membership.schema';

import {
  User,
  UserSchema,
} from '../users/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Community.name,
        schema: CommunitySchema,
      },
      {
        name: Membership.name,
        schema: MembershipSchema,
      },
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
  ],
  controllers: [CommunitiesController],
  providers: [CommunitiesService],
})
export class CommunitiesModule {}
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

import { User } from '../../users/schemas/user.schema';
import { Community } from '../../communities/schemas/community.schema';

export type MembershipRole = 'admin' | 'member';

@Schema()
export class Membership {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  user!: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Community.name,
    required: true,
  })
  community!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['admin', 'member'],
    default: 'member',
    required: true,
  })
  role!: MembershipRole;

  @Prop({
    type: Date,
    default: Date.now,
  })
  joinedAt!: Date;
}

export const MembershipSchema =
  SchemaFactory.createForClass(Membership);

// A user can join a particular community only once.
MembershipSchema.index(
  { user: 1, community: 1 },
  {
    unique: true,
    name: 'unique_user_community_membership',
  },
);
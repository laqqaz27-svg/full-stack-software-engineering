import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class UserProfile {
  @Prop({ trim: true, maxlength: 500, default: '' })
  bio?: string;

  @Prop({ trim: true, maxlength: 100, default: '' })
  location?: string;

  @Prop({ type: [String], default: [] })
  skills!: string[];
}

export const UserProfileSchema =
  SchemaFactory.createForClass(UserProfile);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email!: string;

  @Prop({
    type: UserProfileSchema,
    default: () => ({}),
  })
  profile!: UserProfile;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ email: 1 }, { unique: true });
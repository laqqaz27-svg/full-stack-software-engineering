import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { CommunityType } from '../types/community.interface';

@Schema({
  timestamps: { createdAt: true, updatedAt: false },
})
export class Community {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
  })
  slug!: string;

  @Prop({ required: true, trim: true })
  description!: string;

  @Prop({
    required: true,
    type: String,
    enum: ['estate', 'school', 'co-operative', 'other'],
  })
  type!: CommunityType;

  declare createdAt: Date;
}

export const CommunitySchema = SchemaFactory.createForClass(Community);

// Search communities by name and description.
CommunitySchema.index({
  name: 'text',
  description: 'text',
});
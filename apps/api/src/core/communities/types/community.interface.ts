export type CommunityType =
  | 'estate'
  | 'school'
  | 'co-operative'
  | 'other';

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: CommunityType;
  createdAt: Date;
}
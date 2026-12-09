import { NotFoundException } from '@nestjs/common';
import { CommunitiesService } from './communities.service';

describe('CommunitiesService', () => {
  let service: CommunitiesService;

  beforeEach(() => {
    service = new CommunitiesService();
  });

  describe('findAll', () => {
    it('should return all communities', () => {
      service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
      });

      expect(service.findAll()).toHaveLength(1);
    });

    it('should search communities by name', () => {
      service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
      });

      service.create({
        name: 'Nairobi Students',
        description: 'A student community',
        type: 'school',
      });

      expect(service.findAll('kakuma')).toHaveLength(1);
      expect(service.findAll('kakuma')[0].name).toBe(
        'Kakuma Developers',
      );
    });

    it('should return an empty array when no match exists', () => {
      expect(service.findAll('unknown')).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a community by ID', () => {
      const created = service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
      });

      expect(service.findOne(created.id)).toEqual(created);
    });

    it('should throw NotFoundException when community does not exist', () => {
      expect(() => service.findOne('invalid-id')).toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create and return a community', () => {
      const community = service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
      });

      expect(community.id).toBeDefined();
      expect(community.name).toBe('Kakuma Developers');
      expect(community.createdAt).toBeInstanceOf(Date);
    });

    it('should store the created community', () => {
      service.create({
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other',
      });

      expect(service.findAll()).toHaveLength(1);
    });
  });
});

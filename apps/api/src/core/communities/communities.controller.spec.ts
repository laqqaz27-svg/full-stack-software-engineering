import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';

describe('CommunitiesController', () => {
  let controller: CommunitiesController;

  const mockCommunitiesService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    controller = new CommunitiesController(
      mockCommunitiesService as unknown as CommunitiesService,
    );
  });

  describe('GET /communities', () => {
    it('should return all communities', () => {
      mockCommunitiesService.findAll.mockReturnValue([]);

      expect(controller.findAll()).toEqual([]);
      expect(mockCommunitiesService.findAll).toHaveBeenCalledWith(
        undefined,
      );
    });

    it('should search communities using the search query', () => {
      mockCommunitiesService.findAll.mockReturnValue([
        { id: '1', name: 'Kakuma Developers' },
      ]);

      const result = controller.findAll('Kakuma');

      expect(result).toHaveLength(1);
      expect(mockCommunitiesService.findAll).toHaveBeenCalledWith(
        'Kakuma',
      );
    });
  });

  describe('GET /communities/:id', () => {
    it('should return a community by ID', () => {
      const community = {
        id: '123',
        name: 'Kakuma Developers',
      };

      mockCommunitiesService.findOne.mockReturnValue(community);

      expect(controller.findOne('123')).toEqual(community);
      expect(mockCommunitiesService.findOne).toHaveBeenCalledWith(
        '123',
      );
    });
  });

  describe('POST /communities', () => {
    it('should create a new community', () => {
      const body = {
        name: 'Kakuma Developers',
        description: 'A developer community',
        type: 'other' as const,
      };

      mockCommunitiesService.create.mockReturnValue({
        id: '123',
        ...body,
        createdAt: new Date(),
      });

      expect(controller.create(body).name).toBe(
        'Kakuma Developers',
      );

      expect(mockCommunitiesService.create).toHaveBeenCalledWith(
        body,
      );
    });
  });
});

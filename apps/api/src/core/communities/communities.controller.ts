import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { JoinCommunityDto } from './dto/join-community.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@Controller('communities')
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.communitiesService.findAll(search);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateCommunityDto) {
    return this.communitiesService.create(body);
  }

  @Post(':id/members')
  join(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: JoinCommunityDto,
  ) {
    return this.communitiesService.join(id, body);
  }
}
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { RequestWithUser } from '../auth/guards/jwt-auth.guard';
import { ChildrenService } from './children.service';
import { CreateChildDto } from './dto/create-child.dto';

@UseGuards(JwtAuthGuard)
@Controller('children')
export class ChildrenController {
  constructor(private readonly childrenService: ChildrenService) {}

  @Post()
  async createChild(
    @Req() request: RequestWithUser,
    @Body() dto: CreateChildDto,
  ) {
    return this.childrenService.createChild(request.user.id, dto);
  }

  @Get()
  async getChildren(@Req() request: RequestWithUser) {
    return this.childrenService.getChildren(request.user.id);
  }

  @Get(':id/home')
  async getChildHome(
    @Req() request: RequestWithUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.childrenService.getChildHome(request.user.id, id);
  }
}

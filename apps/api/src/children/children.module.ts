import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChildrenController } from './children.controller';
import { ChildrenService } from './children.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [ChildrenController],
  providers: [ChildrenService, PrismaService, JwtAuthGuard],
})
export class ChildrenModule {}

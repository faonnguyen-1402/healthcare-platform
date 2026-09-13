import { Controller, Get, Param, Put } from '@nestjs/common';

import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get('user/:userId')
  findByUser(
    @Param('userId')
    userId: string,
  ) {
    return this.service.findByUser(Number(userId));
  }

  @Get('unread-count/:userId')
  getUnreadCount(
    @Param('userId')
    userId: string,
  ) {
    return this.service.getUnreadCount(Number(userId));
  }

  @Put(':id/read')
  markAsRead(
    @Param('id')
    id: string,
  ) {
    return this.service.markAsRead(Number(id));
  }

  @Put('user/:userId/read-all')
  markAllAsRead(
    @Param('userId')
    userId: string,
  ) {
    return this.service.markAllAsRead(Number(userId));
  }
}

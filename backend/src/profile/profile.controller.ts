import { Body, Controller, Get, Param, Put } from '@nestjs/common';

import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get(':userId')
  async findProfile(
    @Param('userId')
    userId: string,
  ) {
    return this.profileService.findProfile(Number(userId));
  }

  @Put(':userId')
  async updateProfile(
    @Param('userId')
    userId: string,

    @Body()
    data: {
      fullName?: string;
      phone?: string | null;
    },
  ) {
    return this.profileService.updateProfile(Number(userId), data);
  }
}

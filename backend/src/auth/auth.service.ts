import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UsersService } from '../users/users.service';

import * as bcrypt from 'bcrypt';

import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,

    private jwtService: JwtService,
  ) {}

  async register(data: any) {
    const hashPassword = await bcrypt.hash(data.password, 10);

    const user = await this.usersService.create({
      ...data,

      password: hashPassword,

      role: 'PATIENT',
    });

    return user;
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) throw new UnauthorizedException('Email không tồn tại');

    const check = await bcrypt.compare(password, user.password);

    if (!check) throw new UnauthorizedException('Sai mật khẩu');

    const token = this.jwtService.sign({
      id: user.id,

      role: user.role,
    });

    return {
      access_token: token,

      user,
    };
  }
}

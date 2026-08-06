// Exposes POST /auth/login as the only public endpoint.
// No JWT guard here because users need to call this before they have a token.

import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK) // POST normally returns 201, but login should return 200
  @ApiOperation({ summary: 'Login with email and password, returns JWT' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}

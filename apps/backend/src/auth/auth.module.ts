// Configures the JWT module for this app.
// The JWT secret and expiry are read from environment variables at runtime,
// not hardcoded — that's why JwtModule.registerAsync is used instead of JwtModule.register.

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      // useFactory runs at startup to build the config object using injected services
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'), // read from .env
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN') }, // e.g. '7d'
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService], // Exported so other modules can use AuthService if needed
})
export class AuthModule {}

import { Controller, Post, Body, UsePipes, HttpCode, HttpStatus, PipeTransform, ArgumentMetadata, BadRequestException, UseGuards, Req, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginSchema, LoginInput, forgotPasswordSchema, ForgotPasswordInput, resetPasswordSchema, ResetPasswordInput, refreshSchema, RefreshInput } from '@chirag-auto-adviser/shared-validation';
import { Session, UserRole } from '@chirag-auto-adviser/shared-types';
import { ZodSchema } from 'zod';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown, metadata: ArgumentMetadata) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    return result.data;
  }
}

export class LoginDto implements LoginInput {
  email!: string;
  password!: string;
}

export class ForgotPasswordDto implements ForgotPasswordInput {
  email!: string;
}

export class ResetPasswordDto implements ResetPasswordInput {
  token!: string;
  password!: string;
}

export class RefreshDto implements RefreshInput {
  refreshToken!: string;
}

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(@Req() req: any, @Body() loginInput: LoginDto): Promise<Session> {
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    return this.authService.login(loginInput, ip);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: any): Promise<{ message: string }> {
    const token = req.token;
    const user = req.user;
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    await this.authService.logout(token, user, ip);
    return { message: 'Logged out successfully' };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(forgotPasswordSchema))
  async forgotPassword(@Body() forgotInput: ForgotPasswordDto): Promise<{ message: string }> {
    return this.authService.forgotPassword(forgotInput.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(resetPasswordSchema))
  async resetPassword(@Req() req: any, @Body() resetInput: ResetPasswordDto): Promise<{ message: string }> {
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    return this.authService.resetPassword(resetInput.token, resetInput.password, ip);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(refreshSchema))
  async refresh(@Req() req: any, @Body() refreshInput: RefreshDto): Promise<{ accessToken: string; refreshToken: string }> {
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    return this.authService.refreshToken(refreshInput.refreshToken, ip);
  }

  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminOnly(): Promise<{ message: string }> {
    return { message: 'Welcome Admin!' };
  }
}

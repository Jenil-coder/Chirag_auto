import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@chirag-auto-adviser/shared-types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

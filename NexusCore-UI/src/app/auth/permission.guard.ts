import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionService, RolePermissions } from './permission.service';

export function permissionGuard(requiredPermission: keyof RolePermissions): CanActivateFn {
  return () => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);

    if (permissionService.permissions()[requiredPermission]) {
      return true;
    }

    // Redirect unauthorized users back to Home
    return router.createUrlTree(['/']);
  };
}
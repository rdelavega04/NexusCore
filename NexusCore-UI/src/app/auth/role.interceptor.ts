import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { PermissionService } from './permission.service';

export const roleInterceptor: HttpInterceptorFn = (req, next) => {
  const permissionService = inject(PermissionService);

  // Attach X-Role for local /api requests so the backend matches the active UI role
  if (!req.url.startsWith('/api')) {
    return next(req);
  }

  const roleReq = req.clone({
    setHeaders: {
      'X-Role': permissionService.currentRole(),
    },
  });

  return next(roleReq);
};
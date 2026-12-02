import { Injectable, computed, signal } from '@angular/core';

export type UserRole = 'Admin' | 'Manager' | 'Viewer';

export interface RolePermissions {
  canViewCustomers: boolean;
  canAddCustomer: boolean;
  canCheckout: boolean;
}

const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  Admin: {
    canViewCustomers: true,
    canAddCustomer: true,
    canCheckout: true,
  },
  Manager: {
    canViewCustomers: true,
    canAddCustomer: true,
    canCheckout: false,
  },
  Viewer: {
    canViewCustomers: true,
    canAddCustomer: false,
    canCheckout: false,
  },
};

@Injectable({ providedIn: 'root' })
export class PermissionService {
  readonly roles: UserRole[] = ['Admin', 'Manager', 'Viewer'];
  readonly currentRole = signal<UserRole>('Manager');

  readonly permissions = computed<RolePermissions>(
    () => ROLE_PERMISSIONS[this.currentRole()]
  );

  setRole(role: string): void {
    if (role === 'Admin' || role === 'Manager' || role === 'Viewer') {
      this.currentRole.set(role);
    }
  }
}
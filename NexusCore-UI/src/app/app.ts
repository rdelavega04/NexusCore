import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PermissionService } from './auth/permission.service';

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

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('NexusCore-UI');
  protected readonly permissionService = inject(PermissionService);

  readonly roles: UserRole[] = ['Admin', 'Manager', 'Viewer'];
  readonly currentRole = signal<UserRole>('Admin');

  readonly permissions = computed<RolePermissions>(
    () => ROLE_PERMISSIONS[this.currentRole()]
  );

  setRole(role: string): void {
    if (role === 'Admin' || role === 'Manager' || role === 'Viewer') {
      this.currentRole.set(role);
    }
  }
}
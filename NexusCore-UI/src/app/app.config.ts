import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import { HomeComponent } from './home/home.component';
import { CustomerListComponent } from './customers/customer-list.component';
import { CustomerDetailComponent } from './customers/customer-detail/customer-detail.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { BagComponent } from './bag/bag.component';
import { SignInComponent } from './sign-in/sign-in.component';
import { FinalCheckoutComponent } from './final-checkout/final-checkout.component';
import { ThankYouComponent } from './thank-you/thank-you.component';
import { permissionGuard } from './auth/permission.guard';
import { roleInterceptor } from './auth/role.interceptor';

const NexusCorePreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{indigo.50}',
      100: '{indigo.100}',
      200: '{indigo.200}',
      300: '{indigo.300}',
      400: '{indigo.400}',
      500: '{indigo.600}',
      600: '{indigo.700}',
      700: '{indigo.800}',
      800: '{indigo.900}',
      900: '{indigo.950}',
      950: '{indigo.950}',
    },
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        text: {
          color: '#0f172a',
          hoverColor: '#020617',
          mutedColor: '#475569',
          hoverMutedColor: '#334155',
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([roleInterceptor])),
    provideAnimations(),
    provideRouter([
      { path: '', pathMatch: 'full', component: HomeComponent },
      {
        path: 'customers',
        component: CustomerListComponent,
        canActivate: [permissionGuard('canViewCustomers')],
      },
      {
        path: 'customers/:id',
        component: CustomerDetailComponent,
        canActivate: [permissionGuard('canViewCustomers')],
      },
      {
        path: 'checkout',
        component: CheckoutComponent,
        canActivate: [permissionGuard('canCheckout')],
      },
      { path: 'bag', component: BagComponent },
      { path: 'sign-in', component: SignInComponent },
      { path: 'final-checkout', component: FinalCheckoutComponent },
      { path: 'thank-you', component: ThankYouComponent },
      { path: '**', redirectTo: '' },
      {
        path: 'customers',
        component: CustomerListComponent,
        canActivate: [permissionGuard('canViewCustomers')],
      },
      {
        path: 'customers/:id',
        component: CustomerDetailComponent,
        canActivate: [permissionGuard('canViewCustomers')],
      },
    ]),
    providePrimeNG({
      theme: {
        preset: NexusCorePreset,
        options: {
          darkModeSelector: false,
        },
      },
    }),
  ],
};
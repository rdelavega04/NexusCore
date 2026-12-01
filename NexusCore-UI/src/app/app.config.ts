import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Lara from '@primeng/themes/lara';
import { HomeComponent } from './home/home.component';
import { CustomerListComponent } from './customers/customer-list.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { BagComponent } from './bag/bag.component';
import { SignInComponent } from './sign-in/sign-in.component';
import { FinalCheckoutComponent } from './final-checkout/final-checkout.component';
import { ThankYouComponent } from './thank-you/thank-you.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideAnimations(),
    provideRouter([
      { path: '', pathMatch: 'full', component: HomeComponent },
      { path: 'customers', component: CustomerListComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: 'bag', component: BagComponent },
      { path: 'sign-in', component: SignInComponent },
      { path: 'final-checkout', component: FinalCheckoutComponent },
      { path: 'thank-you', component: ThankYouComponent },
      { path: '**', redirectTo: '' },
    ]),
    providePrimeNG({
      theme: {
        preset: Lara
      }
    })
  ]
};

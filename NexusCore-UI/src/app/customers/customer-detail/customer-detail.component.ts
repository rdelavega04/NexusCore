import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { catchError, finalize, of, switchMap, take } from 'rxjs';
import { Customer, CustomerService } from '../customer.service';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, BreadcrumbModule, CardModule, TagModule, ButtonModule],
  templateUrl: './customer-detail.component.html',
  styleUrl: './customer-detail.component.scss',
})
export class CustomerDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly customersApi = inject(CustomerService);
  private readonly cdr = inject(ChangeDetectorRef);

  customer: Customer | null = null;
  loading = true;
  notFound = false;

  homeItem: MenuItem = { icon: 'pi pi-home', routerLink: '/' };
  breadcrumbItems: MenuItem[] = [];

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        take(1),
        switchMap(params => {
          const id = Number(params.get('id'));
          this.loading = true;
          this.notFound = false;

          this.breadcrumbItems = [
            { label: 'Customers', routerLink: '/customers' },
            { label: id ? `Customer #${id}` : 'Details' },
          ];

          if (!id || Number.isNaN(id)) {
            this.loading = false;
            this.notFound = true;
            return of(null);
          }

          return this.customersApi.getCustomerById(id).pipe(
            catchError(() => {
              this.notFound = true;
              return of(null);
            }),
          );
        }),
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe(data => {
        this.customer = data;
        if (data) {
          this.breadcrumbItems = [
            { label: 'Customers', routerLink: '/customers' },
            { label: data.customerNumber },
          ];
        }
      });
  }
}
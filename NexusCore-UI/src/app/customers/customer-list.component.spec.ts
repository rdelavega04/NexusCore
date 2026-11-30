import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, afterEach, test, expect, vi } from 'vitest';
import { CustomerListComponent } from './customer-list.component';
import { CustomerService } from './customer.service';

describe('CustomerListComponent', () => {
  let component: CustomerListComponent;
  let customerServiceMock: {
    getCustomersPage: ReturnType<typeof vi.fn>;
    searchCustomersByLastName: ReturnType<typeof vi.fn>;
    createCustomer: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    customerServiceMock = {
      getCustomersPage: vi.fn().mockReturnValue(of({ items: [], totalRecords: 0 })),
      searchCustomersByLastName: vi.fn().mockReturnValue(of([])),
      createCustomer: vi.fn().mockReturnValue(of({})),
    };

    await TestBed.configureTestingModule({
      imports: [CustomerListComponent],
      providers: [{ provide: CustomerService, useValue: customerServiceMock }],
    }).compileComponents();

    const fixture = TestBed.createComponent(CustomerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // triggers ngOnInit
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('openAddDialog resets form and opens dialog', () => {
    component.submitError = 'Old error';
    component.addForm.name = 'Alice';
    component.addDialogVisible = false;

    component.openAddDialog();

    expect(component.addDialogVisible).toBe(true);
    expect(component.submitError).toBeNull();
    expect(component.addForm.name).toBe('');
  });

  test('submitAdd blocks empty name and invalid state length', () => {
    component.addForm.name = '   ';
    component.submitAdd();
    expect(component.submitError).toBe('Name is required.');
    expect(customerServiceMock.createCustomer).not.toHaveBeenCalled();

    component.addForm.name = 'Jane Doe';
    component.addForm.state = 'UTA';
    component.submitAdd();
    expect(component.submitError).toBe('State must be a 2-letter abbreviation.');
    expect(customerServiceMock.createCustomer).not.toHaveBeenCalled();
  });

  test('submitAdd normalizes state and refreshes list on success', () => {
    component.addForm.name = 'Jane Doe';
    component.addForm.email = 'jane@example.com';
    component.addForm.state = 'ut';
    component.addDialogVisible = true;

    component.submitAdd();

    expect(customerServiceMock.createCustomer).toHaveBeenCalledWith({
      name: 'Jane Doe',
      email: 'jane@example.com',
      city: null,
      state: 'UT',
      zip: null,
    });
    expect(component.addDialogVisible).toBe(false);
    expect(customerServiceMock.getCustomersPage).toHaveBeenCalledWith(0, 40, undefined, 'asc');
  });

  test('submitAdd surfaces error detail when createCustomer fails', () => {
    customerServiceMock.createCustomer.mockReturnValueOnce(
      throwError(() => ({ error: { detail: 'Email already exists', title: 'Conflict' } })),
    );
    component.addForm.name = 'Jane Doe';

    component.submitAdd();

    expect(component.submitError).toBe('Email already exists');
    expect(component.saving).toBe(false);
  });

  test('onGlobalFilter debounces and switches to search mode', () => {
    vi.useFakeTimers();
    customerServiceMock.searchCustomersByLastName.mockReturnValueOnce(
      of([{ id: 1, name: 'Smith' }] as never),
    );

    component.onGlobalFilter('  Smith  ');
    vi.advanceTimersByTime(400);

    expect(component.isSearchMode).toBe(true);
    expect(customerServiceMock.searchCustomersByLastName).toHaveBeenCalledWith('Smith');
    expect(component.totalRecords).toBe(1);
  });
});
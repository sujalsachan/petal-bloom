import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { StoreService } from '../../services/store';

interface ConfirmedOrder {
  orderCode: string;
  customerName: string;
  phone: string;
  paymentMethod: string;
  total: number;
}

@Component({
  selector: 'app-checkout',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(StoreService);
  readonly auth = inject(AuthService);

  readonly paymentMethods = ['UPI', 'Card', 'Cash on Delivery'] as const;
  readonly paymentMethod = signal<(typeof this.paymentMethods)[number]>('UPI');
  readonly confirmedOrder = signal<ConfirmedOrder | null>(null);

  readonly checkoutForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    // Pre-fill customer details when signed in
    const user = this.auth.currentUser();
    if (user) {
      this.checkoutForm.patchValue({
        fullName: user.fullName,
        phone: user.phone,
      });
    }
  }

  selectPayment(method: (typeof this.paymentMethods)[number]): void {
    this.paymentMethod.set(method);
  }

  placeOrder(): void {
    if (this.store.cart().length === 0) {
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const { fullName, phone } = this.checkoutForm.getRawValue();

    this.confirmedOrder.set({
      orderCode: `PB-${Date.now().toString().slice(-6)}`,
      customerName: fullName.trim(),
      phone: phone.trim(),
      paymentMethod: this.paymentMethod(),
      total: this.store.grandTotal(),
    });

    this.store.clearCart();
  }
}
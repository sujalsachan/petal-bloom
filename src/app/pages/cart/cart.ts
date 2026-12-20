import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartItem, StoreService } from '../../services/store';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.html',
})
export class Cart {
  readonly store = inject(StoreService);

  changeQty(item: CartItem, delta: number): void {
    this.store.updateQuantity(item.flower.id, item.color, item.quantity + delta);
  }
}
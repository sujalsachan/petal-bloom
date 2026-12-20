import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
})
export class Home {
  readonly store = inject(StoreService);

  readonly heroImageUrl =
    'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80';

  readonly orderSteps = [
    {
      number: '01',
      title: 'Pick a category',
      text: 'Choose from bulk favours, bouquets, keepsake frames, or single stems.',
    },
    {
      number: '02',
      title: 'Select colour & quantity',
      text: 'Pick your preferred shade and order count directly on each flower card.',
    },
    {
      number: '03',
      title: 'Confirm & pay',
      text: 'Enter your delivery address and phone number, review shipping, and place your order.',
    },
  ];

  itemCountLabel(categoryId: string): string {
    const count = this.store.getFlowersByCategory(categoryId).length;
    return count === 1 ? '1 item' : `${count} items`;
  }
}
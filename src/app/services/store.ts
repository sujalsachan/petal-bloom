import { Injectable, computed, signal } from '@angular/core';

export interface Category {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string;
}

export interface Flower {
  id: string;
  categoryId: string;
  name: string;
  price: number; // Sample price in INR
  unitLabel: string; // Clarifies per piece / per bouquet / per frame
  minQty: number;
  colors: string[];
  description: string;
  imageUrl: string;
}

export interface CartItem {
  flower: Flower;
  color: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class StoreService {
  readonly shopName = 'Petal Blooms';
  readonly deliveryCharge = 70; // Placeholder flat rate in INR

  readonly categories: Category[] = [
    {
      id: 'bulk-orders',
      name: 'Bulk Orders',
      subtitle: 'Wedding favours, events, and return gifts',
      imageUrl: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'bouquets',
      name: 'Bouquets',
      subtitle: 'Hand-wrapped everlasting crochet arrangements',
      imageUrl: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'flower-frames',
      name: 'Flower Frames',
      subtitle: 'Framed keepsakes for desks and gifting',
      imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'single-stems',
      name: 'Single Stems',
      subtitle: 'Build your own mix stem by stem',
      imageUrl: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=900&q=80',
    },
  ];

  // Sample catalog — replace with your sister's real photos, names, and prices later
  readonly flowers: Flower[] = [
    {
      id: 'f1',
      categoryId: 'bulk-orders',
      name: 'Crochet Mini Roses',
      price: 120,
      unitLabel: 'per piece',
      minQty: 10,
      colors: ['Red', 'Blush Pink', 'Yellow', 'White'],
      description: 'Compact single-rose stems wrapped cleanly for event return gifts.',
      imageUrl: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'f2',
      categoryId: 'bulk-orders',
      name: 'Crochet Sunflowers',
      price: 150,
      unitLabel: 'per piece',
      minQty: 10,
      colors: ['Classic Yellow', 'Mustard', 'Pastel Yellow'],
      description: 'Bright stitched sunflower heads on bendable stems for party favours.',
      imageUrl: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'f3',
      categoryId: 'bouquets',
      name: 'Pastel Tulip Bouquet',
      price: 899,
      unitLabel: 'per bouquet',
      minQty: 1,
      colors: ['Pink', 'Lavender', 'Peach', 'Cream'],
      description: 'Soft bundled tulips finished in neutral kraft wrap with cotton ribbon.',
      imageUrl: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'f4',
      categoryId: 'bouquets',
      name: 'Classic Rose Bouquet',
      price: 1199,
      unitLabel: 'per bouquet',
      minQty: 1,
      colors: ['Crimson Red', 'Soft Pink', 'White'],
      description: 'Full hand-stitched rose bouquet arranged as a lasting birthday or anniversary gift.',
      imageUrl: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'f5',
      categoryId: 'flower-frames',
      name: 'Sunshine Bloom Frame',
      price: 1299,
      unitLabel: 'per frame',
      minQty: 1,
      colors: ['Yellow & White', 'Pink & Cream', 'Lavender'],
      description: 'Shadow-box floral arrangement ready to display on a shelf or wall.',
      imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'f6',
      categoryId: 'single-stems',
      name: 'Single Crochet Lavender',
      price: 180,
      unitLabel: 'per stem',
      minQty: 1,
      colors: ['Purple', 'Lilac', 'White'],
      description: 'Tall textured stem ideal for small bud vases or pairing with other flowers.',
      imageUrl: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=700&q=80',
    },
  ];

  private readonly cartSignal = signal<CartItem[]>([]);

  readonly cart = this.cartSignal.asReadonly();

  readonly cartCount = computed(() =>
    this.cartSignal().reduce((total, item) => total + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.cartSignal().reduce((total, item) => total + item.flower.price * item.quantity, 0)
  );

  readonly grandTotal = computed(() =>
    this.cartSignal().length > 0 ? this.subtotal() + this.deliveryCharge : 0
  );

  getFlowersByCategory(categoryId: string): Flower[] {
    return this.flowers.filter((flower) => flower.categoryId === categoryId);
  }

  getCategoryById(categoryId: string): Category | undefined {
    return this.categories.find((category) => category.id === categoryId);
  }

  addToCart(flower: Flower, color: string, quantity: number): void {
    const safeQty = Math.max(flower.minQty, Math.floor(quantity) || flower.minQty);

    this.cartSignal.update((items) => {
      const existing = items.find(
        (item) => item.flower.id === flower.id && item.color === color
      );

      if (existing) {
        return items.map((item) =>
          item.flower.id === flower.id && item.color === color
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }

      return [...items, { flower, color, quantity: safeQty }];
    });
  }

  updateQuantity(flowerId: string, color: string, quantity: number): void {
    this.cartSignal.update((items) =>
      items.map((item) => {
        if (item.flower.id !== flowerId || item.color !== color) {
          return item;
        }
        const safeQty = Math.max(item.flower.minQty, Math.floor(quantity) || item.flower.minQty);
        return { ...item, quantity: safeQty };
      })
    );
  }

  removeFromCart(flowerId: string, color: string): void {
    this.cartSignal.update((items) =>
      items.filter((item) => !(item.flower.id === flowerId && item.color === color))
    );
  }

  clearCart(): void {
    this.cartSignal.set([]);
  }
}
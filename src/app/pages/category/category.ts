import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Flower, StoreService } from '../../services/store';

@Component({
  selector: 'app-category',
  imports: [RouterLink, FormsModule],
  templateUrl: './category.html',
})
export class Category {
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(StoreService);

  private readonly categoryId = signal('');
  readonly category = computed(() => this.store.getCategoryById(this.categoryId()));
  readonly flowers = computed(() => this.store.getFlowersByCategory(this.categoryId()));

  selectedColor: Record<string, string> = {};
  selectedQty: Record<string, number> = {};
  addedMessage: Record<string, boolean> = {};

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id') ?? '';
      this.categoryId.set(id);

      for (const flower of this.store.getFlowersByCategory(id)) {
        if (!(flower.id in this.selectedColor)) {
          this.selectedColor[flower.id] = flower.colors[0];
        }
        if (!(flower.id in this.selectedQty)) {
          this.selectedQty[flower.id] = flower.minQty;
        }
      }
    });
  }

  selectColor(flowerId: string, color: string): void {
    this.selectedColor[flowerId] = color;
  }

  stepQty(flower: Flower, delta: number): void {
    const next = this.currentQty(flower) + delta;
    this.selectedQty[flower.id] = Math.max(flower.minQty, next);
  }

  normalizeQty(flower: Flower): void {
    this.selectedQty[flower.id] = this.currentQty(flower);
  }

  currentQty(flower: Flower): number {
    const raw = Number(this.selectedQty[flower.id]);
    return Number.isFinite(raw) && raw >= flower.minQty ? Math.floor(raw) : flower.minQty;
  }

  lineTotal(flower: Flower): number {
    return flower.price * this.currentQty(flower);
  }

  addToCart(flower: Flower): void {
    this.normalizeQty(flower);
    const color = this.selectedColor[flower.id] ?? flower.colors[0];
    this.store.addToCart(flower, color, this.selectedQty[flower.id]);

    this.addedMessage[flower.id] = true;
    setTimeout(() => {
      this.addedMessage[flower.id] = false;
    }, 1800);
  }
}
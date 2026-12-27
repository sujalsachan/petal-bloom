import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StoreService } from './services/store';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly store = inject(StoreService);
  readonly auth = inject(AuthService);

  // Easy-to-edit global shell content
  readonly announcementText = 'Handmade pipecleaner flowers — made to order across India';
  readonly currentYear = new Date().getFullYear();

  // Mobile navigation drawer state
  readonly mobileMenuOpen = signal(false);

  // Display only the first name in the header once signed in
  readonly firstName = computed(() => {
    const fullName = this.auth.currentUser()?.fullName?.trim() ?? '';
    return fullName.split(/\s+/)[0] || '';
  });

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
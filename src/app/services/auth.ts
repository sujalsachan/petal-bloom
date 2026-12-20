import { Injectable, computed, signal } from '@angular/core';
import { AuthResult, SignupData, User } from '../models/user.model';

interface StoredAccount extends User {
  password: string; // Prototype only — never store plaintext passwords in production
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly SESSION_KEY = 'petal_blooms_session';
  private readonly ACCOUNTS_KEY = 'petal_blooms_accounts';

  // Private writable signal so only this service can change auth state
  private readonly currentUserSignal = signal<User | null>(this.loadSession());

  // Public readonly state for any component to read
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUserSignal() !== null);

  // Exposed so the login screen can offer a quick one-click demo fill
  readonly demoCredentials = {
    email: 'demo@petalblooms.in',
    password: 'password123',
  };

  constructor() {
    this.ensureDemoAccount();
  }

  // TODO: Replace with real API call (Firebase / Supabase / Node) later
  login(email: string, password: string): AuthResult {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = this.loadAccounts();

    const matched = accounts.find(
      (acc) => acc.email === normalizedEmail && acc.password === password
    );

    if (!matched) {
      return { success: false, message: 'Incorrect email or password.' };
    }

    this.setSession(this.toPublicUser(matched));
    return { success: true };
  }

  // TODO: Replace with real API call later
  signup(data: SignupData): AuthResult {
    const normalizedEmail = data.email.trim().toLowerCase();
    const accounts = this.loadAccounts();

    if (accounts.some((acc) => acc.email === normalizedEmail)) {
      return {
        success: false,
        message: 'An account with this email already exists. Try signing in instead.',
      };
    }

    const newAccount: StoredAccount = {
      id: this.generateId(),
      fullName: data.fullName.trim(),
      email: normalizedEmail,
      phone: data.phone.trim(),
      password: data.password,
    };

    this.saveAccounts([...accounts, newAccount]);
    this.setSession(this.toPublicUser(newAccount));
    return { success: true };
  }

  logout(): void {
    localStorage.removeItem(this.SESSION_KEY);
    this.currentUserSignal.set(null);
  }

  // --- Private helpers ---

  private toPublicUser(account: StoredAccount): User {
    return {
      id: account.id,
      fullName: account.fullName,
      email: account.email,
      phone: account.phone,
    };
  }

  private setSession(user: User): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  private loadSession(): User | null {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  private loadAccounts(): StoredAccount[] {
    try {
      const raw = localStorage.getItem(this.ACCOUNTS_KEY);
      return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
    } catch {
      return [];
    }
  }

  private saveAccounts(accounts: StoredAccount[]): void {
    localStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  private ensureDemoAccount(): void {
    const accounts = this.loadAccounts();
    const exists = accounts.some((acc) => acc.email === this.demoCredentials.email);

    if (!exists) {
      this.saveAccounts([
        ...accounts,
        {
          id: 'demo-user',
          fullName: 'Ananya Verma',
          email: this.demoCredentials.email,
          phone: '9876543210',
          password: this.demoCredentials.password,
        },
      ]);
    }
  }

  private generateId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }
}
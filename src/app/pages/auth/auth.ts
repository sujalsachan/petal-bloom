import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

type AuthMode = 'login' | 'signup';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth.html',
})
export class Auth {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);

  readonly mode = signal<AuthMode>('login');
  readonly showPassword = signal(false);
  readonly errorMessage = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly signupForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  switchMode(nextMode: AuthMode): void {
    this.mode.set(nextMode);
    this.errorMessage.set('');
    this.showPassword.set(false);
  }

  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  fillDemoAccount(): void {
    this.switchMode('login');
    this.loginForm.setValue({
      email: this.auth.demoCredentials.email,
      password: this.auth.demoCredentials.password,
    });
  }

  onLoginSubmit(): void {
    this.errorMessage.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    const result = this.auth.login(email, password);

    if (!result.success) {
      this.errorMessage.set(result.message ?? 'Could not sign in.');
      return;
    }

    this.redirectAfterAuth();
  }

  onSignupSubmit(): void {
    this.errorMessage.set('');

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const result = this.auth.signup(this.signupForm.getRawValue());

    if (!result.success) {
      this.errorMessage.set(result.message ?? 'Could not create account.');
      return;
    }

    this.redirectAfterAuth();
  }

  private redirectAfterAuth(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
    this.router.navigateByUrl(returnUrl);
  }
}
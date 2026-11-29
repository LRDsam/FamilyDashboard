import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TextInput } from '../../shared/text-input/text-input';
import { Button } from '../../shared/button/button';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, TextInput, Button],
  template: `
    <div class="login-card">
      <h1>Inloggen</h1>

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <app-text-input label="Gebruikersnaam" [control]="loginForm.controls.username" />
        <app-text-input
          label="Wachtwoord"
          type="password"
          [control]="loginForm.controls.password"
        />

        @if (errorMessage()) {
          <p class="error" role="alert">{{ errorMessage() }}</p>
        }

        <app-button label="Inloggen" type="submit" variant="success" [fullWidth]="true" />
      </form>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: center;
      // Inline padding too: the login page sits outside the Shell (no
      // \`main\` padding around it), so without this the card touches
      // the screen edges on a narrow phone.
      padding: 3rem var(--space-4);
    }

    // Keep in sync with MOBILE_MEDIA_QUERY.
    @media (max-width: 767.98px) {
      :host {
        padding-block: var(--space-6);
      }
    }

    .login-card {
      width: 100%;
      max-width: 20rem;
      padding: var(--space-5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
    }

    h1 {
      margin: 0 0 var(--space-4);
      font-size: 1.25rem;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .error {
      margin: 0;
      color: var(--color-danger);
      font-size: 0.875rem;
    }
  `,
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // Set by the auth interceptor's redirect when a request came back
  // 401 while we still had a (now-expired) token — see
  // auth.interceptor.ts. Shown once, then overwritten by any actual
  // login error.
  protected readonly errorMessage = signal<string | null>(
    this.route.snapshot.queryParamMap.get('sessionExpired')
      ? 'Je sessie is verlopen. Log opnieuw in.'
      : null,
  );

  protected readonly loginForm = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    const { username, password } = this.loginForm.getRawValue();

    this.authService.login(username, password).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: () => this.errorMessage.set('Ongeldige gebruikersnaam of wachtwoord.'),
    });
  }
}

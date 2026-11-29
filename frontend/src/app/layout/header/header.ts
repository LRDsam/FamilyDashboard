import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../features/profile/user.model';
import { UserService } from '../../features/profile/user.service';
import { SidenavStateService } from '../sidenav/sidenav-state.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <!-- Only shown on mobile (see styles), where the sidenav is an
         off-canvas drawer instead of a permanent column. -->
    <button
      type="button"
      class="menu-button"
      aria-controls="main-sidenav"
      [attr.aria-expanded]="sidenavState.mobileOpen()"
      [attr.aria-label]="sidenavState.mobileOpen() ? 'Menu sluiten' : 'Menu openen'"
      (click)="sidenavState.toggleMobile()"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        @if (sidenavState.mobileOpen()) {
          <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
        } @else {
          <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
        }
      </svg>
    </button>

    <h1>Family Dashboard</h1>

    <a class="avatar" routerLink="/profile" [attr.aria-label]="'Profiel van ' + fullName()">
      {{ initials() }}
    </a>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      height: 56px;
      padding-inline: var(--space-5);
      background: var(--color-surface-dark);
      color: var(--color-text-on-dark);
      // The header sits on a dark background, so anything focused
      // inside it needs a ring that's actually visible there.
      --color-focus-ring: var(--color-focus-ring-on-dark);
    }

    h1 {
      flex: 1;
      min-width: 0;
      margin: 0;
      overflow: hidden;
      font-size: 1.25rem;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .menu-button {
      display: none;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      margin-left: calc(-1 * var(--space-2));
      padding: 0;
      border: none;
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--color-text-on-dark);
      cursor: pointer;
    }

    .menu-button:hover {
      background: var(--color-chrome-muted);
    }

    .menu-button svg {
      width: 1.5rem;
      height: 1.5rem;
    }

    // Keep in sync with MOBILE_MEDIA_QUERY.
    @media (max-width: 767.98px) {
      :host {
        padding-inline: var(--space-3);
      }

      h1 {
        font-size: 1.125rem;
      }

      .menu-button {
        display: flex;
      }
    }

    .avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--color-chrome-muted);
      color: var(--color-text-on-dark);
      font-size: 0.8125rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      flex-shrink: 0;
    }

    .avatar:hover {
      background: var(--color-text-muted);
    }
  `,
})
export class Header implements OnInit {
  private readonly userService = inject(UserService);
  protected readonly sidenavState = inject(SidenavStateService);
  private readonly user = signal<User | null>(null);

  protected readonly fullName = computed(() => {
    const user = this.user();
    return user ? `${user.firstName} ${user.lastName}` : '';
  });

  protected readonly initials = computed(() => {
    const user = this.user();
    if (!user) {
      return '';
    }
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  });

  ngOnInit(): void {
    this.userService.getMe().subscribe((user) => this.user.set(user));
  }
}

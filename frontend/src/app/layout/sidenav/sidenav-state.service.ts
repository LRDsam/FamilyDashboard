import { Injectable, computed, inject, signal } from '@angular/core';
import { ViewportService } from '../../shared/viewport/viewport.service';

const STORAGE_KEY = 'sidenav-collapsed';

function readStoredCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    // localStorage can throw (disabled, private mode, full) — just
    // fall back to "not collapsed" rather than breaking the layout.
    return false;
  }
}

/**
 * Sidenav open/closed state, shared between `Shell` (layout grid,
 * desktop toggle, mobile backdrop), `Header` (mobile menu button) and
 * `Sidenav` itself (hides its content when closed).
 *
 * There are two independent states, because the sidenav behaves
 * differently per screen size:
 * - Desktop: `collapsed` — the sidenav is a grid column that can be
 *   collapsed to 0. Persisted in localStorage.
 * - Mobile: `mobileOpen` — the sidenav is an off-canvas drawer over
 *   the page. Always starts closed and is *not* persisted (a drawer
 *   that reopens itself on every page load would be annoying), and
 *   closes after navigating (see `Shell`).
 *
 * `hidden` combines the two into "is the sidenav currently not
 * visible", whichever mode is active.
 */
@Injectable({ providedIn: 'root' })
export class SidenavStateService {
  private readonly viewport = inject(ViewportService);

  readonly collapsed = signal(readStoredCollapsed());
  readonly mobileOpen = signal(false);

  readonly hidden = computed(() =>
    this.viewport.isMobile() ? !this.mobileOpen() : this.collapsed(),
  );

  toggle(): void {
    this.setCollapsed(!this.collapsed());
  }

  setCollapsed(value: boolean): void {
    this.collapsed.set(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Ignore — the toggle still works for the current page view,
      // it just won't be remembered next time.
    }
  }

  toggleMobile(): void {
    this.mobileOpen.update((open) => !open);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}

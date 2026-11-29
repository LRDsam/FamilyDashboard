import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { Sidenav } from '../sidenav/sidenav';
import { SidenavStateService } from '../sidenav/sidenav-state.service';
import { ConfirmDialog } from '../../shared/confirm/confirm-dialog';
import { ViewportService } from '../../shared/viewport/viewport.service';

/**
 * Layout shell (header + sidenav + footer) around the logged-in part
 * of the app. Routes nested under this component's `<router-outlet>`
 * require authentication — see `authGuard` in app.routes.ts. The
 * login page itself is a sibling route, outside this shell, so it
 * renders standalone without this chrome.
 *
 * Desktop: owns the sidenav collapse toggle. The button itself lives
 * here (not inside `Sidenav`) so it stays put, right on the
 * sidenav/main boundary, even once the sidenav's own width has
 * collapsed to 0 — see shell.scss's `.sidenav-toggle`.
 *
 * Mobile (see `MOBILE_MEDIA_QUERY`): the sidenav becomes an
 * off-canvas drawer, opened from the menu button in `Header`. This
 * component renders the backdrop behind it and closes it on a
 * backdrop tap, Escape, or after navigating.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Footer, Sidenav, ConfirmDialog],
  host: {
    '[style.--sidenav-width]': 'sidenavWidth()',
    '[class.mobile-nav-open]': 'mobileNavOpen()',
    '(document:keydown.escape)': 'sidenavState.closeMobile()',
  },
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly sidenavState = inject(SidenavStateService);
  private readonly viewport = inject(ViewportService);

  protected readonly sidenavWidth = computed(() =>
    this.sidenavState.collapsed() ? '0px' : '220px',
  );

  protected readonly mobileNavOpen = computed(
    () => this.viewport.isMobile() && this.sidenavState.mobileOpen(),
  );

  protected readonly toggleLabel = computed(() =>
    this.sidenavState.collapsed() ? 'Navigatie openen' : 'Navigatie sluiten',
  );

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.sidenavState.closeMobile());
  }

  protected toggleSidenav(): void {
    this.sidenavState.toggle();
  }
}

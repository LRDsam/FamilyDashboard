import { Service, signal } from '@angular/core';

/**
 * The one "is this a phone-sized screen?" breakpoint, as a media
 * query. Keep in sync with the `767.98px` used in SCSS media queries
 * (CSS custom properties can't be used inside a media query, so the
 * number is repeated there) — everything at or below it gets the
 * mobile layout: off-canvas sidenav, compact calendar, full-width
 * grid items.
 */
export const MOBILE_MEDIA_QUERY = '(max-width: 767.98px)';

/**
 * Exposes the mobile breakpoint as a signal, for the few places that
 * need to *behave* differently on a phone (not just look different —
 * that's done with plain CSS media queries), e.g. the sidenav
 * becoming an overlay, or a calendar day tap selecting the day
 * instead of opening the "new event" form.
 */
@Service()
export class ViewportService {
  private readonly mediaQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(MOBILE_MEDIA_QUERY)
      : null;

  readonly isMobile = signal(this.mediaQuery?.matches ?? false);

  constructor() {
    this.mediaQuery?.addEventListener('change', (event) => this.isMobile.set(event.matches));
  }
}

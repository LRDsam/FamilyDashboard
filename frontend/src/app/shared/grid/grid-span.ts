import { Directive, computed, input } from '@angular/core';

/**
 * Declares how many of the 12 grid columns an element placed inside
 * `<app-grid>` should span — on a wide screen. Narrower screens
 * adapt it automatically, so pages don't each need their own media
 * queries:
 *
 * - Phone (≤ 767.98px, see MOBILE_MEDIA_QUERY): always the full
 *   width (12).
 * - Tablet / narrow desktop (≤ 1099.98px): anything narrower than
 *   half (e.g. 4 = three per row) becomes half (6 = two per row);
 *   half or wider stays as is.
 * - Wider: exactly the given span.
 *
 * The actual `grid-column` rules live in `styles.scss` (`.grid-span`)
 * — a directive has no stylesheet of its own, and an inline style
 * binding couldn't change per breakpoint. This only sets the custom
 * properties they read.
 *
 * Usage: <app-card appGridSpan="4">...</app-card>
 */
@Directive({
  selector: '[appGridSpan]',
  host: {
    class: 'grid-span',
    '[style.--grid-span]': 'span()',
    '[style.--grid-span-tablet]': 'tabletSpan()',
  },
})
export class GridSpan {
  readonly span = input.required<number>({ alias: 'appGridSpan' });

  protected readonly tabletSpan = computed(() => Math.max(this.span(), 6));
}

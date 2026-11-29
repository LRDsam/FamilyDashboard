import { Component } from '@angular/core';

@Component({
  selector: 'app-grid',
  template: ` <ng-content /> `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: var(--space-4);
      width: 100%;
    }

    // Keep in sync with MOBILE_MEDIA_QUERY.
    @media (max-width: 767.98px) {
      :host {
        gap: var(--space-3);
      }
    }
  `,
})
export class Grid {}

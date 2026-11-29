import { Component, input, output } from '@angular/core';
import { CalendarEvent } from '../calendar-event.model';

export interface CalendarDay {
  readonly date: Date;
  readonly isCurrentMonth: boolean;
  readonly events: CalendarEvent[];
}

const WEEKDAY_LABELS = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

/**
 * Dumb month-grid layout: seven columns (days), as many rows as the
 * caller hands it full weeks for. Doesn't know anything about
 * "months" or dates outside what it's given — the Calendar page
 * decides the visible range (including the padding days from the
 * previous/next month needed to fill whole weeks) and loads the
 * events; this component just lays out whatever [days] it receives.
 *
 * Clicking a day (anywhere except an event itself) emits (dayClick)
 * with that day's date — e.g. to open the "new event" form
 * pre-filled with that date. Clicking an event stops that from
 * firing; there's no per-event click behavior yet.
 *
 * Set [compact]="true" for a phone-sized screen: there's no room for
 * event text in a seventh of a phone's width, so each day then shows
 * just its number plus a dot per event (an accessible label spells
 * out the date and number of events), and [selectedDate] is
 * highlighted — the Calendar page lists that day's events below the
 * grid instead.
 *
 * Usage: <app-month-grid [days]="gridDays()" (dayClick)="onDayClick($event)" />
 * Compact: <app-month-grid [days]="gridDays()" [compact]="true" [selectedDate]="selected()" (dayClick)="..." />
 */
@Component({
  selector: 'app-month-grid',
  template: `
    <div class="weekday-header" [class.compact]="compact()">
      @for (label of weekdayLabels; track label) {
        <div class="weekday">{{ label }}</div>
      }
    </div>
    <div class="grid" [class.compact]="compact()">
      @for (day of days(); track day.date.getTime()) {
        @if (compact()) {
          <button
            type="button"
            class="day"
            [class.outside-month]="!day.isCurrentMonth"
            [class.selected]="isSelected(day.date)"
            [attr.aria-pressed]="isSelected(day.date)"
            [attr.aria-label]="compactLabel(day)"
            (click)="dayClick.emit(day.date)"
          >
            <span class="day-number" aria-hidden="true">{{ day.date.getDate() }}</span>
            <span class="dots" aria-hidden="true">
              @for (event of day.events.slice(0, maxDots); track event.id) {
                <span class="dot"></span>
              }
            </span>
          </button>
        } @else {
          <div
            class="day"
            [class.outside-month]="!day.isCurrentMonth"
            (click)="dayClick.emit(day.date)"
            (keydown.enter)="dayClick.emit(day.date)"
            tabindex="0"
            role="button"
          >
            <span class="day-number">{{ day.date.getDate() }}</span>
            <ul class="events">
              @for (event of day.events; track event.id) {
                <li class="event" [title]="event.title" (click)="$event.stopPropagation()">
                  <span class="event-time">{{ formatTime(event.startsAt) }}</span>
                  <span class="event-title">{{ event.title }}</span>
                  <span class="event-initials">({{ initials(event) }})</span>
                </li>
              }
            </ul>
          </div>
        }
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .weekday-header,
    .grid {
      display: grid;
      // minmax(0, …) rather than plain 1fr (= minmax(auto, 1fr)): a
      // day with a long event would otherwise widen its own column,
      // leaving the columns uneven and the grid wider than the page.
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    .weekday-header {
      // Same box model as .grid below (border + 1px gap) even though
      // it has neither visually — otherwise its 7 columns compute to
      // a slightly different width than the day columns beneath them
      // (the border + 6 gaps there eat ~8px the header doesn't
      // account for) and the weekday labels drift out of alignment.
      gap: 1px;
      border: 1px solid transparent;
      margin-bottom: var(--space-2);
    }

    .weekday {
      padding: var(--space-1) var(--space-2);
      color: var(--color-text-muted);
      font-size: 0.8125rem;
      font-weight: 600;
      text-align: center;
    }

    .grid {
      gap: 1px;
      background: var(--color-border);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .day {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      min-height: 6rem;
      padding: 0.375rem;
      background: var(--color-surface);
      cursor: pointer;
    }

    .day:hover {
      background: var(--color-surface-muted);
    }

    .day:focus-visible {
      outline: 2px solid var(--color-focus-ring);
      outline-offset: -2px;
    }

    .day.outside-month {
      background: var(--color-surface-muted);
    }

    .day.outside-month .day-number {
      color: var(--color-text-faint);
    }

    .day-number {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--color-text);
    }

    .events {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .event {
      display: flex;
      gap: var(--space-1);
      overflow: hidden;
      padding: 0.0625rem var(--space-1);
      border-radius: var(--radius-sm);
      background: var(--color-info-bg);
      color: var(--color-info-text);
      font-size: 0.75rem;
      white-space: nowrap;
    }

    .event-time {
      flex-shrink: 0;
      font-weight: 600;
    }

    .event-title {
      // min-width: 0 so this can actually shrink below its text's
      // natural width — a flex item's automatic minimum is its
      // content size otherwise, which can push .event (and this
      // whole grid) wider than its container for a long title.
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .event-initials {
      flex-shrink: 0;
      color: var(--color-info);
    }

    // --- Compact (phone) variant ------------------------------------
    .grid.compact .day {
      align-items: center;
      min-height: 3rem;
      padding: var(--space-1) 0;
      border: none;
      border-radius: 0;
      font: inherit;
      color: inherit;
    }

    .grid.compact .day-number {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 50%;
      font-size: 0.875rem;
    }

    .grid.compact .day.selected .day-number {
      background: var(--color-primary);
      color: var(--color-text-on-dark);
    }

    .dots {
      display: flex;
      gap: 0.1875rem;
      height: 0.375rem;
    }

    .dot {
      width: 0.375rem;
      height: 0.375rem;
      border-radius: 50%;
      background: var(--color-info);
    }

    .weekday-header.compact .weekday {
      padding-inline: 0;
    }
  `,
})
export class MonthGrid {
  readonly days = input.required<CalendarDay[]>();
  /** Phone layout: dots instead of event text, see the class docs. */
  readonly compact = input(false);
  /** Highlighted day in the compact layout. */
  readonly selectedDate = input<Date>();
  readonly dayClick = output<Date>();

  protected readonly weekdayLabels = WEEKDAY_LABELS;
  /** More dots than this don't fit in a phone-width day cell. */
  protected readonly maxDots = 3;

  protected isSelected(date: Date): boolean {
    const selected = this.selectedDate();
    return !!selected && selected.toDateString() === date.toDateString();
  }

  protected compactLabel(day: CalendarDay): string {
    const date = day.date.toLocaleDateString('nl-NL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const count = day.events.length;
    if (count === 0) {
      return `${date}, geen afspraken`;
    }
    return `${date}, ${count} ${count === 1 ? 'afspraak' : 'afspraken'}`;
  }

  protected formatTime(startsAt: string): string {
    const date = new Date(startsAt);
    return date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  }

  protected initials(event: CalendarEvent): string {
    return `${event.createdByUserFirstName.charAt(0)}${event.createdByUserLastName.charAt(0)}`.toUpperCase();
  }
}

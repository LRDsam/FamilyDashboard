import { Component, computed, input, output } from '@angular/core';
import { SectionHeader } from '../../../shared/section-header/section-header';
import { CalendarEvent } from '../calendar-event.model';

/**
 * Readable list of one day's events — used below the compact
 * (phone) month grid, where the grid itself only has room for dots.
 * The header's "+" adds an event on this day.
 *
 * Usage: <app-day-events [date]="selectedDate()" [events]="selectedDayEvents()" (add)="onAdd()" />
 */
@Component({
  selector: 'app-day-events',
  imports: [SectionHeader],
  template: `
    <app-section-header
      level="2"
      [title]="dateLabel()"
      [addButtonLabel]="'Afspraak toevoegen op ' + dateLabel()"
      (add)="add.emit()"
    />

    @if (events().length === 0) {
      <p class="empty">Geen afspraken op deze dag.</p>
    } @else {
      <ul>
        @for (event of events(); track event.id) {
          <li>
            <span class="time">{{ formatTime(event.startsAt) }}</span>
            <div class="details">
              <span class="title">{{ event.title }}</span>
              @if (event.description) {
                <span class="description">{{ event.description }}</span>
              }
              <span class="owner"
                >{{ event.createdByUserFirstName }} {{ event.createdByUserLastName }}</span
              >
            </div>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-top: var(--space-4);
    }

    .empty {
      margin: 0;
      color: var(--color-text-muted);
    }

    ul {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-3);
      border: 1px solid var(--color-border);
      border-left: 4px solid var(--color-info);
      border-radius: var(--radius-md);
      background: var(--color-surface);
    }

    .time {
      flex-shrink: 0;
      font-weight: 600;
      color: var(--color-info-text);
    }

    .details {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 0.125rem;
    }

    .title {
      font-weight: 600;
      color: var(--color-text-strong);
      overflow-wrap: anywhere;
    }

    .description {
      color: var(--color-text-subtle);
      white-space: pre-line;
      overflow-wrap: anywhere;
    }

    .owner {
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }
  `,
})
export class DayEvents {
  readonly date = input.required<Date>();
  readonly events = input.required<CalendarEvent[]>();
  readonly add = output<void>();

  protected readonly dateLabel = computed(() =>
    this.date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }),
  );

  protected formatTime(startsAt: string): string {
    return new Date(startsAt).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  }
}

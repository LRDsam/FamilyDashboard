import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Button } from '../../shared/button/button';
import { SectionHeader } from '../../shared/section-header/section-header';
import { CalendarEventFormModal } from './calendar-event-form-modal/calendar-event-form-modal';
import { CalendarEvent, CreateCalendarEventRequest } from './calendar-event.model';
import { CalendarEventService } from './calendar-event.service';
import { CalendarDay, MonthGrid } from './month-grid/month-grid';
import { DayEvents } from './day-events/day-events';
import { ViewportService } from '../../shared/viewport/viewport.service';

function firstOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function lastOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

// JS Date.getDay() is 0 (Sunday) .. 6 (Saturday). We lay the grid out
// Monday-first (the Dutch convention), so this converts to 1 (Monday)
// .. 7 (Sunday).
function isoWeekday(date: Date): number {
  return ((date.getDay() + 6) % 7) + 1;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Builds the full-weeks grid for the month containing `viewedMonth`:
 * padded at both ends with days from the previous/next month so
 * every row is a complete Monday-to-Sunday week, then slots each
 * event into the day it starts on.
 */
function buildGridDays(viewedMonth: Date, events: CalendarEvent[]): CalendarDay[] {
  const monthStart = firstOfMonth(viewedMonth);
  const monthEnd = lastOfMonth(viewedMonth);

  const gridStart = addDays(monthStart, -(isoWeekday(monthStart) - 1));
  const gridEnd = addDays(monthEnd, 7 - isoWeekday(monthEnd));

  const days: CalendarDay[] = [];
  for (let date = gridStart; date <= gridEnd; date = addDays(date, 1)) {
    days.push({
      date,
      isCurrentMonth: date >= monthStart && date <= monthEnd,
      events: events
        .filter((event) => isSameDay(new Date(event.startsAt), date))
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    });
  }

  return days;
}

@Component({
  selector: 'app-calendar',
  imports: [SectionHeader, Button, MonthGrid, DayEvents, CalendarEventFormModal],
  template: `
    <app-section-header
      title="Agenda"
      addButtonLabel="Nieuw agendapunt toevoegen"
      (add)="onAddClick()"
    >
      <div class="month-nav">
        <app-button label="‹ Vorige" (buttonClick)="onPreviousMonth()" />
        <span class="month-label">{{ monthLabel() }}</span>
        <app-button label="Volgende ›" (buttonClick)="onNextMonth()" />
      </div>
    </app-section-header>

    <app-month-grid
      [days]="gridDays()"
      [compact]="isMobile()"
      [selectedDate]="selectedDate()"
      (dayClick)="onDayClick($event)"
    />

    @if (isMobile()) {
      <app-day-events
        [date]="selectedDate()"
        [events]="selectedDayEvents()"
        (add)="onDayClick(selectedDate(), true)"
      />
    }

    <app-calendar-event-form-modal
      [(open)]="isAddModalOpen"
      [initialDate]="clickedDate()"
      (submitEvent)="onCreate($event)"
    />
  `,
  styles: `
    :host {
      display: block;
    }

    .month-nav {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .month-label {
      min-width: 9rem;
      font-weight: 600;
      text-align: center;
      text-transform: capitalize;
    }

    // Keep in sync with MOBILE_MEDIA_QUERY. The title, month nav and
    // "+" don't fit on one phone-width row: the nav moves to a full
    // row of its own below the title + "+" (it's a flex item of
    // SectionHeader's host, so \`order\` works on it).
    @media (max-width: 767.98px) {
      .month-nav {
        order: 1;
        flex-basis: 100%;
        justify-content: space-between;
      }

      .month-label {
        min-width: 0;
      }
    }
  `,
})
export class Calendar implements OnInit {
  private readonly calendarEventService = inject(CalendarEventService);
  protected readonly isMobile = inject(ViewportService).isMobile;

  protected readonly viewedMonth = signal(firstOfMonth(new Date()));
  protected readonly events = signal<CalendarEvent[]>([]);
  protected readonly isAddModalOpen = signal(false);
  protected readonly clickedDate = signal<Date | undefined>(undefined);
  /** Day whose events are listed below the compact (phone) grid. */
  protected readonly selectedDate = signal(startOfDay(new Date()));

  protected readonly gridDays = computed(() => buildGridDays(this.viewedMonth(), this.events()));

  protected readonly selectedDayEvents = computed(
    () => this.gridDays().find((day) => isSameDay(day.date, this.selectedDate()))?.events ?? [],
  );

  protected readonly monthLabel = computed(() =>
    this.viewedMonth().toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }),
  );

  ngOnInit(): void {
    this.loadEvents();
  }

  protected onPreviousMonth(): void {
    this.showMonth(addMonths(this.viewedMonth(), -1));
  }

  protected onNextMonth(): void {
    this.showMonth(addMonths(this.viewedMonth(), 1));
  }

  protected onAddClick(): void {
    this.clickedDate.set(undefined);
    this.isAddModalOpen.set(true);
  }

  /**
   * Desktop: a day click opens the "new event" form for that day.
   * Phone: it selects the day instead (its events are listed below
   * the grid), since that's the only way to read them there — the
   * day list's own "+" then opens the form (`openForm`).
   */
  protected onDayClick(date: Date, openForm = !this.isMobile()): void {
    if (openForm) {
      this.clickedDate.set(date);
      this.isAddModalOpen.set(true);
      return;
    }

    this.selectedDate.set(date);
    // A padding day from the previous/next month: follow it there.
    if (date.getMonth() !== this.viewedMonth().getMonth()) {
      this.viewedMonth.set(firstOfMonth(date));
      this.loadEvents();
    }
  }

  protected onCreate(request: CreateCalendarEventRequest): void {
    this.calendarEventService.create(request).subscribe(() => this.loadEvents());
  }

  /** Switches months, keeping a sensible day selected: today if it's in that month, else the 1st. */
  private showMonth(month: Date): void {
    this.viewedMonth.set(month);
    const today = new Date();
    this.selectedDate.set(isSameDay(firstOfMonth(today), month) ? startOfDay(today) : month);
    this.loadEvents();
  }

  private loadEvents(): void {
    const monthStart = firstOfMonth(this.viewedMonth());
    const monthEnd = lastOfMonth(this.viewedMonth());

    // Load the padding days too, not just the month itself — those
    // days are visible in the grid and could have events on them.
    const from = addDays(monthStart, -(isoWeekday(monthStart) - 1));
    const to = addDays(addDays(monthEnd, 7 - isoWeekday(monthEnd)), 1);

    this.calendarEventService.getAll(from, to).subscribe((events) => this.events.set(events));
  }
}

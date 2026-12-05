import { Component, input, output } from '@angular/core';
import type { Verse } from '../models/book';

@Component({
  selector: 'app-scripture-carousel',
  standalone: true,
  template: `
    <section
      class="verse-section"
      (focusin)="paused.emit(true)"
      (focusout)="paused.emit(false)"
      aria-label="Versículo para acompañar tu lectura"
      aria-live="polite"
    >
      <span class="verse-ornament verse-ornament-left">✳</span>
      <div class="verse-content">
        <span class="verse-kicker">UNA PAUSA, UNA PALABRA, UN RESPIRO</span>
        <blockquote>“{{ verse().text }}”</blockquote>
        <cite>{{ verse().reference }} <span>·</span> Reina-Valera 1909</cite
        ><a
          href="https://open.bible/bibles/reina-valera-1909"
          target="_blank"
          rel="noopener noreferrer"
          class="verse-source"
          >Traducción de dominio público ↗</a
        >
        <div class="verse-controls">
          <button (click)="previous.emit()" aria-label="Versículo anterior">←</button
          ><span>{{ index() }} / {{ total() }}</span
          ><button (click)="next.emit()" aria-label="Versículo siguiente">→</button>
        </div>
      </div>
      <span class="verse-ornament verse-ornament-right">✧</span>
    </section>
  `,
})
export class ScriptureCarouselComponent {
  readonly verse = input.required<Verse>();
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  readonly paused = output<boolean>();
  readonly previous = output<void>();
  readonly next = output<void>();
}

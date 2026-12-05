import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Book, CatalogMode, ReadingStatus } from '../models/book';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [FormsModule],
  template: `
    <article class="book-card">
      <div class="book-cover" [style.--cover-accent]="book().accent">
        <img
          [src]="coverUrl(book())"
          [alt]="'Portada de ' + book().title"
          loading="lazy"
          (error)="$any($event.target).style.display = 'none'"
        />
        <div class="cover-fallback">
          {{ book().title }}<small>{{ book().author }}</small>
        </div>
        @if (book().discount) {
          <span class="discount-badge">-{{ book().discount }}%</span>
        } @else if (book().tag) {
          <span class="tag-badge">{{ book().tag }}</span>
        }
        <button
          class="favorite-button"
          [class.is-favorite]="favorite()"
          [attr.aria-label]="favorite() ? 'Quitar de favoritos' : 'Añadir a favoritos'"
          (click)="favoriteToggle.emit(book())"
        >
          {{ favorite() ? '♥' : '♡' }}
        </button>
        <button
          class="more-button"
          [attr.aria-label]="'Más información sobre ' + book().title"
          (click)="showDetails.emit(book())"
        >
          ···
        </button>
      </div>
      <div class="book-info">
        <span class="book-genre">{{ book().genre }}</span>
        <h3>{{ book().title }}</h3>
        <p class="book-author">{{ book().author }}</p>
        <div class="book-rating"><span>★★★★★</span> {{ book().rating }}</div>
        <div class="book-bottom">
          <div class="book-price">
            @if (book().discount) {
              <del>{{ formatPrice(book().price) }}</del>
            }
            <b>{{ formatPrice(finalPrice(book())) }}</b>
          </div>
          <button
            class="add-button"
            [attr.aria-label]="'Añadir ' + book().title + ' al carrito'"
            (click)="addToCart.emit(book())"
          >
            +
          </button>
        </div>
        @if (catalogMode() === 'library') {
          <div class="reading-status">
            <label [attr.for]="'status-' + book().id">Mi lectura</label
            ><select
              [id]="'status-' + book().id"
              [ngModel]="readingStatus()"
              (ngModelChange)="statusChange.emit({ id: book().id, status: $event })"
            >
              <option>Por leer</option>
              <option>Leyendo</option>
              <option>Leído</option></select
            ><button (click)="removeFromLibrary.emit(book().id)">Quitar</button>
          </div>
        }
      </div>
    </article>
  `,
})
export class BookCardComponent {
  readonly book = input.required<Book>();
  readonly favorite = input(false);
  readonly inLibrary = input(false);
  readonly catalogMode = input<CatalogMode>('all');
  readonly readingStatus = input<ReadingStatus>('Por leer');
  readonly favoriteToggle = output<Book>();
  readonly showDetails = output<Book>();
  readonly addToCart = output<Book>();
  readonly statusChange = output<{ id: number; status: ReadingStatus }>();
  readonly removeFromLibrary = output<number>();
  coverUrl(book: Book): string {
    return book.coverId
      ? `https://covers.openlibrary.org/b/id/${book.coverId}-L.jpg`
      : `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`;
  }
  finalPrice(book: Book): number {
    return book.price * (1 - (book.discount ?? 0) / 100);
  }
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }
}

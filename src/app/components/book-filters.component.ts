import { Component, HostListener, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-book-filters',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="catalog-tools" (click)="$event.stopPropagation()">
      <label class="search-box"
        ><span class="search-glyph" aria-hidden="true"></span
        ><input
          aria-label="Buscar libros"
          placeholder="Busca por título, autor o género..."
          [ngModel]="search()"
          (ngModelChange)="searchChange.emit($event)"
      /></label>
      <div class="filter-dropdown" [class.is-open]="openMenu() === 'genre'">
        <span class="filter-dropdown-label">Género</span
        ><button
          type="button"
          class="filter-button"
          aria-label="Elegir género"
          aria-haspopup="listbox"
          [attr.aria-expanded]="openMenu() === 'genre'"
          (click)="toggle('genre')"
        >
          <span>{{ genre() }}</span><span class="filter-chevron" aria-hidden="true"></span>
        </button>
        @if (openMenu() === 'genre') {
          <div class="filter-options" role="listbox" aria-label="Géneros">
            @for (item of genres(); track item) {
              <button
                type="button"
                role="option"
                [attr.aria-selected]="genre() === item"
                [class.is-selected]="genre() === item"
                (click)="genreChange.emit(item); close()"
              >
                {{ item }}
              </button>
            }
          </div>
        }
      </div>
      <div class="filter-dropdown author-filter" [class.is-open]="openMenu() === 'author'">
        <span class="filter-dropdown-label">Autor</span
        ><button
          type="button"
          class="filter-button"
          aria-label="Elegir autor"
          aria-haspopup="listbox"
          [attr.aria-expanded]="openMenu() === 'author'"
          (click)="toggle('author')"
        >
          <span>{{ author() }}</span><span class="filter-chevron" aria-hidden="true"></span>
        </button>
        @if (openMenu() === 'author') {
          <div class="filter-options" role="listbox" aria-label="Autores">
            <input
              class="author-search"
              aria-label="Buscar autor"
              placeholder="Buscar autor..."
              [ngModel]="authorQuery()"
              (ngModelChange)="authorQuery.set($event)"
            />
            @for (item of filteredAuthors(); track item) {
              <button
                type="button"
                role="option"
                [attr.aria-selected]="author() === item"
                [class.is-selected]="author() === item"
                (click)="authorChange.emit(item); close()"
              >
                {{ item }}
              </button>
            }
          </div>
        }
      </div>
      <div class="filter-dropdown sort-select" [class.is-open]="openMenu() === 'sort'">
        <span class="filter-dropdown-label">Ordenar</span
        ><button
          type="button"
          class="filter-button"
          aria-label="Ordenar libros"
          aria-haspopup="listbox"
          [attr.aria-expanded]="openMenu() === 'sort'"
          (click)="toggle('sort')"
        >
          <span>{{ sortLabel() }}</span><span class="filter-chevron" aria-hidden="true"></span>
        </button>
        @if (openMenu() === 'sort') {
          <div class="filter-options" role="listbox" aria-label="Orden de libros">
            <button type="button" role="option" (click)="sortChange.emit('destacados'); close()">
              Destacados</button
            ><button type="button" role="option" (click)="sortChange.emit('precio-asc'); close()">
              Precio: menor a mayor</button
            ><button type="button" role="option" (click)="sortChange.emit('precio-desc'); close()">
              Precio: mayor a menor
            </button>
          </div>
        }
      </div>
      <label class="offers-toggle"
        ><input
          type="checkbox"
          [checked]="offers()"
          (change)="offersChange.emit($any($event.target).checked)"
        /><span class="toggle-visual"></span><span>En oferta</span></label
      >
      <button class="clear-filters" (click)="clear.emit()" [disabled]="!hasFilters()">
        Limpiar
      </button>
    </div>
  `,
  styleUrl: './book-filters.component.css',
})
export class BookFiltersComponent {
  readonly search = input('');
  readonly genre = input('Todos');
  readonly author = input('Todos');
  readonly sort = input('destacados');
  readonly offers = input(false);
  readonly genres = input<string[]>([]);
  readonly authors = input<string[]>([]);
  readonly hasFilters = input(false);
  readonly searchChange = output<string>();
  readonly genreChange = output<string>();
  readonly authorChange = output<string>();
  readonly sortChange = output<string>();
  readonly offersChange = output<boolean>();
  readonly clear = output<void>();
  readonly openMenu = signal<'genre' | 'author' | 'sort' | null>(null);
  readonly authorQuery = signal('');
  readonly filteredAuthors = () => {
    const q = this.authorQuery().trim().toLocaleLowerCase('es');
    return this.authors().filter((item) => !q || item.toLocaleLowerCase('es').includes(q));
  };
  readonly sortLabel = () =>
    this.sort() === 'destacados'
      ? 'Destacados'
      : this.sort() === 'precio-asc'
        ? 'Precio: menor a mayor'
        : 'Precio: mayor a menor';
  toggle(menu: 'genre' | 'author' | 'sort'): void {
    this.openMenu.update((current) => (current === menu ? null : menu));
    if (menu === 'author') this.authorQuery.set('');
  }
  close(): void {
    this.openMenu.set(null);
  }
  @HostListener('document:click') closeOnOutsideClick(): void {
    this.close();
  }
  @HostListener('document:keydown.escape') closeOnEscape(): void {
    this.close();
  }
}

import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BookFiltersComponent } from './components/book-filters.component';
import { BookCardComponent } from './components/book-card.component';
import { ScriptureCarouselComponent } from './components/scripture-carousel.component';
import { SettingsDialogComponent } from './components/settings-dialog.component';
import { onlineBooks } from './data/catalog-data';
import { featuredBooks } from './data/featured-books';
import type { Book, CartItem, CatalogMode, ReadingItem, ReadingStatus, Verse } from './models/book';
import { StorePersistenceService } from './services/store-persistence.service';

@Component({
  imports: [
    FormsModule,
    BookFiltersComponent,
    BookCardComponent,
    ScriptureCarouselComponent,
    SettingsDialogComponent,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App implements OnInit, OnDestroy {
  private readonly persistence = inject(StorePersistenceService);
  readonly books: Book[] = [
    ...featuredBooks,
    ...onlineBooks
      .filter(
        (entry) =>
          !featuredBooks.some(
            (book) => book.title.toLocaleLowerCase() === entry.title.toLocaleLowerCase(),
          ),
      )
      .map((entry, index): Book => {
        const id = index + 13;
        const accents = [
          '#e9c8d3',
          '#c9d7e8',
          '#d6c9e6',
          '#ead9bb',
          '#cbdccf',
          '#e8c9bd',
          '#ccd6e6',
          '#e5d5e9',
        ];
        const genreLabels: Record<string, string> = {
          Fantasía: 'Fantasía',
          'Ciencia ficción': 'Ciencia ficción',
          Clásicos: 'Clásicos',
          Biografía: 'Biografía',
          Psicología: 'Psicología',
          Romance: 'Romance',
          Misterio: 'Misterio',
          Terror: 'Terror',
          Juvenil: 'Juvenil',
          Poesía: 'Poesía',
          Historia: 'Historia',
          Aventuras: 'Aventuras',
          Literatura: 'Literatura',
          Suspenso: 'Suspenso',
        };
        return {
          id,
          title: entry.title,
          author: entry.author,
          isbn: entry.isbn,
          coverId: entry.coverId,
          genre: genreLabels[entry.genre] ?? entry.genre,
          price: 14 + ((id * 7) % 19),
          discount: id % 9 === 0 ? 15 : undefined,
          rating: (4.2 + (id % 8) / 10).toFixed(1),
          pages: 180 + ((id * 37) % 380),
          year: entry.year,
          description: entry.description,
          authorBio: entry.authorBio,
          accent: accents[id % accents.length],
          tag: id % 13 === 0 ? 'Descubrimiento' : undefined,
        };
      }),
  ];

  readonly search = signal('');
  readonly selectedGenre = signal('Todos');
  readonly selectedAuthor = signal('Todos');
  readonly sortBy = signal('destacados');
  readonly offersOnly = signal(false);
  readonly catalogMode = signal<CatalogMode>('all');
  readonly currentPage = signal(1);
  readonly pageSize = 20;
  readonly selectedBook = signal<Book | null>(null);
  readonly cartOpen = signal(false);
  readonly cartNoticeBook = signal<Book | null>(null);
  readonly cart = signal<CartItem[]>(this.persistence.loadCart());
  readonly menuOpen = signal(true);
  readonly loginOpen = signal(false);
  readonly logoHintVisible = signal(false);
  readonly profileOpen = signal(false);
  readonly settingsOpen = signal(false);
  readonly favoriteIds = signal<number[]>(
    this.persistence.loadNumberList('entre-paginas-favorites'),
  );
  readonly readingList = signal<ReadingItem[]>(this.persistence.loadReadingList());
  readonly profileName = signal(this.persistence.loadProfile());
  readonly profileDraft = signal(this.profileName());
  readonly sessionActive = signal(this.persistence.loadSession());
  readonly loginUsername = signal('');
  readonly loginPassword = signal('');
  readonly loginError = signal(false);
  readonly highContrast = signal(this.persistence.loadPreference('entre-paginas-contrast', false));
  readonly darkMode = signal(this.persistence.loadPreference('entre-paginas-dark-mode', false));
  readonly reduceMotion = signal(
    this.persistence.loadPreference('entre-paginas-reduced-motion', false),
  );
  readonly versePaused = signal(false);
  readonly activeVerseIndex = signal(0);
  private verseTimer: number | undefined;
  private logoHintTimer: number | undefined;
  readonly verses: Verse[] = [
    { text: 'Jehová es mi pastor; nada me faltará.', reference: 'Salmo 23:1' },
    { text: 'Apártate del mal, y haz el bien; busca la paz, y síguela.', reference: 'Salmo 34:14' },
    {
      text: 'Mas el fruto del Espíritu es: caridad, gozo, paz, tolerancia, benignidad, bondad, fe.',
      reference: 'Gálatas 5:22',
    },
    {
      text: 'Y la paz de Dios, que sobrepuja todo entendimiento, guardará vuestros corazones y vuestros entendimientos en Cristo Jesús.',
      reference: 'Filipenses 4:7',
    },
    {
      text: 'Dios es nuestro amparo y fortaleza, Nuestro pronto auxilio en las tribulaciones.',
      reference: 'Salmo 46:1',
    },
    {
      text: 'Venid á mí todos los que estáis trabajados y cargados, que yo os haré descansar.',
      reference: 'Mateo 11:28',
    },
    {
      text: 'Mira que te mando que te esfuerces y seas valiente: no temas ni desmayes, porque Jehová tu Dios será contigo en donde quiera que fueres.',
      reference: 'Josué 1:9',
    },
    {
      text: 'No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo: siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.',
      reference: 'Isaías 41:10',
    },
    {
      text: 'Enseñándoles que guarden todas las cosas que os he mandado: y he aquí, yo estoy con vosotros todos los días, hasta el fin del mundo. Amén.',
      reference: 'Mateo 28:20',
    },
  ];
  readonly bestsellerIds = [1, 2, 3, 4, 10];
  readonly bestsellers = computed(() =>
    this.bestsellerIds.map((id) => this.books.find((book) => book.id === id)!).filter(Boolean),
  );
  readonly genres = [
    'Todos',
    ...new Set(this.books.map((book) => book.genre).sort((a, b) => a.localeCompare(b, 'es'))),
  ];
  readonly authors = [
    'Todos',
    ...new Set(this.books.map((book) => book.author).sort((a, b) => a.localeCompare(b, 'es'))),
  ];
  readonly filteredBooks = computed(() => {
    const query = this.search().trim().toLocaleLowerCase('es');
    const matches = this.books.filter(
      (book) =>
        (!query ||
          `${book.title} ${book.author} ${book.genre}`.toLocaleLowerCase('es').includes(query)) &&
        (this.selectedGenre() === 'Todos' || book.genre === this.selectedGenre()) &&
        (this.selectedAuthor() === 'Todos' || book.author === this.selectedAuthor()) &&
        (!this.offersOnly() || !!book.discount) &&
        (this.catalogMode() !== 'favorites' || this.favoriteIds().includes(book.id)) &&
        (this.catalogMode() !== 'library' ||
          this.readingList().some((item) => item.id === book.id)),
    );
    return this.sortBy() === 'precio-asc'
      ? [...matches].sort((a, b) => this.finalPrice(a) - this.finalPrice(b))
      : this.sortBy() === 'precio-desc'
        ? [...matches].sort((a, b) => this.finalPrice(b) - this.finalPrice(a))
        : matches;
  });
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredBooks().length / this.pageSize)),
  );
  readonly visibleBooks = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredBooks().slice(start, start + this.pageSize);
  });
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );
  readonly currentVerse = computed(() => this.verses[this.activeVerseIndex()]);
  readonly cartBooks = computed(() =>
    this.cart()
      .map((item) => ({
        book: this.books.find((book) => book.id === item.id)!,
        quantity: item.quantity,
      }))
      .filter((item) => item.book),
  );
  readonly cartCount = computed(() => this.cart().reduce((sum, item) => sum + item.quantity, 0));
  readonly cartTotal = computed(() =>
    this.cartBooks().reduce((sum, item) => sum + this.finalPrice(item.book) * item.quantity, 0),
  );

  ngOnInit(): void {
    this.startVerseRotation();
    // La ayuda del logo se muestra una vez por pestaña y desaparece sola.
    try {
      if (sessionStorage.getItem('entre-paginas-logo-hint') !== 'shown') {
        sessionStorage.setItem('entre-paginas-logo-hint', 'shown');
        this.logoHintVisible.set(true);
        this.logoHintTimer = window.setTimeout(() => this.logoHintVisible.set(false), 5000);
      }
    } catch {
      this.logoHintVisible.set(true);
      this.logoHintTimer = window.setTimeout(() => this.logoHintVisible.set(false), 5000);
    }
  }
  ngOnDestroy(): void {
    this.stopVerseRotation();
    if (this.logoHintTimer) window.clearTimeout(this.logoHintTimer);
  }

  finalPrice(book: Book): number {
    return book.price * (1 - (book.discount ?? 0) / 100);
  }
  coverUrl(book: Book): string {
    return book.coverId
      ? `https://covers.openlibrary.org/b/id/${book.coverId}-L.jpg`
      : `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`;
  }
  setSearch(value: string): void {
    this.search.set(value);
    this.currentPage.set(1);
  }
  setGenre(value: string): void {
    this.selectedGenre.set(value);
    this.currentPage.set(1);
  }
  setAuthor(value: string): void {
    this.selectedAuthor.set(value);
    this.currentPage.set(1);
  }
  setSort(value: string): void {
    this.sortBy.set(value);
    this.currentPage.set(1);
  }
  setOffersOnly(value: boolean): void {
    this.offersOnly.set(value);
    this.currentPage.set(1);
  }
  setPage(page: number): void {
    const nextPage = Math.min(Math.max(1, page), this.totalPages());
    if (nextPage === this.currentPage()) return;
    this.currentPage.set(nextPage);
    this.scrollToCatalog();
  }
  hasActiveFilters(): boolean {
    return (
      !!this.search() ||
      this.selectedGenre() !== 'Todos' ||
      this.selectedAuthor() !== 'Todos' ||
      this.offersOnly() ||
      this.sortBy() !== 'destacados' ||
      this.catalogMode() !== 'all'
    );
  }
  resetFilters(): void {
    this.search.set('');
    this.selectedGenre.set('Todos');
    this.selectedAuthor.set('Todos');
    this.sortBy.set('destacados');
    this.offersOnly.set(false);
    this.catalogMode.set('all');
    this.currentPage.set(1);
  }
  selectCatalog(mode: CatalogMode): void {
    this.catalogMode.set(mode);
    this.search.set('');
    this.selectedGenre.set('Todos');
    this.selectedAuthor.set('Todos');
    this.offersOnly.set(false);
    this.setPage(1);
    this.scrollToCatalog();
  }
  selectCategory(genre: string): void {
    this.catalogMode.set('all');
    this.setGenre(genre);
    this.scrollToCatalog();
  }
  toggleFavorite(book: Book): void {
    const exists = this.favoriteIds().includes(book.id);
    this.favoriteIds.update((ids) =>
      exists ? ids.filter((id) => id !== book.id) : [...ids, book.id],
    );
    this.persistence.save('entre-paginas-favorites', this.favoriteIds());
    this.currentPage.set(1);
  }
  isFavorite(book: Book): boolean {
    return this.favoriteIds().includes(book.id);
  }
  isInLibrary(book: Book): boolean {
    return this.readingList().some((item) => item.id === book.id);
  }
  addToLibrary(book: Book): void {
    if (!this.readingList().some((item) => item.id === book.id)) {
      this.readingList.update((items) => [...items, { id: book.id, status: 'Por leer' }]);
      this.persistence.save('entre-paginas-library', this.readingList());
    }
  }
  removeFromLibrary(id: number): void {
    this.readingList.update((items) => items.filter((item) => item.id !== id));
    this.persistence.save('entre-paginas-library', this.readingList());
    this.currentPage.set(1);
  }
  readingStatus(id: number): ReadingStatus {
    return this.readingList().find((item) => item.id === id)?.status ?? 'Por leer';
  }
  setReadingStatus(id: number, status: ReadingStatus): void {
    this.readingList.update((items) =>
      items.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    this.persistence.save('entre-paginas-library', this.readingList());
  }
  nextVerse(): void {
    this.activeVerseIndex.update((index) => (index + 1) % this.verses.length);
  }
  previousVerse(): void {
    this.activeVerseIndex.update((index) => (index + this.verses.length - 1) % this.verses.length);
  }
  toggleHighContrast(enabled: boolean): void {
    this.highContrast.set(enabled);
    this.persistence.save('entre-paginas-contrast', enabled);
  }
  toggleDarkMode(enabled: boolean): void {
    this.darkMode.set(enabled);
    this.persistence.save('entre-paginas-dark-mode', enabled);
  }
  toggleReducedMotion(enabled: boolean): void {
    this.reduceMotion.set(enabled);
    this.persistence.save('entre-paginas-reduced-motion', enabled);
    this.startVerseRotation();
  }
  openProfile(): void {
    this.profileDraft.set(this.profileName());
    this.profileOpen.set(true);
  }
  saveProfile(): void {
    const name = this.profileDraft().trim();
    if (name) {
      this.profileName.set(name);
      this.sessionActive.set(true);
      this.persistence.save('entre-paginas-profile', name);
      this.persistence.saveSession(true);
      this.profileOpen.set(false);
    }
  }
  loginDemo(): void {
    const username = this.loginUsername().trim();
    const password = this.loginPassword();
    if (username && password.trim()) {
      this.profileName.set(username);
      this.profileDraft.set(username);
      this.persistence.save('entre-paginas-profile', username);
      this.persistence.saveSession(true);
      this.sessionActive.set(true);
      this.loginOpen.set(false);
      this.loginError.set(false);
      this.loginPassword.set('');
      return;
    }
    this.loginError.set(true);
  }
  closeDemoSession(): void {
    this.sessionActive.set(false);
    this.persistence.saveSession(false);
  }
  openSettings(): void {
    this.settingsOpen.set(true);
  }
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }
  handleGlobalKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.querySelector<HTMLInputElement>('.search-box input')?.focus();
    }
  }
  closeQuickSearch(): void {
    const active = document.activeElement;
    if (active instanceof HTMLInputElement && active.closest('.search-box')) active.blur();
  }
  addToCart(book: Book): void {
    this.cart.update((items) => {
      const existing = items.find((item) => item.id === book.id);
      return existing
        ? items.map((item) =>
            item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...items, { id: book.id, quantity: 1 }];
    });
    this.persistence.saveCart(this.cart());
    this.cartNoticeBook.set(book);
  }
  continueShopping(): void {
    this.cartNoticeBook.set(null);
  }
  goToCart(): void {
    this.cartNoticeBook.set(null);
    this.cartOpen.set(true);
  }
  changeQuantity(id: number, delta: number): void {
    this.cart.update((items) =>
      items
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
    this.persistence.saveCart(this.cart());
  }
  removeFromCart(id: number): void {
    this.cart.update((items) => items.filter((item) => item.id !== id));
    this.persistence.saveCart(this.cart());
  }
  private startVerseRotation(): void {
    this.stopVerseRotation();
    if (typeof window === 'undefined' || this.reduceMotion()) return;
    this.verseTimer = window.setInterval(() => {
      if (!this.versePaused()) this.nextVerse();
    }, 12_000);
  }
  private stopVerseRotation(): void {
    if (typeof window !== 'undefined' && this.verseTimer !== undefined)
      window.clearInterval(this.verseTimer);
    this.verseTimer = undefined;
  }
  private scrollToCatalog(): void {
    if (typeof document !== 'undefined')
      window.setTimeout(
        () =>
          document
            .getElementById('catalogo')
            ?.scrollIntoView?.({ behavior: this.reduceMotion() ? 'instant' : 'smooth' }),
        0,
      );
  }
}

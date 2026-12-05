import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { vi } from 'vitest';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('entre-paginas-session', 'true');
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should accept any non-empty username and password in the demo login', () => {
    sessionStorage.clear();
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    expect(app.sessionActive()).toBe(false);
    expect(fixture.nativeElement.querySelector('.login-screen')).toBeNull();
    expect(fixture.nativeElement.querySelector('.app-shell')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.welcome-greeting')?.textContent).toContain(
      'querido lector',
    );
    (fixture.nativeElement.querySelector('.header-login') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.login-overlay')).toBeTruthy();
    (fixture.nativeElement.querySelector('.login-card .close-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.login-overlay')).toBeNull();
    (fixture.nativeElement.querySelector('.header-login') as HTMLButtonElement).click();
    fixture.detectChanges();
    app.loginDemo();
    expect(app.loginError()).toBe(true);
    app.loginUsername.set('Brenda Raxique');
    app.loginPassword.set('mi-clave-de-prueba');
    app.loginDemo();
    fixture.detectChanges();
    expect(app.sessionActive()).toBe(true);
    expect(app.loginOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.welcome-greeting')?.textContent).toContain(
      'Bienvenido',
    );
    expect(fixture.nativeElement.querySelector('.welcome-greeting')?.textContent).toContain(
      'Brenda Raxique',
    );
    expect(fixture.nativeElement.querySelector('.header-login')?.textContent).toContain(
      'Brenda Raxique',
    );
    app.closeDemoSession();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.app-shell')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.welcome-greeting')?.textContent).toContain(
      'querido lector',
    );
  });

  it('should keep the brand toggle visible and open the left navigation on entry', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const toggle = fixture.nativeElement.querySelector('.brand-toggle') as HTMLButtonElement;
    expect(toggle.querySelector('img')?.getAttribute('src')).toBe('/heart-key-reference.jpeg');
    expect(fixture.nativeElement.querySelector('#site-menu')).toBeTruthy();
    const initialBox = toggle.getBoundingClientRect();
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#site-menu')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('.brand-toggle')).toBe(toggle);
    expect(toggle.getBoundingClientRect()).toEqual(initialBox);
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#site-menu')).toBeTruthy();
    (
      fixture.nativeElement.querySelector('#site-menu .menu-categories summary') as HTMLElement
    ).click();
    fixture.detectChanges();
    const fantasy = [...fixture.nativeElement.querySelectorAll('.category-list button')].find(
      (button: any) => button.textContent.trim() === 'Fantasía',
    ) as HTMLButtonElement;
    fantasy.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedGenre()).toBe('Fantasía');
    expect(fixture.nativeElement.querySelector('#site-menu')).toBeTruthy();
    toggle.click();
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.app-shell')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#site-menu')).toBeNull();
  });

  it('should keep the integrated sidebar in document flow and reflow content when toggled', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const shell = fixture.nativeElement.querySelector('.store-layout') as HTMLElement;
    const toggle = fixture.nativeElement.querySelector('.brand-toggle') as HTMLButtonElement;
    expect(shell.querySelector('.site-menu')).toBeTruthy();
    expect(shell.querySelector('.store-content')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.sidebar-backdrop')).toBeNull();
    expect(fixture.nativeElement.querySelector('.welcome-banner')).toBeNull();
    expect(fixture.nativeElement.querySelector('.welcome-greeting')?.textContent).toContain(
      'Lectora invitada',
    );
    expect(fixture.nativeElement.querySelector('.cart-trigger')).toBeTruthy();

    toggle.click();
    fixture.detectChanges();
    expect(shell.classList.contains('sidebar-collapsed')).toBe(true);
    expect(shell.querySelector('.site-menu')).toBeNull();
    expect(fixture.nativeElement.querySelector('.brand-toggle')).toBe(toggle);

    toggle.click();
    fixture.detectChanges();
    expect(shell.classList.contains('sidebar-collapsed')).toBe(false);
    expect(shell.querySelector('.site-menu')).toBeTruthy();
    fixture.componentInstance.selectCatalog('favorites');
    fixture.detectChanges();
    expect(shell.querySelector('.site-menu')).toBeTruthy();
  });

  it('should render the bookstore catalog', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('#bestsellers-title')?.textContent).toContain('Cinco historias');
    expect(compiled.querySelector('.hero-art')).toBeTruthy();
    expect(compiled.querySelector('.quote-card')?.textContent).toContain(
      'Las historias nos recuerdan',
    );
    expect(compiled.querySelectorAll('.bestseller-card').length).toBe(5);
    expect(compiled.querySelectorAll('.book-card').length).toBe(20);
  });

  it('should filter books by genre and preserve discounted pricing', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.selectedGenre.set('Ficción');
    expect(app.filteredBooks().every((book) => book.genre === 'Ficción')).toBe(true);
    const discountedBook = app.books.find((book) => book.discount)!;
    expect(app.finalPrice(discountedBook)).toBe(
      discountedBook.price * (1 - discountedBook.discount! / 100),
    );
  });

  it('should show the collection in pages of 20 and reset pagination when filters change', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.books).toHaveLength(112);
    expect(app.genres).toHaveLength(15); // Incluye «Todos» y 14 géneros reales.
    expect(app.visibleBooks().length).toBe(20);
    app.setPage(2);
    expect(app.currentPage()).toBe(2);
    app.setGenre(app.genres[1]);
    expect(app.currentPage()).toBe(1);
  });

  it('should use registered online cover IDs for the expanded catalog', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const onlineBook = app.books.find((book) => book.coverId);
    expect(onlineBook).toBeTruthy();
    expect(app.coverUrl(onlineBook!)).toContain(`/b/id/${onlineBook!.coverId}-L.jpg`);
  });

  it('should keep unavailable publication data honest and not invent extra descriptions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const invisibleMan = app.books.find((book) => book.title === 'The Invisible Man');
    expect(invisibleMan?.year).toBe(1897);
    expect(
      app.books
        .filter((book) => book.coverId)
        .every((book) => !book.description && !book.authorBio),
    ).toBe(true);
    expect(app.books.some((book) => book.year === 0)).toBe(false);
  });

  it('should sort authors alphabetically and reset the sort with all filters', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.authors.slice(1)).toEqual(
      [...app.authors.slice(1)].sort((a, b) => a.localeCompare(b, 'es')),
    );
    app.setSort('precio-desc');
    expect(app.hasActiveFilters()).toBe(true);
    app.resetFilters();
    expect(app.sortBy()).toBe('destacados');
    expect(app.hasActiveFilters()).toBe(false);
  });

  it('should focus the search input with Ctrl or Command plus K', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('.search-box input') as HTMLInputElement;
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    fixture.nativeElement.querySelector('.app-shell').dispatchEvent(event);
    await fixture.whenStable();
    expect(document.activeElement).toBe(input);
    expect(event.defaultPrevented).toBe(true);
  });

  it('should search authors from the author dropdown and close it on Escape', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const authorButton = fixture.nativeElement.querySelector(
      '[aria-label="Elegir autor"]',
    ) as HTMLButtonElement;
    authorButton.click();
    fixture.detectChanges();
    const authorSearch = fixture.nativeElement.querySelector(
      '[aria-label="Buscar autor"]',
    ) as HTMLInputElement;
    expect(authorSearch).toBeTruthy();
    authorSearch.value = 'Taylor';
    authorSearch.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    const options = [
      ...fixture.nativeElement.querySelectorAll('.author-filter [role="option"]'),
    ].map((option: any) => option.textContent.trim());
    expect(options).toContain('Taylor Jenkins Reid');
    expect(options.length).toBe(1);
    authorSearch.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Buscar autor"]')).toBeNull();
  });

  it('should keep a readable cover fallback when a remote image fails', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const image = fixture.nativeElement.querySelector(
      '.book-card .book-cover img',
    ) as HTMLImageElement;
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(image.style.display).toBe('none');
    expect(image.parentElement?.querySelector('.cover-fallback')?.textContent).toContain(
      'La biblioteca de la medianoche',
    );
  });

  it('should show a transparent message for unverified details and missing years', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const bookWithoutRecordedYear = {
      ...app.books.find((book) => book.coverId)!,
      year: undefined,
    };
    app.selectedBook.set(bookWithoutRecordedYear);
    fixture.detectChanges();
    const details = fixture.nativeElement.querySelector('.detail-modal') as HTMLElement;
    expect(details.textContent).toContain('Sinopsis verificada pendiente');
    expect(details.textContent).toContain('Biografía verificada pendiente');
    expect(details.textContent).toContain('Año no registrado');
  });

  it('should place five selected books before the rotating scripture section', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.bestsellers().length).toBe(5);
    expect(app.verses.length).toBeGreaterThanOrEqual(3);
    expect(app.currentVerse().reference).toBe('Salmo 23:1');
    expect(app.currentVerse().text).toBe('Jehová es mi pastor; nada me faltará.');
    app.nextVerse();
    expect(app.currentVerse().reference).toBe('Salmo 34:14');
    app.previousVerse();
    expect(app.currentVerse().reference).toBe('Salmo 23:1');
    expect(app.verses.at(-1)?.text).toBe(
      'Enseñándoles que guarden todas las cosas que os he mandado: y he aquí, yo estoy con vosotros todos los días, hasta el fin del mundo. Amén.',
    );
  });

  it('should advance scripture automatically every 12 seconds', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    expect(app.activeVerseIndex()).toBe(0);
    vi.advanceTimersByTime(12_000);
    expect(app.activeVerseIndex()).toBe(1);
    fixture.destroy();
    vi.useRealTimers();
  });

  it('should persist favorites and reading progress locally', () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const book = app.books[0];
    app.toggleFavorite(book);
    expect(app.isFavorite(book)).toBe(true);
    app.addToLibrary(book);
    app.setReadingStatus(book.id, 'Leyendo');
    expect(app.readingStatus(book.id)).toBe('Leyendo');
    expect(JSON.parse(localStorage.getItem('entre-paginas-favorites') ?? '[]')).toContain(book.id);
    expect(JSON.parse(localStorage.getItem('entre-paginas-library') ?? '[]')[0].status).toBe(
      'Leyendo',
    );
  });

  it('should save the demo profile and preferences and support a simulated logout', () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.profileDraft.set('Ana');
    app.saveProfile();
    expect(app.profileName()).toBe('Ana');
    expect(app.sessionActive()).toBe(true);
    app.toggleHighContrast(true);
    app.toggleReducedMotion(true);
    expect(app.highContrast()).toBe(true);
    expect(app.reduceMotion()).toBe(true);
    app.closeDemoSession();
    expect(app.sessionActive()).toBe(false);
    expect(JSON.parse(localStorage.getItem('entre-paginas-profile') ?? 'null')).toBe('Ana');
  });

  it('should add items and update the cart total', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const book = app.books[0];
    app.addToCart(book);
    app.addToCart(book);
    expect(app.cartCount()).toBe(2);
    expect(app.cartTotal()).toBe(app.finalPrice(book) * 2);
    app.changeQuantity(book.id, -1);
    expect(app.cartCount()).toBe(1);
    app.removeFromCart(book.id);
    expect(app.cartCount()).toBe(0);
  });
});

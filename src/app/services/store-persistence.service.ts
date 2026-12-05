import { Injectable } from '@angular/core';
import { CartItem, ReadingItem, ReadingStatus } from '../models/book';

const defaultProfile = 'Lectora invitada';
const readingStatuses: ReadingStatus[] = ['Por leer', 'Leyendo', 'Leído'];

@Injectable({ providedIn: 'root' })
export class StorePersistenceService {
  loadCart(): CartItem[] {
    try {
      const raw =
        localStorage.getItem('entre-paginas-cart') ??
        localStorage.getItem('libreria-luna-cart') ??
        '[]';
      const value: unknown = JSON.parse(raw);
      return Array.isArray(value)
        ? value.filter(
            (item): item is CartItem =>
              item &&
              Number.isInteger(item.id) &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0,
          )
        : [];
    } catch {
      return [];
    }
  }

  loadNumberList(key: string): number[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(value)
        ? [...new Set(value.filter((id): id is number => Number.isInteger(id)))]
        : [];
    } catch {
      return [];
    }
  }

  loadReadingList(): ReadingItem[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem('entre-paginas-library') ?? '[]');
      return Array.isArray(value)
        ? value.filter(
            (item): item is ReadingItem =>
              item && Number.isInteger(item.id) && readingStatuses.includes(item.status),
          )
        : [];
    } catch {
      return [];
    }
  }

  loadProfile(): string {
    try {
      const value: unknown = JSON.parse(
        localStorage.getItem('entre-paginas-profile') ?? JSON.stringify(defaultProfile),
      );
      return typeof value === 'string' && value.trim() ? value : defaultProfile;
    } catch {
      return defaultProfile;
    }
  }

  loadSession(): boolean {
    try {
      return sessionStorage.getItem('entre-paginas-session') === 'true';
    } catch {
      return false;
    }
  }

  saveSession(active: boolean): void {
    try {
      sessionStorage.setItem('entre-paginas-session', String(active));
    } catch {
      // La sesión de demostración dura mientras vive la pestaña.
    }
  }

  loadPreference(key: string, fallback = false): boolean {
    try {
      return (
        localStorage.getItem(key) === 'true' || (localStorage.getItem(key) === null && fallback)
      );
    } catch {
      return fallback;
    }
  }

  saveCart(cart: CartItem[]): void {
    this.save('entre-paginas-cart', cart);
  }
  save(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* El almacenamiento puede estar deshabilitado en el navegador. */
    }
  }
}

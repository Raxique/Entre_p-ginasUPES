import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-settings-dialog',
  standalone: true,
  template: `
    <div class="overlay" (click)="close.emit()">
      <section
        class="preferences-modal settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        (click)="$event.stopPropagation()"
      >
        <button class="close-button" (click)="close.emit()" aria-label="Cerrar">×</button
        ><span class="eyebrow">UNA EXPERIENCIA A TU MEDIDA</span>
        <h2 id="settings-title">Ajustes</h2>
        <p class="panel-description">Personaliza la lectura y el movimiento de la tienda.</p>
        <label class="setting-row"
          ><span
            ><b>{{ darkMode() ? 'Pasar a modo claro' : 'Cambiar a modo oscuro' }}</b
            ><small>Activa una apariencia nocturna cómoda para leer.</small></span
          ><input
            type="checkbox"
            [checked]="darkMode()"
            (change)="darkModeChange.emit($any($event.target).checked)"
        /></label>
        <label class="setting-row"
          ><span
            ><b>Alto contraste</b><small>Refuerza el contraste de textos y controles.</small></span
          ><input
            type="checkbox"
            [checked]="highContrast()"
            (change)="highContrastChange.emit($any($event.target).checked)"
        /></label>
        <label class="setting-row"
          ><span
            ><b>Reducir movimiento</b
            ><small>Detiene la rotación automática de versículos.</small></span
          ><input
            type="checkbox"
            [checked]="reduceMotion()"
            (change)="reduceMotionChange.emit($any($event.target).checked)"
        /></label>
        <button class="panel-primary" (click)="close.emit()">Listo</button>
      </section>
    </div>
  `,
})
export class SettingsDialogComponent {
  readonly darkMode = input(false);
  readonly highContrast = input(false);
  readonly reduceMotion = input(false);
  readonly close = output<void>();
  readonly darkModeChange = output<boolean>();
  readonly highContrastChange = output<boolean>();
  readonly reduceMotionChange = output<boolean>();
}

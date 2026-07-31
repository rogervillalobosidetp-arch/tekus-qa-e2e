import type { Locator, Page } from '@playwright/test';

import { env } from '@config/env';

import { AppShell } from './app-shell.page';
import { BasePage } from './base.page';
import { MediaCard } from './media-card.component';

/** Ruta del módulo dentro de la SPA. */
export const MULTIMEDIA_PATH = '/screens/multimedia';

/**
 * Módulo de Multimedia: grid de medias cargadas en la plataforma.
 *
 * Mientras la petición del listado está en vuelo, la app muestra una vista de
 * "sección vacía" idéntica a la de un resultado sin datos, así que `networkidle`
 * y el mero `load` no sirven como señal de "listo". La condición fiable es que
 * exista la primera tarjeta del grid: cubre esa carrera sin acoplar la página a
 * los endpoints que consume por dentro.
 */
export class MultimediaPage extends BasePage {
  protected readonly path = MULTIMEDIA_PATH;

  readonly shell: AppShell;
  readonly heading: Locator;
  readonly cards: Locator;

  constructor(page: Page) {
    super(page);

    this.shell = new AppShell(page);
    this.heading = page.getByRole('heading', { name: /multimedia/i });
    this.cards = page.locator('.ark-card-item.ark-card-media');
  }

  /**
   * Entra al módulo desde el menú lateral, como lo haría una persona usuaria.
   * Es idempotente: si ya estamos en el módulo, no exige una nueva navegación.
   */
  async navigateFromMenu(): Promise<void> {
    await this.shell.navigateTo(MULTIMEDIA_PATH);
    await this.page.waitForURL(`**${MULTIMEDIA_PATH}`);
    await this.waitUntilReady();
  }

  async waitUntilReady(): Promise<void> {
    await this.heading.waitFor({ state: 'visible' });
    await this.cards.first().waitFor({ state: 'visible' });
  }

  /** Fija el idioma de la interfaz y espera a que el listado vuelva a estar listo. */
  async useLocale(locale = env.locale): Promise<void> {
    await this.shell.setLocale(locale);
    await this.waitUntilReady();
  }

  /** Tarjeta identificada por su identificador único visible (p. ej. `MD-5`). */
  cardByIdentifier(identifier: string): MediaCard {
    return new MediaCard(
      this.cards.filter({ has: this.page.getByText(identifier, { exact: true }) }),
    );
  }

  /** Tarjeta por posición dentro del grid, en el orden en que se muestra. */
  cardAt(index: number): MediaCard {
    return new MediaCard(this.cards.nth(index));
  }

  async cardCount(): Promise<number> {
    return this.cards.count();
  }
}

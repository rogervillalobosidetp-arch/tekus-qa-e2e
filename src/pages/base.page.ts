import type { Page } from '@playwright/test';

/**
 * Contrato común de todos los Page Objects.
 *
 * Cada página conoce su ruta y sabe reconocer cuándo terminó de cargar. Los tests
 * nunca esperan por su cuenta: piden `goto()` y reciben una página lista para
 * ser interrogada. Así, si cambia la estrategia de sincronización de la SPA, se
 * ajusta aquí y no en cada especificación.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Ruta relativa a `baseURL` que identifica a la página dentro de la SPA. */
  protected abstract readonly path: string;

  /** Espera hasta que la vista es realmente utilizable, no solo hasta que la red calla. */
  abstract waitUntilReady(): Promise<void>;

  /** Navega directamente a la página y espera a que quede lista. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitUntilReady();
  }

  /** Ruta actual del navegador, sin origen ni query string. */
  currentPath(): string {
    return new URL(this.page.url()).pathname;
  }
}

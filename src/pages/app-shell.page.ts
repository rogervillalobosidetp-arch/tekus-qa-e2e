import type { Locator, Page } from '@playwright/test';

import type { Locale } from '@config/env';

/**
 * Marco de la aplicación autenticada: menú lateral, selector de idioma y toasts.
 *
 * No es una página sino un componente compartido por todas las vistas internas,
 * así que no extiende `BasePage`: se compone dentro de las páginas que lo usan.
 */
export class AppShell {
  /** Etiquetas del menú de idioma, tal como las expone la plataforma. */
  private static readonly LOCALE_MENU_LABELS: Record<Locale, RegExp> = {
    ES: /ES\s*-\s*Spanish|Espa[ñn]ol/i,
    EN: /EN\s*-\s*English|Ingl[ée]s/i,
  };

  readonly sidebar: Locator;
  readonly localeTrigger: Locator;
  readonly toasts: Locator;

  constructor(private readonly page: Page) {
    this.sidebar = page.locator('app-side-bar-left-black');
    // El disparador del selector muestra únicamente el código de idioma vigente.
    this.localeTrigger = page
      .locator('button, a, .mat-mdc-menu-trigger')
      .filter({ hasText: /^\s*(ES|EN|PT)\s*$/ })
      .first();
    this.toasts = page.locator('p-toastitem');
  }

  /** Enlace del menú lateral que apunta a una ruta concreta. */
  menuLink(path: string): Locator {
    return this.sidebar.locator(`a[href="${path}"]`);
  }

  /**
   * Espera a que el marco de la aplicación esté operativo.
   *
   * El menú lateral aparece en el DOM antes de que Angular termine de enlazar
   * las directivas del router. Hacer clic en ese intervalo no produce ninguna
   * navegación: el clic se pierde en silencio y el test agota su espera. Que el
   * selector de idioma esté visible indica que el encabezado ya se inicializó.
   */
  async waitUntilReady(): Promise<void> {
    await this.sidebar.waitFor({ state: 'visible' });
    await this.localeTrigger.waitFor({ state: 'visible' });
  }

  /** Navega usando el menú lateral, como lo haría una persona usuaria. */
  async navigateTo(path: string): Promise<void> {
    await this.waitUntilReady();

    const link = this.menuLink(path);
    await link.waitFor({ state: 'visible' });
    await link.click();
  }

  /** Código de idioma vigente según el encabezado. */
  async currentLocale(): Promise<string> {
    return (await this.localeTrigger.innerText()).trim();
  }

  /**
   * Fija el idioma de la interfaz.
   *
   * La plataforma arranca en inglés y guarda el idioma como preferencia de
   * servidor, así que sin fijarlo los asserts sobre textos dependerían del
   * estado que dejó la corrida anterior. Es idempotente: si ya está en el
   * idioma pedido, no toca nada.
   */
  async setLocale(locale: Locale): Promise<void> {
    if ((await this.currentLocale()) === locale) return;

    await this.localeTrigger.click();
    await this.page
      .getByRole('menuitem')
      .filter({ hasText: AppShell.LOCALE_MENU_LABELS[locale] })
      .click();

    // El cambio recarga los textos: esperamos a que el disparador lo refleje.
    await this.localeTrigger.filter({ hasText: locale }).waitFor();
  }

  /**
   * Cierra los avisos de permisos insuficientes.
   *
   * El usuario de laboratorio es de solo lectura y la plataforma responde 403 a
   * `accountManagement/remoteAssistance`, lo que dispara un toast que puede
   * taparse sobre el contenido. El enunciado indica ignorar estas advertencias;
   * las cerramos de forma explícita para que no interfieran con los asserts.
   */
  async dismissWarnings(): Promise<void> {
    for (const toast of await this.toasts.all()) {
      await toast
        .getByRole('button')
        .first()
        .click({ timeout: 2_000 })
        .catch(() => {
          // El toast pudo autocerrarse entre el listado y el clic: no es un fallo.
        });
    }
  }
}

import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/** Ruta a la que la plataforma redirige tras un ingreso exitoso. */
export const HOME_PATH = '/screens/dashboard';

/**
 * Pantalla de ingreso a la plataforma.
 *
 * La app no expone `data-testid`, así que nos apoyamos en `formControlName`
 * (estable, es parte del contrato del formulario reactivo de Angular) y en roles
 * accesibles. El nombre del botón se busca por expresión regular porque la
 * pantalla de login se muestra en el idioma del navegador.
 */
export class LoginPage extends BasePage {
  protected readonly path = '/login';

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly rememberMeCheckbox: Locator;
  /** Mensaje de credenciales inválidas, bajo el botón de ingreso. */
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.usernameInput = page.locator('input[formcontrolname="userName"]');
    this.passwordInput = page.locator('input[formcontrolname="password"]');
    this.submitButton = page.getByRole('button', {
      name: /iniciar sesi[óo]n|log ?in|sign ?in|entrar/i,
    });
    this.rememberMeCheckbox = page.getByRole('checkbox');
    this.errorMessage = page.locator('span.ark-error-login-container');
  }

  async waitUntilReady(): Promise<void> {
    await this.usernameInput.waitFor({ state: 'visible' });
    await this.submitButton.waitFor({ state: 'visible' });
  }

  /** Completa el formulario sin enviarlo (útil para validaciones de estado del botón). */
  async fillCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }

  /** Envía el formulario sin asumir el resultado: sirve para casos felices y negativos. */
  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  /**
   * Ingreso exitoso: completa, envía y espera a que la SPA abandone `/login`.
   * Esperar por la URL —y no por un elemento del home— evita acoplar el login
   * a la pantalla de destino.
   */
  async loginExpectingSuccess(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.submit();
    await this.page.waitForURL((url) => !url.pathname.startsWith('/login'));
  }

  /** Intento de ingreso que se espera rechazado: completa, envía y no navega. */
  async loginExpectingFailure(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.submit();
  }
}

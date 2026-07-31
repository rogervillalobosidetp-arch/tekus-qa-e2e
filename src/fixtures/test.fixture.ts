import { test as base } from '@playwright/test';

import { AppShell } from '@pages/app-shell.page';
import { LoginPage } from '@pages/login.page';
import { MultimediaPage } from '@pages/multimedia.page';

/**
 * Page Objects inyectados en los tests.
 *
 * Usar fixtures en vez de instanciar en cada `test` mantiene las especificaciones
 * centradas en la intención del caso de prueba y da un único punto de cambio si
 * un Page Object cambia de dependencias.
 */
type Pages = {
  loginPage: LoginPage;
  multimediaPage: MultimediaPage;
  appShell: AppShell;
};

/**
 * Sesión vacía para los casos que deben partir sin autenticar (CP-01).
 * Se declara con `test.use({ storageState: GUEST_SESSION })`.
 */
export const GUEST_SESSION = { cookies: [], origins: [] };

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  multimediaPage: async ({ page }, use) => {
    await use(new MultimediaPage(page));
  },

  appShell: async ({ page }, use) => {
    await use(new AppShell(page));
  },
});

export { expect } from '@playwright/test';

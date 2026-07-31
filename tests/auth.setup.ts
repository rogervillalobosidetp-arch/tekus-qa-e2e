import { expect, test as setup } from '@playwright/test';

import { env } from '@config/env';
import { AppShell } from '@pages/app-shell.page';
import { HOME_PATH, LoginPage } from '@pages/login.page';

/**
 * Proyecto de preparación: hace login una sola vez por corrida y guarda la sesión.
 *
 * El resto de la suite parte ya autenticada, lo que elimina un login por test.
 * El tiempo de ejecución es criterio de evaluación de esta prueba, y este es el
 * ahorro más grande disponible sin sacrificar cobertura: CP-01 sigue ejercitando
 * el login real contra la UI.
 */
setup('autenticar y persistir la sesión', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.loginExpectingSuccess(env.credentials.username, env.credentials.password);

  await expect(page).toHaveURL(new RegExp(`${HOME_PATH}$`));

  // La plataforma arranca en inglés y recuerda el idioma como preferencia de
  // servidor. Fijarlo aquí, una sola vez, deja a toda la suite en un idioma
  // conocido sin que cada test tenga que ocuparse.
  await new AppShell(page).setLocale(env.locale);

  await page.context().storageState({ path: env.storageStatePath });
});

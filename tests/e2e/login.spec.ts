import { env } from '@config/env';
import { expect, GUEST_SESSION, test } from '@fixtures/test.fixture';
import { HOME_PATH } from '@pages/login.page';
import { MULTIMEDIA_PATH } from '@pages/multimedia.page';

/**
 * CP-01 — Ingreso de un usuario a la plataforma.
 *
 * Estos casos deben partir sin sesión, así que descartan el `storageState`
 * que el resto de la suite reutiliza.
 */
test.use({ storageState: GUEST_SESSION });

test.describe('CP-01 — Ingreso de un usuario a la plataforma', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('con credenciales válidas navega al inicio de la plataforma', async ({
    loginPage,
    page,
  }) => {
    await loginPage.loginExpectingSuccess(env.credentials.username, env.credentials.password);

    // El criterio del caso: la plataforma deja atrás el login y abre su inicio.
    await expect(page).toHaveURL(new RegExp(`${HOME_PATH}$`));
    await expect(loginPage.usernameInput).toBeHidden();
  });

  /**
   * No se valida "contraseña incorrecta sobre el usuario real".
   *
   * La plataforma bloquea la cuenta tras varios intentos fallidos, y `qatester`
   * es una cuenta compartida del ambiente de laboratorio: un caso así la deja
   * inutilizable para el resto de la suite y para cualquier otra persona que
   * esté usando el ambiente. El rechazo de credenciales se cubre con un usuario
   * inexistente, que ejercita el mismo camino de error sin poner en riesgo una
   * cuenta real.
   */
  test('con usuario inexistente informa el error y no permite el ingreso', async ({
    loginPage,
    page,
  }) => {
    await loginPage.loginExpectingFailure('usuario-que-no-existe', env.credentials.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('CP-01 — Protección de rutas', () => {
  test('una ruta protegida redirige al login conservando el destino', async ({ page }) => {
    await page.goto(MULTIMEDIA_PATH);

    // `returnUrl` permite volver al destino original tras autenticarse: sin él,
    // el usuario perdería el contexto de la navegación que había iniciado.
    await expect(page).toHaveURL(
      new RegExp(`/login\\?returnUrl=${encodeURIComponent(MULTIMEDIA_PATH)}`, 'i'),
    );
  });
});

import { defineConfig, devices } from '@playwright/test';

import { env } from './src/config/env';

/**
 * Configuración de la suite E2E de Tekus.
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './reports/artifacts',

  // El tiempo de ejecución es criterio de evaluación: paralelizamos siempre que se pueda.
  fullyParallel: true,
  workers: env.isCI ? 2 : undefined,

  // En CI un `test.only` olvidado debe romper el build, no colar tests silenciados.
  forbidOnly: env.isCI,

  // Un reintento también en local. El ambiente de laboratorio presenta cortes
  // intermitentes que afectan a varios tests a la vez (no a uno en particular),
  // ajenos al producto y a la suite. El reintento no los oculta: Playwright
  // marca el resultado como `flaky`, que es justo la señal que se quiere ver.
  retries: 1,

  timeout: env.timeouts.test,
  expect: { timeout: env.timeouts.expect },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],

  use: {
    baseURL: env.baseUrl,
    actionTimeout: env.timeouts.action,
    navigationTimeout: env.timeouts.navigation,

    // Evidencia solo cuando aporta: en el primer reintento y en fallos.
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    // Autentica una vez por corrida y deja la sesión en disco.
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    // Suite E2E: arranca ya autenticada. Los casos que necesiten sesión limpia
    // (p. ej. CP-01) lo declaran con `test.use({ storageState: ... })`.
    {
      name: 'e2e',
      testIgnore: /.*\.setup\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: env.storageStatePath,
      },
    },
  ],
});

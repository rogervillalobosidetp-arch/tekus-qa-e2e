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
  retries: env.isCI ? 1 : 0,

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
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});

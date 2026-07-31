import type { Page, Response } from '@playwright/test';

/**
 * La plataforma es una SPA de Angular que pinta el contenido *después* de que la red
 * queda en reposo, y mientras tanto muestra una vista de "sección vacía".
 * Por eso `networkidle` no sirve como señal de "listo": esperamos la respuesta de la
 * API que alimenta la vista y, sobre ella, un elemento observable del DOM.
 */
export function waitForApi(page: Page, pathFragment: string): Promise<Response> {
  return page.waitForResponse(
    (response) => response.url().includes(pathFragment) && response.status() === 200,
  );
}

/**
 * Navega a una ruta y espera en paralelo la respuesta de la API que la alimenta.
 * Se arranca la escucha antes de navegar para no perder respuestas tempranas.
 */
export async function gotoAndWaitForApi(
  page: Page,
  path: string,
  apiPathFragment: string,
): Promise<Response> {
  const [response] = await Promise.all([waitForApi(page, apiPathFragment), page.goto(path)]);

  return response;
}

import { EXPECTED_MEDIA, EXPECTED_MEDIA_COUNT, REFERENCE_MEDIA } from '@data/media';
import { expect, test } from '@fixtures/test.fixture';
import { MULTIMEDIA_PATH } from '@pages/multimedia.page';

/**
 * CP-02 — Navegación al módulo Multimedia y validación de contenido.
 *
 * El enunciado admite llegar al módulo por el menú lateral o por URL directa,
 * así que se cubren ambos caminos. Los valores esperados viven en `@data/media`
 * porque el usuario del ambiente es de solo lectura y la data es estable.
 */
test.describe('CP-02 — Módulo Multimedia', () => {
  test.describe('Navegación', () => {
    test('se accede al módulo desde el menú lateral', async ({ multimediaPage, page }) => {
      await page.goto('/');
      await multimediaPage.navigateFromMenu();

      await expect(page).toHaveURL(new RegExp(`${MULTIMEDIA_PATH}$`));
      await expect(multimediaPage.heading).toBeVisible();
    });

    test('se accede al módulo por URL directa', async ({ multimediaPage, page }) => {
      await multimediaPage.goto();

      await expect(page).toHaveURL(new RegExp(`${MULTIMEDIA_PATH}$`));
      await expect(multimediaPage.heading).toBeVisible();
    });
  });

  test.describe('Contenido de la media', () => {
    test.beforeEach(async ({ multimediaPage }) => {
      await multimediaPage.goto();
      // El usuario es de solo lectura y la plataforma avisa que no tiene permisos
      // para algunas acciones. El enunciado indica omitir esas advertencias.
      await multimediaPage.shell.dismissWarnings();
    });

    test('la media de referencia muestra sus cuatro datos correctamente', async ({
      multimediaPage,
    }) => {
      const card = multimediaPage.cardByIdentifier(REFERENCE_MEDIA.identifier);

      // ② Identificador único
      await expect(card.identifier).toHaveText(REFERENCE_MEDIA.identifier);
      // ① Peso del archivo
      await expect(card.fileSize).toHaveText(REFERENCE_MEDIA.fileSize);
      // ③ Descripción
      await expect(card.description).toHaveText(REFERENCE_MEDIA.description);

      // ④ Previsualización: que la imagen esté decodificada por el navegador.
      // Un `src` presente no prueba nada, una imagen rota también lo tiene.
      const preview = await card.previewNaturalSize();
      expect(preview.width, 'la previsualización no se cargó').toBeGreaterThan(0);
      expect(preview.height, 'la previsualización no se cargó').toBeGreaterThan(0);
    });

    test('el listado muestra todas las medias del ambiente', async ({ multimediaPage }) => {
      await expect(multimediaPage.cards).toHaveCount(EXPECTED_MEDIA_COUNT);
    });

    // Se recorren todas las medias para detectar desalineaciones entre tarjetas
    // (p. ej. un peso mostrado en la tarjeta equivocada), que un único caso no vería.
    for (const media of EXPECTED_MEDIA) {
      test(`la media ${media.identifier} muestra su información correcta`, async ({
        multimediaPage,
      }) => {
        const card = multimediaPage.cardByIdentifier(media.identifier);

        await expect(card.identifier).toHaveText(media.identifier);
        await expect(card.fileSize).toHaveText(media.fileSize);
        await expect(card.description).toHaveText(media.description);

        const preview = await card.previewNaturalSize();
        expect(preview.width, 'la previsualización no se cargó').toBeGreaterThan(0);
      });
    }
  });
});

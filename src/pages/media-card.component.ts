import type { Locator } from '@playwright/test';

/** Dimensiones reales de una imagen ya decodificada por el navegador. */
export type NaturalSize = { width: number; height: number };

/**
 * Tarjeta de una media dentro del listado de Multimedia.
 *
 * Envuelve un único elemento del grid y expone los cuatro datos que el caso de
 * prueba debe validar. La app no publica `data-testid`, así que los selectores
 * usan las clases semánticas `ark-*` del componente; al quedar encapsuladas
 * aquí, un cambio de marcado se corrige en un solo archivo.
 */
export class MediaCard {
  /** ② Identificador único visible en la tarjeta (p. ej. `MD-5`). */
  readonly identifier: Locator;
  /** ① Peso del archivo (p. ej. `1.02MB`). */
  readonly fileSize: Locator;
  /** ③ Descripción de la media. */
  readonly description: Locator;
  /** ④ Previsualización. */
  readonly preview: Locator;

  constructor(readonly root: Locator) {
    this.identifier = root.locator('.ark-card-content-id');
    this.fileSize = root.locator('.ark-size-file');
    this.description = root.locator('a.ark-card-title');
    this.preview = root.locator('img.ark-img-preview');
  }

  /**
   * Tamaño real con el que el navegador decodificó la previsualización.
   *
   * Comprobar que existe el atributo `src` no prueba nada: una imagen rota
   * también lo tiene. Las miniaturas usan `loading="lazy"`, así que primero se
   * lleva la tarjeta al viewport y luego se espera a que la imagen resuelva.
   * Un resultado de `0 x 0` significa que la previsualización no cargó.
   */
  async previewNaturalSize(): Promise<NaturalSize> {
    await this.preview.scrollIntoViewIfNeeded();

    return this.preview.evaluate(
      (image: HTMLImageElement) =>
        new Promise<NaturalSize>((resolve) => {
          const report = (): void =>
            resolve({ width: image.naturalWidth, height: image.naturalHeight });

          if (image.complete) {
            report();
            return;
          }

          image.addEventListener('load', report, { once: true });
          image.addEventListener('error', report, { once: true });
        }),
    );
  }
}

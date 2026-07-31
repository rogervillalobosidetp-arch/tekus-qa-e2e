/**
 * Datos esperados del módulo Multimedia del ambiente de laboratorio.
 *
 * El usuario asignado es de solo lectura, así que este conjunto es estable y
 * puede afirmarse por valor exacto en vez de por formato. Se capturó desde la
 * propia interfaz, que es lo que el caso de prueba debe validar.
 *
 * Si el ambiente cambiara, este archivo es el único punto a actualizar.
 */
export type ExpectedMedia = {
  /** ② Identificador único visible en la tarjeta. */
  identifier: string;
  /** ① Peso del archivo, tal como lo muestra la interfaz. */
  fileSize: string;
  /** ③ Descripción de la media. */
  description: string;
};

/** Medias del listado, en el orden por defecto (identificador descendente). */
export const EXPECTED_MEDIA: readonly ExpectedMedia[] = [
  { identifier: 'MD-5', fileSize: '1.02MB', description: 'Tekus horizontal.png' },
  { identifier: 'MD-4', fileSize: '873.34KB', description: 'K horizontal.png' },
  { identifier: 'MD-3', fileSize: '6.67KB', description: 'Rojo.png' },
  { identifier: 'MD-2', fileSize: '6.64KB', description: 'Blanco - Rojo.png' },
  {
    identifier: 'MD-1',
    fileSize: '6.90KB',
    description: '1. Logo Principal tekus - Fondos Blancos.png',
  },
] as const;

/**
 * Media de referencia del enunciado: es la que aparece señalada en el
 * instructivo de la prueba y sobre la que se detalla la validación.
 */
export const REFERENCE_MEDIA: ExpectedMedia = EXPECTED_MEDIA[0]!;

/** Cantidad de medias disponibles en el ambiente. */
export const EXPECTED_MEDIA_COUNT = EXPECTED_MEDIA.length;

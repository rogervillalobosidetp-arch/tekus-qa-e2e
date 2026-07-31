import { config as loadDotenv } from 'dotenv';

// `quiet` evita el banner promocional de dotenv en la salida de la suite.
loadDotenv({ quiet: true });

/**
 * Lee una variable de entorno obligatoria y falla temprano con un mensaje accionable.
 * Preferimos romper al cargar la configuración antes que arrancar una suite que
 * fallará después por credenciales vacías (un falso negativo caro de diagnosticar).
 */
function required(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Falta la variable de entorno "${name}". Copia .env.example a .env y completa los valores.`,
    );
  }

  return value;
}

function optional(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

function optionalNumber(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;

  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`La variable de entorno "${name}" debe ser numérica, se recibió "${raw}".`);
  }

  return parsed;
}

/** Idiomas soportados por la plataforma que ejercita la suite. */
export const SUPPORTED_LOCALES = ['ES', 'EN'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

function requiredLocale(name: string, fallback: Locale): Locale {
  const raw = (process.env[name]?.trim().toUpperCase() || fallback) as Locale;

  if (!SUPPORTED_LOCALES.includes(raw)) {
    throw new Error(
      `La variable "${name}" debe ser uno de: ${SUPPORTED_LOCALES.join(', ')}. Se recibió "${raw}".`,
    );
  }

  return raw;
}

export const env = {
  baseUrl: optional('BASE_URL', 'https://qalab.invertebrado.co'),
  credentials: {
    username: required('APP_USERNAME'),
    password: required('APP_PASSWORD'),
  },
  /** Idioma en el que se ejecutan los asserts de texto de la UI. */
  locale: requiredLocale('APP_LOCALE', 'ES'),
  timeouts: {
    // El ambiente de laboratorio responde de forma variable (se han medido
    // cargas de 8s a 25s para la misma vista). Los márgenes son holgados a
    // propósito: un timeout ajustado convierte lentitud puntual en falsos
    // fallos, y no penaliza a los tests que pasan.
    expect: optionalNumber('EXPECT_TIMEOUT_MS', 15_000),
    action: optionalNumber('ACTION_TIMEOUT_MS', 20_000),
    navigation: optionalNumber('NAVIGATION_TIMEOUT_MS', 45_000),
    test: optionalNumber('TEST_TIMEOUT_MS', 90_000),
  },
  /** Ruta del storageState reutilizado para no repetir el login en cada test. */
  storageStatePath: '.auth/user.json',
  isCI: !!process.env.CI,
} as const;

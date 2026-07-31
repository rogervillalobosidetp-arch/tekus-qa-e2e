# Tekus — Suite E2E (Prueba técnica Líder QA)

Pruebas End to End sobre la plataforma de gestión de contenidos en pantallas de **TEKUS S.A.S.**,
implementadas con **Playwright + TypeScript** bajo el patrón _Page Object Model_.

> Ambiente de laboratorio: https://qalab.invertebrado.co (usuario de solo lectura)

## Casos cubiertos

| ID    | Caso de prueba                                            | Estado             |
| ----- | --------------------------------------------------------- | ------------------ |
| CP-01 | Ingreso de un usuario a la plataforma                     | 🚧 En construcción |
| CP-02 | Navegación al módulo Multimedia y validación de contenido | 🚧 En construcción |

## Requisitos

- Node.js >= 20
- npm >= 10

## Puesta en marcha

```bash
npm ci
npx playwright install --with-deps chromium

# Credenciales: copiar la plantilla y completar los valores del enunciado
copy .env.example .env      # Windows
# cp .env.example .env      # Linux / macOS
```

## Ejecución

```bash
npm test              # suite completa (headless)
npm run test:headed   # con navegador visible
npm run test:ui       # modo UI interactivo de Playwright
npm run report        # abre el reporte HTML de la última corrida
```

## Calidad del propio framework

```bash
npm run typecheck     # TypeScript en modo strict
npm run lint          # ESLint (incluye reglas de eslint-plugin-playwright)
npm run format:check  # Prettier
```

## Estructura

```
src/
  config/     Configuración tipada de entorno (.env)
  pages/      Page Objects y componentes de UI
  fixtures/   Fixtures de Playwright (inyección de dependencias en los tests)
  data/       Datos de prueba esperados
  utils/      Utilidades transversales
tests/
  e2e/        Especificaciones de los casos de prueba
```

## Decisiones de diseño

- **Page Object Model** para aislar los selectores de las aserciones, de modo que un cambio
  en la UI se corrija en un solo lugar.
- **Configuración tipada de entorno** (`src/config/env.ts`): falla al arrancar con un mensaje
  accionable si falta una credencial, en vez de producir un fallo confuso a mitad de la suite.
- **Sin credenciales versionadas**: se versiona `.env.example`; el `.env` real está ignorado.
- **Idioma fijado explícitamente**: la plataforma es multi-idioma, así que la suite fija el
  idioma antes de validar textos para evitar falsos negativos.
- **Sin esperas fijas**: `no-wait-for-timeout` está activado como error de lint; toda espera
  se expresa como una condición observable de la UI.

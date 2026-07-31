# Tekus — Suite E2E (Prueba técnica Líder QA)

Pruebas End to End sobre la plataforma de gestión de contenidos en pantallas de **TEKUS S.A.S.**,
implementadas con **Playwright + TypeScript** bajo el patrón _Page Object Model_.

> Ambiente de laboratorio: https://qalab.invertebrado.co — usuario de solo lectura.

**9 pruebas · 31–47 s** según la latencia del ambiente.

---

## Puesta en marcha

Requisitos: Node.js >= 20, npm >= 10.

```bash
npm ci
npx playwright install --with-deps chromium

# Credenciales: copiar la plantilla y completar con los valores del enunciado
copy .env.example .env      # Windows
cp .env.example .env        # Linux / macOS
```

El `.env` **no** está versionado. `src/config/env.ts` falla al arrancar con un mensaje accionable
si falta una credencial, en lugar de producir un fallo confuso a mitad de la suite.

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
npm run lint          # ESLint + eslint-plugin-playwright
npm run format:check  # Prettier
```

---

## Matriz de trazabilidad

| Caso                              | Prueba                                                           | Archivo                                            |
| --------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| **CP-01** Ingreso a la plataforma | Con credenciales válidas navega al inicio                        | [login.spec.ts](tests/e2e/login.spec.ts)           |
| **CP-01**                         | Con usuario inexistente informa el error y no permite el ingreso | [login.spec.ts](tests/e2e/login.spec.ts)           |
| **CP-01**                         | Una ruta protegida redirige al login conservando el destino      | [login.spec.ts](tests/e2e/login.spec.ts)           |
| **CP-02** Módulo Multimedia       | Se accede al módulo desde el menú lateral                        | [multimedia.spec.ts](tests/e2e/multimedia.spec.ts) |
| **CP-02**                         | Se accede al módulo por URL directa                              | [multimedia.spec.ts](tests/e2e/multimedia.spec.ts) |
| **CP-02**                         | La media de referencia muestra sus cuatro datos correctamente    | [multimedia.spec.ts](tests/e2e/multimedia.spec.ts) |
| **CP-02**                         | El listado muestra todas las medias del ambiente                 | [multimedia.spec.ts](tests/e2e/multimedia.spec.ts) |
| **CP-02**                         | Todas las medias del listado muestran su información correcta    | [multimedia.spec.ts](tests/e2e/multimedia.spec.ts) |
| Preparación                       | Autenticar y persistir la sesión                                 | [auth.setup.ts](tests/auth.setup.ts)               |

Los cuatro elementos que el instructivo pide validar se cubren así:

| #   | Elemento            | Cómo se valida                                                    |
| --- | ------------------- | ----------------------------------------------------------------- |
| ①   | Peso del archivo    | Texto de `.ark-size-file` contra el valor esperado                |
| ②   | Identificador único | Texto de `.ark-card-content-id` contra el valor esperado          |
| ③   | Descripción         | Texto de `a.ark-card-title` contra el valor esperado              |
| ④   | Previsualización    | Tamaño natural decodificado por el navegador (`naturalWidth > 0`) |

---

## Estructura

```
src/
  config/env.ts               Configuración tipada de entorno
  pages/                      Page Objects y componentes de UI
    base.page.ts              Contrato común: ruta + waitUntilReady()
    login.page.ts             Pantalla de ingreso
    app-shell.page.ts         Menú lateral, idioma y avisos
    multimedia.page.ts        Módulo Multimedia
    media-card.component.ts   Tarjeta de una media
  fixtures/test.fixture.ts    Page Objects inyectados en los tests
  data/media.ts               Datos esperados del ambiente
tests/
  auth.setup.ts               Login único por corrida
  e2e/                        Casos de prueba
```

---

## Decisiones de diseño

**Page Object Model.** Los selectores viven en los Page Objects y las aserciones en los specs.
La aplicación no expone `data-testid`, así que los localizadores se apoyan en roles accesibles,
en `formControlName` —parte del contrato de los formularios reactivos de Angular— y en las clases
semánticas `ark-*`. Al quedar encapsulados, un cambio de marcado se corrige en un solo archivo.

**La sincronización es responsabilidad de la página, no del test.** Ningún spec espera por su
cuenta: pide `goto()` y recibe una página lista. `no-wait-for-timeout` está configurado como error
de ESLint para que siga siendo así.

**`networkidle` no sirve en esta aplicación.** La SPA pinta el contenido _después_ de que la red
queda en reposo y, mientras tanto, muestra una vista de "sección vacía" idéntica a la de un
resultado sin datos. Un test que llegue temprano concluiría que no hay medias. La condición fiable
es que exista la primera tarjeta del grid.

**Sesión reutilizada.** `auth.setup.ts` hace login una sola vez por corrida y persiste la sesión;
el resto de la suite arranca autenticada. CP-01 sigue ejercitando el login real contra la UI,
descartando esa sesión con `GUEST_SESSION`.

**Idioma fijado explícitamente.** La plataforma arranca en inglés y recuerda el idioma como
preferencia de servidor. Sin fijarlo, las aserciones sobre textos dependerían del estado que dejó
la corrida anterior. Se fija una vez, en el setup.

**La previsualización se valida por tamaño decodificado.** Comprobar que existe el atributo `src`
no prueba nada: una imagen rota también lo tiene. `naturalWidth > 0` confirma que el navegador la
descargó y decodificó. Como las miniaturas usan `loading="lazy"`, se hace scroll previo.

**Se recorren las cinco medias, no solo una.** Validar una sola no detectaría una desalineación
entre tarjetas —el peso de una media pintado en la tarjeta de otra—. Va en un único test con
aserciones `soft` porque el costo dominante de la suite es la carga de la SPA, no las aserciones:
la corrida no se detiene en el primer fallo y el reporte indica qué dato de qué media está mal.

---

## Consideraciones sobre el ambiente

**No se valida "contraseña incorrecta" sobre el usuario real.** La plataforma bloquea la cuenta
tras varios intentos fallidos y `qatester` es una cuenta **compartida** de solo lectura: un caso
así la deja inutilizable para la suite y para cualquier otra persona que esté usando el ambiente.
Durante el desarrollo esto ocurrió y quedó registrado en el historial del repositorio. El rechazo
de credenciales se cubre con un usuario inexistente, que ejercita el mismo camino de error sin
poner en riesgo una cuenta real.

**Avisos de permisos.** El usuario de laboratorio es de solo lectura y la plataforma responde `403`
a `accountManagement/remoteAssistance`, lo que dispara un aviso. El enunciado indica omitirlo; la
suite lo cierra de forma explícita para que no interfiera con las aserciones.

**Latencia variable.** El ambiente responde entre 8 s y 25 s para la misma vista, y presenta cortes
intermitentes que afectan a varios tests a la vez. Por eso los timeouts son holgados y hay un
reintento configurado. El reintento no oculta nada: Playwright marca el resultado como `flaky`,
que es justo la señal que se quiere ver.

**Cambio de idioma.** Fijar el idioma en ES persiste como preferencia de servidor de la cuenta.
Es una preferencia de interfaz que el propio enunciado habilita, no una edición de datos.

---

## Integración continua

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) ejecuta typecheck, lint, formato y la suite
completa en cada `push` y `pull request`, y publica el reporte HTML como artefacto.

Requiere configurar dos secretos del repositorio (_Settings → Secrets and variables → Actions_):

| Secreto        | Valor                                  |
| -------------- | -------------------------------------- |
| `APP_USERNAME` | Usuario del ambiente de laboratorio    |
| `APP_PASSWORD` | Contraseña del ambiente de laboratorio |

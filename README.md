# Chopy para Windows

Programa de escritorio de Chopy hecho con [Electron](https://www.electronjs.org):
una ventana propia que abre el panel de Chopy, con pantalla de inicio y aviso sin
conexión. El instalador es de un solo clic (Squirrel, como el de Discord): muestra una
animación, instala para el usuario sin pedir administrador, abre la app y crea los
accesos del escritorio y del menú Inicio.

## Descargar

Última versión en **[Releases](../../releases/latest)** → `Chopy-Setup.exe`.

## Desarrollo

```bash
npm install
npm start       # abrir el programa para probarlo
npm run make    # generar el instalador → out/make/squirrel.windows/x64/Chopy-Setup.exe
```

- `src/main.js`: ventanas, pantalla de inicio, sin conexión y dirección del panel (`APP_URL`).
- `src/splash.html`: pantalla de inicio y aviso sin conexión.
- `forge.config.js`: nombre, iconos e instalador.
- `assets/loading.gif`: animación del instalador.

Para una versión nueva, subir `version` en `package.json` y volver a generar el instalador.

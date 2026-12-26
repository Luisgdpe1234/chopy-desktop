# Chopy para Windows

Programa de escritorio de Chopy: una ventana propia (sin navegador) que abre el
panel de Chopy. Hecho con [Tauri](https://tauri.app), así el instalador pesa
unos pocos MB y usa el motor web que ya trae Windows 10/11 (WebView2).

## Descargar

Última versión en **[Releases](../../releases/latest)** → `Chopy_x.y.z_x64-setup.exe`.

## Cómo se compila

GitHub Actions lo compila en Windows en cada cambio (`.github/workflows/build.yml`).
Para publicar una versión nueva: subir la versión en `src-tauri/tauri.conf.json`
y `src-tauri/Cargo.toml`, y crear la etiqueta `vX.Y.Z`:

```bash
git tag v0.9.1 && git push origin v0.9.1
```

En local (requiere Rust y las Build Tools de Visual Studio):

```bash
npx @tauri-apps/cli@2.13.0 dev     # abrir para probar
npx @tauri-apps/cli@2.13.0 build   # generar el instalador
```

- `dist/index.html`: pantalla de arranque (logo, carga y aviso sin conexión). Aquí está la dirección del panel.
- `src-tauri/tauri.conf.json`: ventana e instalador.
- `app-icon.png`: origen de los iconos (`npx @tauri-apps/cli@2.13.0 icon app-icon.png`).

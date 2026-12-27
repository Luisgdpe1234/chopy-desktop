// Empaquetado de Chopy para Windows con Electron Forge.
// El instalador es Squirrel (el mismo tipo que usa Discord): un solo clic, sin
// asistente, con una animación mientras instala; abre la app al terminar y crea los
// accesos del escritorio y del menú Inicio. Se instala para el usuario, sin administrador.
const path = require("node:path");

const assets = (file) => path.join(__dirname, "assets", file);

// Traducciones del motor que se conservan: los idiomas de Chopy (en-US es obligatorio,
// es el de reserva). Las otras ~47 solo engordaban el instalador
const KEEP_LOCALES = new Set(["en-US", "en-GB", "es", "es-419", "fr", "pt-BR", "pt-PT", "de"]);

/** Al extraer Electron, borra las traducciones que no se usan */
async function pruneLocales({ buildPath }) {
  const fs = require("node:fs/promises");
  const dir = path.join(buildPath, "locales");
  for (const file of await fs.readdir(dir)) {
    if (!KEEP_LOCALES.has(path.basename(file, ".pak"))) await fs.rm(path.join(dir, file));
  }
}

module.exports = {
  packagerConfig: {
    name: "Chopy",
    executableName: "Chopy",
    icon: assets("icon"),
    asar: true,
    afterExtract: [pruneLocales],
    appCopyright: "© 2026 Chopy",
    // Fuera del paquete lo que solo sirve para compilar
    ignore: [/^\/out($|\/)/, /^\/scripts($|\/)/, /^\/assets\/loading\.gif$/, /^\/README\.md$/],
    win32metadata: {
      CompanyName: "Chopy",
      ProductName: "Chopy",
      FileDescription: "Chopy",
      InternalName: "Chopy",
    },
  },
  makers: [
    {
      name: "@electron-forge/maker-squirrel",
      config: {
        name: "Chopy",
        authors: "Chopy",
        description: "Chopy para Windows",
        setupExe: "Chopy-Setup.exe",
        setupIcon: assets("icon.ico"),
        // Animación que se ve mientras instala
        loadingGif: assets("loading.gif"),
        // Icono en Configuración → Aplicaciones (Squirrel lo pide como dirección web)
        iconUrl: "https://raw.githubusercontent.com/Luisgdpe1234/chopy-desktop/main/assets/icon.ico",
        noMsi: true,
      },
    },
  ],
};

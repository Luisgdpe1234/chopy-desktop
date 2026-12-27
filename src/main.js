// Chopy para Windows: una ventana propia que abre el panel publicado (la misma web,
// así se actualiza sola). Mientras carga se ve una pantalla de inicio con el logo; sin
// internet, un aviso con «Reintentar» en lugar de la página de error del navegador.
const { app, BrowserWindow, Menu, ipcMain, nativeTheme, screen, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

// Al instalar o desinstalar, Squirrel abre la app un momento para crear o quitar los
// accesos directos: en ese caso no se muestra nada
if (require("electron-squirrel-startup")) app.quit();

const APP_URL = "https://chopy-web.vercel.app";
const APP_ORIGIN = new URL(APP_URL).origin;
const ICON = path.join(__dirname, "..", "assets", "icon.ico");
const SPLASH = path.join(__dirname, "splash.html");

// Solo una ventana de Chopy: si se vuelve a abrir, se trae al frente la que ya está
if (!app.requestSingleInstanceLock()) app.quit();

// Mismo identificador que los accesos de Squirrel: un solo icono en la barra de tareas
app.setAppUserModelId("com.squirrel.Chopy.Chopy");
Menu.setApplicationMenu(null);

const background = () => (nativeTheme.shouldUseDarkColors ? "#121418" : "#efefef");

/* ---------- Tamaño y posición de la ventana, recordados entre aperturas ---------- */

const stateFile = () => path.join(app.getPath("userData"), "window-state.json");

function readState() {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile(), "utf8"));
    // Solo si sigue cabiendo en alguna pantalla (por si se desconectó un monitor)
    const visible = screen.getAllDisplays().some(({ workArea: a }) =>
      state.x >= a.x - 50 && state.y >= a.y - 50 && state.x < a.x + a.width && state.y < a.y + a.height,
    );
    return visible ? state : { maximized: state.maximized };
  } catch {
    return { maximized: true };
  }
}

function saveState(window) {
  try {
    const bounds = window.getNormalBounds();
    fs.writeFileSync(stateFile(), JSON.stringify({ ...bounds, maximized: window.isMaximized() }));
  } catch {
    // No poder guardarlo no es motivo para molestar
  }
}

/* ---------- Ventanas ---------- */

let splash = null;
let main = null;

function createSplash() {
  splash = new BrowserWindow({
    width: 340,
    height: 400,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    center: true,
    show: false,
    icon: ICON,
    title: "Chopy",
    backgroundColor: background(),
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true },
  });
  splash.loadFile(SPLASH);
  splash.once("ready-to-show", () => splash.show());
  splash.on("closed", () => {
    splash = null;
    // Cerrar el aviso sin conexión antes de que abra el panel cierra la app
    if (main && !main.isVisible()) app.quit();
  });
}

function createMain() {
  const state = readState();
  main = new BrowserWindow({
    width: state.width ?? 1366,
    height: state.height ?? 860,
    x: state.x,
    y: state.y,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    icon: ICON,
    title: "Chopy",
    backgroundColor: background(),
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true, spellcheck: true },
  });

  // Ventanas nuevas: las del panel se abren dentro; los enlaces a otras webs, en el navegador
  main.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(APP_ORIGIN)) return { action: "allow" };
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Sin internet a mitad de uso: el aviso con «Reintentar», no la página de error
  main.webContents.on("did-fail-load", (_event, code, _description, url, isMainFrame) => {
    if (!isMainFrame || code === -3 /* navegación cancelada */ || !url.startsWith("http")) return;
    if (!main.isVisible()) {
      splash?.webContents.send("chopy:state", "offline");
      return;
    }
    main.loadFile(SPLASH, { query: { mode: "offline" } });
  });

  // Ignora los cambios de título de la web: la ventana siempre se llama Chopy
  main.on("page-title-updated", (event) => event.preventDefault());
  main.on("close", () => saveState(main));
  main.on("closed", () => {
    main = null;
  });

  return state;
}

function loadPanel() {
  if (!main) return;
  splash?.webContents.send("chopy:state", "loading");
  main.loadURL(APP_URL).then(
    () => {
      if (main.isVisible()) return;
      // El panel ya cargó: aparece la ventana principal y se cierra la de inicio
      if (initialState.maximized) main.maximize();
      main.show();
      splash?.destroy();
    },
    () => {
      // El aviso de sin conexión ya lo muestra did-fail-load
    },
  );
}

let initialState = {};

app.whenReady().then(() => {
  createSplash();
  initialState = createMain();
  loadPanel();

  // «Reintentar» del aviso sin conexión (en la pantalla de inicio o dentro de la app)
  ipcMain.on("chopy:retry", () => loadPanel());
});

app.on("second-instance", () => {
  const window = main?.isVisible() ? main : splash;
  if (!window) return;
  if (window.isMinimized()) window.restore();
  window.focus();
});

app.on("window-all-closed", () => app.quit());

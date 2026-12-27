// Lo único que ven las páginas del programa: reintentar la conexión y saber si se está
// cargando o sin internet (para la pantalla de inicio y el aviso sin conexión)
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("chopy", {
  retry: () => ipcRenderer.send("chopy:retry"),
  onState: (callback) => ipcRenderer.on("chopy:state", (_event, state) => callback(state)),
});

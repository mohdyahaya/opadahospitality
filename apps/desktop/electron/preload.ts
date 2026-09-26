import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("opada", {
  database: {
    testConnection: () => ipcRenderer.invoke("database:test-connection"),
  },
});

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("opada", {
  database: {
    testConnection: () =>
      ipcRenderer.invoke("database:test-connection"),
  },

  business: {
    get: () => ipcRenderer.invoke("business:get"),

    save: (data) =>
      ipcRenderer.invoke("business:save", data),
  },

  roomTypes: {
    list: () =>
      ipcRenderer.invoke("room-type:list"),

    create: (data) =>
      ipcRenderer.invoke("room-type:create", data),

    update: (data) =>
      ipcRenderer.invoke("room-type:update", data),

    delete: (id) =>
      ipcRenderer.invoke("room-type:delete", id),
  },

  rooms: {
    list: () =>
      ipcRenderer.invoke("room:list"),

    create: (data) =>
      ipcRenderer.invoke("room:create", data),

    update: (data) =>
      ipcRenderer.invoke("room:update", data),

    delete: (id) =>
      ipcRenderer.invoke("room:delete", id),
  },
  
  guests: {
    list: () =>
      ipcRenderer.invoke("guest:list"),

    create: (data) =>
      ipcRenderer.invoke("guest:create", data),

    update: (data) =>
      ipcRenderer.invoke("guest:update", data),

    delete: (id) =>
      ipcRenderer.invoke("guest:delete", id),
  },
});
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mqttAPI', {
  connect: (config) => ipcRenderer.invoke('mqtt:connect', config),
  disconnect: () => ipcRenderer.invoke('mqtt:disconnect'),
  subscribe: (topic) => ipcRenderer.invoke('mqtt:subscribe', topic),
  unsubscribe: (topic) => ipcRenderer.invoke('mqtt:unsubscribe', topic),
  demoStart: () => ipcRenderer.invoke('demo:start'),
  demoStop: () => ipcRenderer.invoke('demo:stop'),
  onMessage: (cb) => ipcRenderer.on('mqtt:message', (_e, data) => cb(data)),
  onStatus: (cb) => ipcRenderer.on('mqtt:status', (_e, data) => cb(data)),
});

contextBridge.exposeInMainWorld('opcuaAPI', {
  connect: (config) => ipcRenderer.invoke('opcua:connect', config),
  disconnect: () => ipcRenderer.invoke('opcua:disconnect'),
  browse: (nodeId) => ipcRenderer.invoke('opcua:browse', nodeId),
  subscribe: (cfg) => ipcRenderer.invoke('opcua:subscribe', cfg),
  unsubscribe: (nodeId) => ipcRenderer.invoke('opcua:unsubscribe', nodeId),
  onValue: (cb) => ipcRenderer.on('opcua:value', (_e, data) => cb(data)),
  onStatus: (cb) => ipcRenderer.on('opcua:status', (_e, data) => cb(data)),
});

contextBridge.exposeInMainWorld('modbusAPI', {
  connect: (config) => ipcRenderer.invoke('modbus:connect', config),
  disconnect: () => ipcRenderer.invoke('modbus:disconnect'),
  start: (cfg) => ipcRenderer.invoke('modbus:start', cfg),
  stop: () => ipcRenderer.invoke('modbus:stop'),
  onValues: (cb) => ipcRenderer.on('modbus:values', (_e, data) => cb(data)),
  onStatus: (cb) => ipcRenderer.on('modbus:status', (_e, data) => cb(data)),
  onRegisterError: (cb) => ipcRenderer.on('modbus:register-error', (_e, data) => cb(data)),
});

contextBridge.exposeInMainWorld('winAPI', {
  minimize: () => ipcRenderer.invoke('win:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('win:maximize'),
  close: () => ipcRenderer.invoke('win:close'),
  // v1.2.0: native file picker (OPC UA certificate / private key files).
  pickFile: (options) => ipcRenderer.invoke('dialog:openFile', options),
});

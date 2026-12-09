const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const mqtt = require('mqtt');
const OpcuaClient = require('./opcua-client');
const ModbusClient = require('./modbus-client');

let mainWindow;
let mqttClient = null;
let opcuaClient = null;
let modbusClient = null;
let demoTimer = null;
const DEMO_TOPIC = 'mqtt-charts/demo';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'MQTT Charts',
    backgroundColor: '#0b0f17',
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  Menu.setApplicationMenu(null);
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  // Toggle DevTools with F12
  mainWindow.webContents.on('before-input-event', (e, input) => {
    if (input.key === 'F12') mainWindow.webContents.toggleDevTools();
  });

  // Dev smoke probe (MQTT_CHARTS_PROBE=1 only): boots demo OPC UA +
  // Modbus servers, drives the real UI (connect/subscribe/poll/charts),
  // logs a PROBE JSON line and quits. Not used in normal runs.
  if (process.env.MQTT_CHARTS_PROBE === '1') runProbe(mainWindow);
}

/* ─── Window controls ─── */
ipcMain.handle('win:minimize', () => { if (mainWindow) mainWindow.minimize(); });
ipcMain.handle('win:maximize', () => { if (mainWindow) { if (mainWindow.isMaximized()) mainWindow.unmaximize(); else mainWindow.maximize(); } });
ipcMain.handle('win:close', () => { if (mainWindow) mainWindow.close(); });

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  stopDemo();
  if (mqttClient) mqttClient.end(true);
  if (opcuaClient) opcuaClient.disconnect().catch(() => {});
  if (modbusClient) modbusClient.disconnect().catch(() => {});
  if (process.platform !== 'darwin') app.quit();
});

function sendToRenderer(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, data);
}

/* ─── OPC UA ─── */
ipcMain.handle('opcua:connect', async (_event, cfg) => {
  if (!opcuaClient) {
    opcuaClient = new OpcuaClient((ev) => {
      if (ev.type === 'status') sendToRenderer('opcua:status', ev);
      if (ev.type === 'value') sendToRenderer('opcua:value', ev);
    });
  }
  return opcuaClient.connect(cfg.endpointUrl, { samplingInterval: cfg.samplingInterval, auth: cfg.auth });
});

/* ─── File picker (v1.2.0: OPC UA certificate/key selection) ─── */
ipcMain.handle('dialog:openFile', async (_event, options) => {
  if (!mainWindow) return { canceled: true, filePaths: [] };
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: options && options.filters ? options.filters : [{ name: 'All Files', extensions: ['*'] }],
  });
  return result;
});

ipcMain.handle('opcua:disconnect', async () => {
  if (opcuaClient) return opcuaClient.disconnect();
  return { success: true };
});

ipcMain.handle('opcua:browse', async (_event, nodeId) => {
  if (opcuaClient) return opcuaClient.browse(nodeId);
  return { success: false, error: 'Not connected' };
});

ipcMain.handle('opcua:subscribe', async (_event, cfg) => {
  if (opcuaClient) return opcuaClient.subscribe(cfg.nodeId, cfg.samplingInterval, cfg.displayName);
  return { success: false, error: 'Not connected' };
});

ipcMain.handle('opcua:unsubscribe', async (_event, nodeId) => {
  if (opcuaClient) return opcuaClient.unsubscribe(nodeId);
  return { success: true };
});

/* ─── Modbus TCP ─── */
ipcMain.handle('modbus:connect', async (_event, cfg) => {
  if (!modbusClient) {
    modbusClient = new ModbusClient((ev) => {
      if (ev.type === 'status') sendToRenderer('modbus:status', ev);
      if (ev.type === 'values') sendToRenderer('modbus:values', ev);
      if (ev.type === 'register-error') sendToRenderer('modbus:register-error', ev);
    });
  }
  return modbusClient.connect(cfg.host, cfg.port, cfg.unitId);
});

ipcMain.handle('modbus:disconnect', async () => {
  if (modbusClient) return modbusClient.disconnect();
  return { success: true };
});

ipcMain.handle('modbus:start', async (_event, cfg) => {
  if (modbusClient) return modbusClient.startPolling(cfg.registers, cfg.intervalMs);
  return { success: false, error: 'Not connected' };
});

ipcMain.handle('modbus:stop', async () => {
  if (modbusClient) modbusClient.stopPolling();
  return { success: true };
});

/* ─── MQTT Connect ─── */
ipcMain.handle('mqtt:connect', async (_event, config) => {
  if (mqttClient) { mqttClient.end(true); mqttClient = null; }
  stopDemo();

  return new Promise((resolve) => {
    try {
      const opts = { reconnectPeriod: 5000, connectTimeout: 10000, clean: true };
      if (config.username) opts.username = config.username;
      if (config.password) opts.password = config.password;
      if (config.clientId) opts.clientId = config.clientId;

      mqttClient = mqtt.connect(config.url, opts);
      let resolved = false;

      mqttClient.on('connect', () => {
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send('mqtt:status', { status: 'connected' });
        if (!resolved) { resolved = true; resolve({ success: true }); }
      });

      mqttClient.on('error', (err) => {
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send('mqtt:status', { status: 'error', message: err.message });
        if (!resolved) { resolved = true; resolve({ success: false, error: err.message }); }
      });

      mqttClient.on('close', () => {
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send('mqtt:status', { status: 'disconnected' });
      });

      mqttClient.on('offline', () => {
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send('mqtt:status', { status: 'offline' });
      });

      mqttClient.on('message', (topic, payload) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          try {
            const json = JSON.parse(payload.toString());
            mainWindow.webContents.send('mqtt:message', { topic, payload: json });
          } catch (_e) {
            mainWindow.webContents.send('mqtt:message', { topic, payload: payload.toString(), raw: true });
          }
        }
      });
    } catch (err) {
      resolve({ success: false, error: err.message });
    }
  });
});

ipcMain.handle('mqtt:disconnect', async () => {
  stopDemo();
  if (mqttClient) { mqttClient.end(true); mqttClient = null; }
  return { success: true };
});

ipcMain.handle('mqtt:subscribe', async (_event, topic) => {
  if (mqttClient && mqttClient.connected) {
    return new Promise((resolve) => {
      mqttClient.subscribe(topic, { qos: 0 }, (err) => {
        resolve(err ? { success: false, error: err.message } : { success: true });
      });
    });
  }
  return { success: false, error: 'Not connected' };
});

ipcMain.handle('mqtt:unsubscribe', async (_event, topic) => {
  if (mqttClient && mqttClient.connected) {
    return new Promise((resolve) => {
      mqttClient.unsubscribe(topic, undefined, (err) => {
        resolve(err ? { success: false, error: err.message } : { success: true });
      });
    });
  }
  return { success: false, error: 'Not connected' };
});

/* ─── Demo Publisher (real MQTT round-trip) ─── */
ipcMain.handle('demo:start', async () => {
  if (demoTimer) return { success: true, topic: DEMO_TOPIC };
  if (!mqttClient || !mqttClient.connected) return { success: false, error: 'Not connected' };

  let t = 0;
  demoTimer = setInterval(() => {
    if (!mqttClient || !mqttClient.connected) { stopDemo(); return; }
    t += 0.15;
    const payload = {
      temperature: +(25 + Math.sin(t) * 5 + (Math.random() - 0.5) * 1.5).toFixed(2),
      humidity: +(60 + Math.cos(t * 0.7) * 10 + (Math.random() - 0.5) * 3).toFixed(2),
      pressure: +(1013 + Math.sin(t * 0.3) * 8 + (Math.random() - 0.5) * 2).toFixed(1),
      co2: Math.round(420 + Math.cos(t * 0.5) * 60 + (Math.random() - 0.5) * 15),
      pm25: +(35 + Math.sin(t * 1.2) * 20 + Math.abs(Math.random() - 0.5) * 10).toFixed(1),
    };
    mqttClient.publish(DEMO_TOPIC, JSON.stringify(payload), { qos: 0 });
  }, 250);

  return { success: true, topic: DEMO_TOPIC };
});

ipcMain.handle('demo:stop', async () => {
  stopDemo();
  return { success: true };
});

function stopDemo() {
  if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
}

/* ─── Dev smoke probe (MQTT_CHARTS_PROBE=1 only) ─────────────
   Starts local OPC UA + Modbus demo servers, drives the real UI
   through the preload bridges, and logs one PROBE JSON line:
   panels present, APIs present, and whether an OPC UA chart and a
   Modbus chart each received live values (legend values rendered).
   Quits the app when done. Never runs in normal use. */
async function runProbe(win) {
  // node-opcua via the esbuild bundle (see scripts/bundle-opcua.mjs).
  // The bundled demo server needs the nodeset folder (see test-opcua.js);
  // in a packaged app the nodesets live nested under node-opcua.
  const nodeFs = require('node:fs');
  const _nodesetCandidates = [
    path.join(__dirname, 'node_modules', 'node-opcua-nodesets', 'nodesets'),
    path.join(__dirname, 'node_modules', 'node-opcua', 'node_modules', 'node-opcua-nodesets', 'nodesets'),
  ];
  process.env.NODE_OPCUA_NODESETS_DIR = process.env.NODE_OPCUA_NODESETS_DIR
    || _nodesetCandidates.find((p) => nodeFs.existsSync(path.join(p, 'Opc.Ua.NodeSet2.xml')))
    || _nodesetCandidates[0];
  const { OPCUAServer, Variant, DataType } = require('./vendor/node-opcua.cjs');
  const Modbus = require('jsmodbus');
  const net = require('net');

  // OPC UA demo server: DemoDevice/Temperature, +0.5 every 500ms.
  // v1.2.0: a test user (probe / probe-pass) so the probe can verify
  // username/password auth through the real UI; anonymous stays allowed.
  let temp = 20;
  const opcServer = new OPCUAServer({
    port: 4841, resourcePath: '/UA/MqttChartsDemo',
    buildInfo: { productName: 'MqttChartsProbe', buildNumber: '1', buildDate: new Date() },
    userManager: { isValidUser: (userName, password) => userName === 'probe' && password === 'probe-pass' },
  });
  await opcServer.initialize();
  const as = opcServer.engine.addressSpace;
  const ns = as.getOwnNamespace();
  const dev = ns.addObject({ organizedBy: as.rootFolder.objects, browseName: 'DemoDevice' });
  ns.addVariable({
    componentOf: dev, browseName: 'Temperature', nodeId: 'ns=1;s=Temperature',
    dataType: 'Double', minimumSamplingInterval: 100,
    value: { get: () => new Variant({ dataType: DataType.Double, value: temp }) },
  });
  await opcServer.start();
  const tempTimer = setInterval(() => { temp = +(temp + 0.5).toFixed(2); }, 500);

  // Modbus demo server: holding register 0 = 250 (x0.1 -> 25.0 C).
  const holding = Buffer.alloc(200);
  holding.writeUInt16BE(250, 0);
  const tcpServer = new net.Server();
  const mbServer = new Modbus.server.TCP(tcpServer, {
    holding, input: Buffer.alloc(200), coils: Buffer.alloc(200), discrete: Buffer.alloc(200),
  });
  await new Promise((resolve) => tcpServer.listen(8502, '127.0.0.1', resolve));

  win.webContents.once('did-finish-load', () => {
    // v1.2.0: synthetic MQTT messages (no broker needed) so the probe
    // can verify the topic tree: 5 topics, 2 branches, 1 other root.
    setTimeout(() => {
      const msgs = [
        ['plant/line1/temp', { temp: 42.1 }],
        ['plant/line1/humidity', { humidity: 61.2 }],
        ['plant/line1/pressure', { pressure: 101.3 }],
        ['plant/line2/temp', { temp: 41.8 }],
        ['office/co2', { co2: 512 }],
      ];
      for (const [topic, payload] of msgs) {
        if (!win.isDestroyed()) win.webContents.send('mqtt:message', { topic, payload });
      }
    }, 1000);
    setTimeout(async () => {
      const out = { probe: 'mqtt-charts-v1.2.0' };
      try {
        const r = await win.webContents.executeJavaScript(`(async () => {
          const q = (s) => !!document.querySelector(s);
          const base = {
            chartJs: typeof Chart !== 'undefined',
            mqttPanel: q('#panel-connection'),
            opcuaPanel: q('#panel-opcua'),
            modbusPanel: q('#panel-modbus'),
            topicTreePanel: q('#panel-topics'),
            opcuaAuthUI: q('#opcua-auth-type') && q('#opcua-sec-policy') && q('#opcua-sec-mode'),
            mqttAPI: typeof window.mqttAPI !== 'undefined',
            opcuaAPI: typeof window.opcuaAPI !== 'undefined',
            modbusAPI: typeof window.modbusAPI !== 'undefined',
            winAPI: typeof window.winAPI !== 'undefined',
            chartSourceSelect: q('#chart-source'),
            navSections: document.querySelectorAll('.nav-sec').length,
          };
          if (!base.chartJs) return { ...base, error: 'Chart.js not loaded' };
          // Create one chart per new source, then feed them live data.
          const c1 = window.addChart({ title: 'Probe OPCUA', topic: 'opcua:ns=1;s=Temperature', source: 'opcua', mode: 'auto', fieldsFilter: ['value'] });
          const c2 = window.addChart({ title: 'Probe Modbus', topic: 'modbus:Temp', source: 'modbus', mode: 'auto', fieldsFilter: ['value'] });
          const oc = await window.opcuaAPI.connect({ endpointUrl: 'opc.tcp://127.0.0.1:4841/UA/MqttChartsDemo', samplingInterval: 500 });
          const os = oc.success ? await window.opcuaAPI.subscribe({ nodeId: 'ns=1;s=Temperature', samplingInterval: 500, displayName: 'Temperature' }) : oc;
          const mc = await window.modbusAPI.connect({ host: '127.0.0.1', port: 8502, unitId: 1 });
          const ms = mc.success ? await window.modbusAPI.start({ registers: [{ key: 'Temp', label: 'Temp', address: 0, regType: 'holding', datatype: 'uint16', scale: 0.1, unit: '°C' }], intervalMs: 500 }) : mc;
          await new Promise((r) => setTimeout(r, 5000));
          // v1.2.0: username/password auth through the real UI bridge.
          // Reconnect with credentials and re-subscribe the same node.
          const od = await window.opcuaAPI.disconnect();
          const ocAuth = await window.opcuaAPI.connect({ endpointUrl: 'opc.tcp://127.0.0.1:4841/UA/MqttChartsDemo', samplingInterval: 500, auth: { type: 'username', username: 'probe', password: 'probe-pass', securityPolicy: 'None', securityMode: 'None' } });
          const osAuth = ocAuth.success ? await window.opcuaAPI.subscribe({ nodeId: 'ns=1;s=Temperature', samplingInterval: 500, displayName: 'Temperature' }) : ocAuth;
          const ocBad = await window.opcuaAPI.connect({ endpointUrl: 'opc.tcp://127.0.0.1:4841/UA/MqttChartsDemo', samplingInterval: 500, auth: { type: 'username', username: 'probe', password: 'wrong-pass', securityPolicy: 'None', securityMode: 'None' } });
          await new Promise((r) => setTimeout(r, 1500));
          // v1.2.0: topic tree — leaves/branches, search filter, chart action.
          const treeLeaves = document.querySelectorAll('#topic-tree .tt-leaf').length;
          const treeBranches = document.querySelectorAll('#topic-tree .tt-branch').length;
          const search = document.querySelector('#topic-search');
          search.value = 'line1'; search.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise((r) => setTimeout(r, 800));
          const treeLeavesFiltered = document.querySelectorAll('#topic-tree .tt-leaf').length;
          const legends = [...document.querySelectorAll('.legend-val')].map((e) => e.textContent);
          const cards = document.querySelectorAll('.card').length;
          return { ...base, opcuaConnect: oc, opcuaSubscribe: os, modbusConnect: mc, modbusStart: ms, opcuaDisconnect: od, opcuaAuthConnect: ocAuth, opcuaAuthSubscribe: osAuth, opcuaBadPassword: ocBad, chartsCreated: [c1.id, c2.id], cards, legendValues: legends, treeLeaves, treeBranches, treeLeavesFiltered };
        })()`);
        Object.assign(out, r);
      } catch (e) { out.error = e.message; }
      console.log('PROBE ' + JSON.stringify(out));
      clearInterval(tempTimer);
      try { await opcServer.shutdown(); } catch { /* ignore */ }
      try { tcpServer.close(); } catch { /* ignore */ }
      app.quit();
    }, 4000);
  });
}

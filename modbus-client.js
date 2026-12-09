/* ─── Modbus TCP client (jsmodbus) ───────────────────────────
   Plain-Node wrapper, no Electron dependency: main.js wires the
   `emit` callback to webContents.send, test scripts wire it to
   assertions. Emits:
     { type:'status', status:'connected'|'disconnected'|'offline'|'error', message? }
     { type:'values', values:[{ key, label, address, regType, value, unit, timestamp }] }
     { type:'register-error', key, label, error }
   Register map entry:
     { key, label, address, regType:'holding'|'input',
       datatype:'uint16'|'int16'|'uint32'|'int32'|'float32'|'float32-swapped',
       scale, unit }
   NOTE on addresses: jsmodbus (like most Modbus stacks) uses
   0-based protocol addresses. A device manual that says
   "holding register 40001" usually means protocol address 0.
   The UI shows both so users do not have to guess.
   ─────────────────────────────────────────────────────────── */
const Modbus = require('jsmodbus');
const net = require('net');

const WORDS = { uint16: 1, int16: 1, uint32: 2, int32: 2, float32: 2, 'float32-swapped': 2 };

function decode(datatype, values) {
  if (!values || !values.length) return null;
  switch (datatype) {
    case 'int16': {
      const v = values[0];
      return v >= 0x8000 ? v - 0x10000 : v;
    }
    case 'uint32': return values[0] * 65536 + values[1];
    case 'int32': {
      const raw = values[0] * 65536 + values[1];
      return raw >= 0x80000000 ? raw - 0x100000000 : raw;
    }
    case 'float32': {
      const b = Buffer.alloc(4);
      b.writeUInt16BE(values[0], 0); b.writeUInt16BE(values[1], 2);
      return b.readFloatBE(0);
    }
    case 'float32-swapped': {
      const b = Buffer.alloc(4);
      b.writeUInt16BE(values[1], 0); b.writeUInt16BE(values[0], 2);
      return b.readFloatBE(0);
    }
    case 'uint16':
    default: return values[0];
  }
}

class ModbusClient {
  constructor(emit) {
    this.emit = emit || (() => {});
    this.socket = null;
    this.client = null;
    this.connected = false;
    this._wantConnect = false;
    this._reconnectTimer = null;
    this._pollTimer = null;
    this._polling = false;
    this.registers = [];
    this.intervalMs = 1000;
    this._cfg = null;
  }

  connect(host, port, unitId) {
    this._cfg = { host, port: port || 502, unitId: unitId == null ? 1 : unitId };
    this._wantConnect = true;
    return new Promise((resolve) => {
      let settled = false;
      const done = (r) => { if (!settled) { settled = true; resolve(r); } };
      const socket = new net.Socket();
      this.socket = socket;
      this.client = new Modbus.client.TCP(socket, this._cfg.unitId);
      socket.on('connect', () => {
        this.connected = true;
        this.emit({ type: 'status', status: 'connected' });
        done({ success: true });
      });
      socket.on('error', (err) => {
        if (!this.connected) {
          this.emit({ type: 'status', status: 'error', message: err.message });
          done({ success: false, error: err.message });
        }
      });
      socket.on('close', () => {
        const was = this.connected;
        this.connected = false;
        if (this._wantConnect) {
          this.emit({ type: 'status', status: 'offline', message: was ? 'connection lost, reconnecting…' : 'connection closed' });
          this._scheduleReconnect();
        } else {
          this.emit({ type: 'status', status: 'disconnected' });
        }
      });
      try {
        socket.connect({ host: this._cfg.host, port: this._cfg.port });
      } catch (err) {
        done({ success: false, error: err.message });
      }
      // Give the socket up to 10s to connect before reporting failure.
      setTimeout(() => { if (!settled && !this.connected) done({ success: false, error: 'connect timeout' }); }, 10000);
    });
  }

  _scheduleReconnect() {
    if (this._reconnectTimer || !this._wantConnect) return;
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      if (!this._wantConnect) return;
      this.connect(this._cfg.host, this._cfg.port, this._cfg.unitId).catch(() => {});
    }, 3000);
  }

  async disconnect() {
    this._wantConnect = false;
    this.stopPolling();
    if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null; }
    if (this.socket) {
      try { this.socket.destroy(); } catch { /* ignore */ }
      this.socket = null; this.client = null;
    }
    this.connected = false;
    this.emit({ type: 'status', status: 'disconnected' });
    return { success: true };
  }

  startPolling(registers, intervalMs) {
    this.registers = (registers || []).map((r) => ({ ...r }));
    this.intervalMs = intervalMs || 1000;
    this.stopPolling();
    this._pollTimer = setInterval(() => { this.pollOnce().catch(() => {}); }, this.intervalMs);
    this.pollOnce().catch(() => {});
    return { success: true, count: this.registers.length };
  }

  stopPolling() {
    if (this._pollTimer) { clearInterval(this._pollTimer); this._pollTimer = null; }
  }

  async pollOnce() {
    if (!this.client || !this.connected || this._polling) return null;
    if (!this.registers.length) return { values: [] };
    this._polling = true;
    const out = [];
    try {
      for (const reg of this.registers) {
        const count = WORDS[reg.datatype] || 1;
        try {
          const resp = reg.regType === 'input'
            ? await this.client.readInputRegisters(reg.address, count)
            : await this.client.readHoldingRegisters(reg.address, count);
          const values = resp && resp.response && resp.response.body && resp.response.body.values;
          const raw = decode(reg.datatype, values);
          if (raw == null || Number.isNaN(raw)) continue;
          const value = raw * (reg.scale == null ? 1 : reg.scale);
          out.push({ key: reg.key, label: reg.label, address: reg.address, regType: reg.regType, value, unit: reg.unit || '', timestamp: new Date().toISOString() });
        } catch (err) {
          this.emit({ type: 'register-error', key: reg.key, label: reg.label, error: err.message });
        }
      }
      if (out.length) this.emit({ type: 'values', values: out });
      return { values: out };
    } finally {
      this._polling = false;
    }
  }
}

module.exports = ModbusClient;
module.exports.decode = decode;

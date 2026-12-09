/* Local Modbus TCP round-trip test (no Electron needed):
   starts a jsmodbus TCP server with preset registers, connects
   ModbusClient, polls, asserts decoded values (incl. scale,
   int16 sign, float32).
   Usage: node test-modbus.js */
const Modbus = require('jsmodbus');
const net = require('net');
const ModbusClient = require('./modbus-client');

const PORT = 8502;

function buildServerBuffers() {
  const holding = Buffer.alloc(200);
  const input = Buffer.alloc(200);
  // holding[0] = 250 (uint16, scale 0.1 -> 25.0)
  holding.writeUInt16BE(250, 0);
  // holding[2] = -5 (int16)
  holding.writeInt16BE(-5, 4);
  // holding[10..11] = 3.14 (float32, ABCD)
  holding.writeFloatBE(3.14, 20);
  // holding[12..13] = 70000 (uint32)
  holding.writeUInt32BE(70000, 24);
  // input[0] = 60 (uint16, scale 1 -> 60)
  input.writeUInt16BE(60, 0);
  return { holding, input };
}

async function main() {
  const { holding, input } = buildServerBuffers();
  const tcpServer = new net.Server();
  const modbusServer = new Modbus.server.TCP(tcpServer, {
    holding,
    input,
    coils: Buffer.alloc(200),
    discrete: Buffer.alloc(200),
  });
  await new Promise((resolve, reject) => {
    tcpServer.once('error', reject);
    tcpServer.listen(PORT, '127.0.0.1', resolve);
  });
  console.log('modbus demo server up on 127.0.0.1:' + PORT);

  const batches = [];
  const statuses = [];
  const regErrors = [];
  const client = new ModbusClient((ev) => {
    if (ev.type === 'values') batches.push(ev.values);
    if (ev.type === 'status') statuses.push(ev.status);
    if (ev.type === 'register-error') regErrors.push(ev);
  });

  const c = await client.connect('127.0.0.1', PORT, 1);
  if (!c.success) throw new Error('connect failed: ' + c.error);
  console.log('client connected, statuses:', statuses.join(','));

  const registers = [
    { key: 'temp', label: 'Temp', address: 0, regType: 'holding', datatype: 'uint16', scale: 0.1, unit: '°C' },
    { key: 'offset', label: 'Offset', address: 2, regType: 'holding', datatype: 'int16', scale: 1, unit: '' },
    { key: 'pi', label: 'Pi', address: 10, regType: 'holding', datatype: 'float32', scale: 1, unit: '' },
    { key: 'counter', label: 'Counter', address: 12, regType: 'holding', datatype: 'uint32', scale: 1, unit: '' },
    { key: 'hum', label: 'Humidity', address: 0, regType: 'input', datatype: 'uint16', scale: 1, unit: '%RH' },
  ];
  client.startPolling(registers, 500);
  await new Promise((r) => setTimeout(r, 1800));
  client.stopPolling();

  if (regErrors.length) throw new Error('register errors: ' + JSON.stringify(regErrors));
  if (!batches.length) throw new Error('no value batches received');
  const last = {};
  for (const b of batches) for (const v of b) last[v.key] = v.value;
  console.log('last values:', JSON.stringify(last));
  const expect = { temp: 25.0, offset: -5, pi: 3.14, counter: 70000, hum: 60 };
  for (const [k, want] of Object.entries(expect)) {
    const got = last[k];
    if (got == null) throw new Error(`missing ${k}`);
    if (Math.abs(got - want) > 0.001) throw new Error(`${k}: expected ${want}, got ${got}`);
  }
  console.log(`received ${batches.length} poll batches, all values correct`);

  await client.disconnect();
  await new Promise((r) => tcpServer.close(r));
  try { modbusServer && modbusServer.close && modbusServer.close(); } catch { /* ignore */ }
  console.log('MODBUS TEST PASSED');
  process.exit(0);
}

main().catch((err) => { console.error('MODBUS TEST FAILED:', err.message); process.exit(1); });

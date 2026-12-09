/* Local OPC UA round-trip test (no Electron needed):
   starts a demo OPC UA server with a changing Temperature node,
   connects OPCUAClient, browses, subscribes, asserts values flow.
   Usage: node test-opcua.js */
/* Uses the esbuild bundle (vendor/node-opcua.cjs) — the same artifact
   the Electron app loads — so the test validates what actually ships.
   The bundle's server code locates standard nodeset XML files via
   import.meta.dirname, which esbuild cannot resolve; point it at the
   real folder with NODE_OPCUA_NODESETS_DIR (server-only path — the
   app itself only uses the OPC UA client and never touches this).
   npm may hoist node-opcua-nodesets top-level or nest it under
   node-opcua, so try both locations. */
const nodePath = require('node:path');
const nodeFs = require('node:fs');
const _nodesetCandidates = [
  nodePath.join(__dirname, 'node_modules', 'node-opcua-nodesets', 'nodesets'),
  nodePath.join(__dirname, 'node_modules', 'node-opcua', 'node_modules', 'node-opcua-nodesets', 'nodesets'),
];
process.env.NODE_OPCUA_NODESETS_DIR = process.env.NODE_OPCUA_NODESETS_DIR
  || _nodesetCandidates.find((p) => nodeFs.existsSync(nodePath.join(p, 'Opc.Ua.NodeSet2.xml')))
  || _nodesetCandidates[0];
const { OPCUAServer, Variant, DataType } = require('./vendor/node-opcua.cjs');
const OpcuaClient = require('./opcua-client');

const PORT = 4841;
const ENDPOINT = `opc.tcp://127.0.0.1:${PORT}/UA/MqttChartsDemo`;

async function main() {
  let temp = 20.0;
  const server = new OPCUAServer({
    port: PORT,
    resourcePath: '/UA/MqttChartsDemo',
    buildInfo: { productName: 'MqttChartsDemo', buildNumber: '1', buildDate: new Date() },
  });
  await server.initialize();
  const addressSpace = server.engine.addressSpace;
  const namespace = addressSpace.getOwnNamespace();
  const device = namespace.addObject({ organizedBy: addressSpace.rootFolder.objects, browseName: 'DemoDevice' });
  namespace.addVariable({
    componentOf: device,
    browseName: 'Temperature',
    nodeId: 'ns=1;s=Temperature',
    dataType: 'Double',
    value: { get: () => new Variant({ dataType: DataType.Double, value: temp }) },
  });
  namespace.addVariable({
    componentOf: device,
    browseName: 'Pressure',
    nodeId: 'ns=1;s=Pressure',
    dataType: 'Double',
    value: { get: () => new Variant({ dataType: DataType.Double, value: 1013.25 }) },
  });
  await server.start();
  console.log('demo server up:', ENDPOINT);

  const ticker = setInterval(() => { temp = +(temp + 0.5).toFixed(2); }, 500);

  const received = [];
  const statuses = [];
  const client = new OpcuaClient((ev) => {
    if (ev.type === 'value') received.push(ev);
    if (ev.type === 'status') statuses.push(ev.status);
  });

  const c = await client.connect(ENDPOINT, { samplingInterval: 500 });
  if (!c.success) throw new Error('connect failed: ' + c.error);
  console.log('client connected, statuses:', statuses.join(','));

  const b = await client.browse('i=85'); // ObjectsFolder
  if (!b.success) throw new Error('browse failed: ' + b.error);
  const hasDevice = b.references.some((r) => r.browseName === 'DemoDevice');
  console.log(`browse ObjectsFolder: ${b.references.length} refs, DemoDevice present: ${hasDevice}`);
  if (!hasDevice) throw new Error('DemoDevice missing from browse');

  const b2 = await client.browse('ns=1;s=Temperature');
  console.log('browse Temperature node refs:', b2.references.length);

  const s = await client.subscribe('ns=1;s=Temperature', 500, 'Temperature');
  if (!s.success) throw new Error('subscribe failed: ' + s.error);
  const sDup = await client.subscribe('ns=1;s=Temperature', 500, 'Temperature');
  console.log('duplicate subscribe handled:', sDup.duplicate === true);

  await new Promise((r) => setTimeout(r, 4000));
  console.log(`received ${received.length} value events`);
  if (received.length < 2) throw new Error('expected >= 2 value events');
  const vals = received.map((e) => e.value);
  console.log('values:', vals.slice(0, 6).join(', '), '…');
  if (!vals.every((v) => typeof v === 'number' && v >= 20 && v < 40)) throw new Error('values out of range: ' + vals.join(','));
  if (received[0].dataType !== 'Double') throw new Error('expected dataType Double, got ' + received[0].dataType);
  const increasing = vals[vals.length - 1] > vals[0];
  console.log('values increasing over time:', increasing);
  if (!increasing) throw new Error('values did not increase (server ticker not observed)');

  const u = await client.unsubscribe('ns=1;s=Temperature');
  if (!u.success) throw new Error('unsubscribe failed');
  await client.disconnect();
  clearInterval(ticker);
  await server.shutdown();
  console.log('OPC UA TEST PASSED');
  process.exit(0);
}

main().catch((err) => { console.error('OPC UA TEST FAILED:', err.message); process.exit(1); });

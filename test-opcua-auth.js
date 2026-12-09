/* Local OPC UA auth test (no Electron needed):
   starts a demo OPC UA server with a test user (ops / s3cret) and a
   trusted user certificate, then exercises OpcuaClient.connect()
   with every auth type through the real wrapper:
     1. anonymous (regression — v1.1.0 behaviour)
     2. username + password
     3. username + password over Basic256Sha256 / SignAndEncrypt
     4. X.509 user certificate (skipped when openssl is unavailable)
     5. wrong password -> success:false
     6. untrusted user certificate -> success:false (skip w/o openssl)
     7. unknown auth type -> success:false
   Usage: node test-opcua-auth.js
   Certificate cases need openssl on PATH (Git for Windows ships it);
   when missing they print a warning and are skipped, not failed. */
/* The client auto-accepts the demo server's self-signed application
   certificate (test-only; production servers use a trusted CA). */
process.env.NODE_OPCUA_AUTO_ACCEPT_CERTS = 'true';
const nodePath = require('node:path');
const nodeFs = require('node:fs');
const nodeOs = require('node:os');
const { execSync } = require('node:child_process');
const _nodesetCandidates = [
  nodePath.join(__dirname, 'node_modules', 'node-opcua-nodesets', 'nodesets'),
  nodePath.join(__dirname, 'node_modules', 'node-opcua', 'node_modules', 'node-opcua-nodesets', 'nodesets'),
];
process.env.NODE_OPCUA_NODESETS_DIR = process.env.NODE_OPCUA_NODESETS_DIR
  || _nodesetCandidates.find((p) => nodeFs.existsSync(nodePath.join(p, 'Opc.Ua.NodeSet2.xml')))
  || _nodesetCandidates[0];
const { OPCUAServer, OPCUACertificateManager, Variant, DataType } = require('./vendor/node-opcua.cjs');
const OpcuaClient = require('./opcua-client');

const PORT = 4843;
const ENDPOINT = `opc.tcp://127.0.0.1:${PORT}/UA/MqttChartsAuthDemo`;

function pemToDer(pemText) {
  const b64 = pemText.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  return Buffer.from(b64, 'base64');
}

function hasOpenssl() {
  try { execSync('openssl version', { stdio: 'ignore' }); return true; }
  catch { return false; }
}

function genUserCert(dir, cn) {
  const key = nodePath.join(dir, `${cn}-key.pem`);
  const crt = nodePath.join(dir, `${cn}-cert.pem`);
  execSync(`openssl req -x509 -newkey rsa:2048 -keyout "${key}" -out "${crt}" -days 365 -nodes -subj "/CN=${cn}" -addext "extendedKeyUsage=clientAuth" -addext "subjectAltName=URI:urn:opcua:user:${cn}"`, { stdio: 'pipe' });
  return { certFile: crt, keyFile: key, certDer: pemToDer(nodeFs.readFileSync(crt, 'utf8')) };
}

const initCM = (cm) => new Promise((resolve, reject) => cm.initialize((err) => (err ? reject(err) : resolve())));

async function main() {
  const tmpRoot = nodeFs.mkdtempSync(nodePath.join(nodeOs.tmpdir(), 'mqtt-charts-auth-'));
  const withCerts = hasOpenssl();
  if (!withCerts) console.log('WARNING: openssl not on PATH — certificate cases (4, 6) skipped');
  let userCert = null;
  let rogueCert = null;
  if (withCerts) {
    userCert = genUserCert(tmpRoot, 'testuser');
    rogueCert = genUserCert(tmpRoot, 'rogueuser');
    console.log('user certs generated in', tmpRoot);
  }

  let temp = 20.0;
  const userCM = new OPCUACertificateManager({ rootFolder: nodePath.join(tmpRoot, 'userPKI') });
  await initCM(userCM);
  if (userCert) userCM.trustCertificate(userCert.certDer);
  const serverCM = new OPCUACertificateManager({
    rootFolder: nodePath.join(tmpRoot, 'serverPKI'),
    // Test-only: auto-accept the client's auto-generated self-signed app
    // certificate on the secure channel (dev-mode behaviour). The user
    // certificate manager below deliberately does NOT auto-accept —
    // user certs always require explicit trust (case 6 proves it).
    automaticallyAcceptUnknownCertificate: true,
  });
  await initCM(serverCM);
  const server = new OPCUAServer({
    port: PORT,
    resourcePath: '/UA/MqttChartsAuthDemo',
    buildInfo: { productName: 'MqttChartsAuthDemo', buildNumber: '1', buildDate: new Date() },
    userManager: { isValidUser: (u, p) => u === 'ops' && p === 's3cret' },
    userCertificateManager: userCM,
    serverCertificateManager: serverCM,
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
  await server.start();
  console.log('auth demo server up:', ENDPOINT);

  const ticker = setInterval(() => { temp = +(temp + 0.5).toFixed(2); }, 500);

  let received = [];
  const client = new OpcuaClient((ev) => { if (ev.type === 'value') received.push(ev); });

  async function flowCase(name, auth) {
    received = [];
    const c = await client.connect(ENDPOINT, { samplingInterval: 500, auth });
    if (!c.success) throw new Error(`${name}: connect failed: ${c.error}`);
    const s = await client.subscribe('ns=1;s=Temperature', 500, 'Temperature');
    if (!s.success) throw new Error(`${name}: subscribe failed: ${s.error}`);
    await new Promise((r) => setTimeout(r, 3000));
    console.log(`${name}: ${received.length} value events, first values: ${received.map((e) => e.value).slice(0, 3).join(', ')}`);
    if (received.length < 2) throw new Error(`${name}: expected >= 2 value events`);
    if (!received.every((e) => typeof e.value === 'number' && e.value >= 20 && e.value < 40)) throw new Error(`${name}: values out of range`);
    await client.disconnect();
  }

  async function failCase(name, auth) {
    const c = await client.connect(ENDPOINT, { samplingInterval: 500, auth });
    console.log(`${name}: success=${c.success} error=${c.error || ''}`);
    if (c.success) throw new Error(`${name}: expected connect to fail but it succeeded`);
    await client.disconnect();
  }

  // 1. anonymous (v1.1.0 regression)
  await flowCase('1 anonymous', { type: 'anonymous' });
  // 2. username + password
  await flowCase('2 username/password', { type: 'username', username: 'ops', password: 's3cret' });
  // 3. username + password over a signed+encrypted channel
  await flowCase('3 username/password + Basic256Sha256/SignAndEncrypt', {
    type: 'username', username: 'ops', password: 's3cret',
    securityPolicy: 'Basic256Sha256', securityMode: 'SignAndEncrypt',
  });
  // 4. X.509 user certificate
  if (withCerts) {
    await flowCase('4 X.509 certificate', {
      type: 'certificate',
      userCertificateFile: userCert.certFile,
      userPrivateKeyFile: userCert.keyFile,
    });
  }
  // 5. wrong password must be rejected
  await failCase('5 wrong password', { type: 'username', username: 'ops', password: 'wrong-pass' });
  // 6. untrusted user certificate must be rejected
  if (withCerts) {
    await failCase('6 untrusted certificate', {
      type: 'certificate',
      userCertificateFile: rogueCert.certFile,
      userPrivateKeyFile: rogueCert.keyFile,
    });
  }
  // 7. unknown auth type must fail cleanly (no crash, success:false)
  await failCase('7 unknown auth type', { type: 'kerberos' });

  clearInterval(ticker);
  await client.disconnect();
  await server.shutdown();
  try { nodeFs.rmSync(tmpRoot, { recursive: true, force: true }); } catch { /* ignore */ }
  console.log('OPC UA AUTH TEST PASSED');
  process.exit(0);
}

main().catch((err) => { console.error('OPC UA AUTH TEST FAILED:', err.message); process.exit(1); });

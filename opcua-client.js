/* ─── OPC UA client (node-opcua) ─────────────────────────────
   Plain-Node wrapper, no Electron dependency: main.js wires the
   `emit` callback to webContents.send, test scripts wire it to
   assertions. Emits:
     { type:'status', status:'connected'|'disconnected'|'offline'|'reconnecting'|'error', message? }
     { type:'value', nodeId, displayName, value, dataType, quality, timestamp }
   ─────────────────────────────────────────────────────────── */
/* node-opcua v2 is ESM-only, and Electron 33's Node 20 cannot import()
   it: the named export `Crypto` from CJS @peculiar/webcrypto is not
   statically detectable, so the ESM loader throws. The postinstall
   script bundles node-opcua to vendor/node-opcua.cjs with esbuild,
   which resolves that interop at bundle time; this file requires the
   bundle with plain require(). */
const {
  OPCUAClient, AttributeIds, TimestampsToReturn,
  ClientSubscription, ClientMonitoredItem, DataType,
  UserTokenType, MessageSecurityMode, SecurityPolicy,
} = require('./vendor/node-opcua.cjs');
const nodeFs = require('node:fs');

/* ─── Auth options (v1.2.0) ───────────────────────────────
   opts.auth = {
     type: 'anonymous' | 'username' | 'certificate',   // default 'anonymous'
     username, password,                               // type 'username'
     userCertificateFile, userPrivateKeyFile,          // type 'certificate'
       // user cert: .pem or .der (converted to DER below);
       // private key: PEM text (node-opcua accepts a PEM string)
     securityPolicy, securityMode,                     // secure channel:
       // 'None' | 'Basic128Rsa15' | 'Basic256' | 'Basic256Sha256' |
       // 'Aes128_Sha256_RsaOaep' | 'Aes256_Sha256_RsaPss' and
       // 'None' | 'Sign' | 'SignAndEncrypt' (both default 'None')
     certificateFile, privateKeyFile,                  // optional application
       // certificate for the secure channel; node-opcua auto-generates a
       // self-signed one when omitted
   }
   Patterns follow node-opcua issue #668 and the FUXA (MIT) OPC UA
   driver structure; no code copied from either. Passwords are never
   logged; they are only passed to createSession(). */
const SECURITY_POLICIES = ['None', 'Basic128Rsa15', 'Basic256', 'Basic256Sha256', 'Aes128_Sha256_RsaOaep', 'Aes256_Sha256_RsaPss'];
const SECURITY_MODES = ['None', 'Sign', 'SignAndEncrypt'];

function pemToDer(pemText) {
  const b64 = pemText.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  return Buffer.from(b64, 'base64');
}

function readCertificateAsDer(filePath) {
  const raw = nodeFs.readFileSync(filePath);
  if (raw.length > 1 && raw[0] === 0x30) return raw; // DER: starts with SEQUENCE
  return pemToDer(raw.toString('utf8'));
}

function buildIdentity(auth) {
  if (!auth || auth.type === 'anonymous') return null; // createSession() defaults to anonymous
  if (auth.type === 'username') {
    if (!auth.username || !auth.password) throw new Error('Username and password are required for username authentication');
    return { type: UserTokenType.UserName, userName: auth.username, password: auth.password };
  }
  if (auth.type === 'certificate') {
    if (!auth.userCertificateFile || !auth.userPrivateKeyFile) {
      throw new Error('User certificate and private key files are required for certificate authentication');
    }
    return {
      type: UserTokenType.Certificate,
      certificateData: readCertificateAsDer(auth.userCertificateFile),
      // Raw PEM is deprecated by node-opcua in favour of keyOperations, but
      // still supported; keyOperationsFromPrivateKey is not re-exported by
      // the top-level node-opcua bundle, so PEM stays the portable choice.
      privateKey: nodeFs.readFileSync(auth.userPrivateKeyFile, 'utf8'),
    };
  }
  throw new Error(`Unknown auth type: ${auth.type}`);
}

const NODE_CLASS_NAMES = {
  0: 'Unspecified', 1: 'Object', 2: 'Variable', 4: 'Method',
  8: 'ObjectType', 16: 'VariableType', 32: 'ReferenceType',
  64: 'DataType', 128: 'View',
};

class OpcuaClient {
  constructor(emit) {
    this.emit = emit || (() => {});
    this.client = null;
    this.session = null;
    this.subscription = null;
    this.monitored = new Map(); // nodeId -> { item, displayName }
    this.connected = false;
  }

  // v1.1.0: anonymous only. v1.2.0: opts.auth (see header comment);
  // securityPolicy/securityMode select the secure channel, auth selects
  // the session identity. No app certificate needed: node-opcua
  // auto-generates one for Sign/SignAndEncrypt when not given.
  async connect(endpointUrl, opts = {}) {
    await this.disconnect();
    const samplingDefault = opts.samplingInterval || 1000;
    this._samplingDefault = samplingDefault;
    const auth = opts.auth || { type: 'anonymous' };
    const securityPolicy = SECURITY_POLICIES.includes(auth.securityPolicy) ? auth.securityPolicy : 'None';
    const securityMode = SECURITY_MODES.includes(auth.securityMode) ? auth.securityMode : 'None';
    const clientOptions = {
      endpointMustExist: false,
      connectionStrategy: { initialDelay: 1000, maxRetry: 5, maxDelay: 5000 },
      keepSessionAlive: true,
      requestedSessionTimeout: 60000,
      securityMode: MessageSecurityMode[securityMode],
      securityPolicy: SecurityPolicy[securityPolicy],
    };
    if (auth.certificateFile) clientOptions.certificateFile = auth.certificateFile;
    if (auth.privateKeyFile) clientOptions.privateKeyFile = auth.privateKeyFile;
    this.client = OPCUAClient.create(clientOptions);
    this.client.on('backoff', (retry, delay) => {
      this.emit({ type: 'status', status: 'reconnecting', message: `retry ${retry} in ${delay}ms` });
    });
    this.client.on('connection_lost', () => {
      this.connected = false;
      this.emit({ type: 'status', status: 'offline', message: 'connection lost, reconnecting…' });
    });
    try {
      await this.client.connect(endpointUrl);
      this.session = await this.client.createSession(buildIdentity(auth));
      this.subscription = ClientSubscription.create(this.session, {
        requestedPublishingInterval: 1000,
        requestedLifetimeCount: 100,
        requestedMaxKeepAliveCount: 10,
        maxNotificationsPerPublish: 100,
        publishingEnabled: true,
        priority: 10,
      });
      this.subscription.on('terminated', () => { this.subscription = null; });
      this.connected = true;
      this.emit({ type: 'status', status: 'connected' });
      return { success: true };
    } catch (err) {
      this.connected = false;
      this.emit({ type: 'status', status: 'error', message: err.message });
      await this._cleanup().catch(() => {});
      return { success: false, error: err.message };
    }
  }

  async browse(nodeId) {
    if (!this.session) return { success: false, error: 'Not connected' };
    try {
      // NodeId strings only: i=84 RootFolder, i=85 ObjectsFolder,
      // ns=2;s=MyNode, ns=2;i=1001. Bare browse names do not resolve.
      const target = nodeId || 'i=84';
      const result = await this.session.browse(target);
      const refs = (result.references || []).map((r) => ({
        nodeId: r.nodeId.toString(),
        browseName: r.browseName ? r.browseName.name : '',
        displayName: r.displayName ? r.displayName.text : '',
        nodeClass: r.nodeClass,
        nodeClassName: NODE_CLASS_NAMES[r.nodeClass] || String(r.nodeClass),
      }));
      return { success: true, nodeId: target, references: refs };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async readDataType(nodeId) {
    if (!this.session) return null;
    try {
      const dv = await this.session.read({ nodeId, attributeId: AttributeIds.DataType });
      const dt = dv.value && dv.value.value;
      return dt ? dt.toString() : null;
    } catch { return null; }
  }

  async subscribe(nodeId, samplingInterval, displayName) {
    if (!this.session || !this.subscription) return { success: false, error: 'Not connected' };
    if (this.monitored.has(nodeId)) return { success: true, duplicate: true };
    try {
      const item = ClientMonitoredItem.create(
        this.subscription,
        { nodeId, attributeId: AttributeIds.Value },
        { samplingInterval: samplingInterval || this._samplingDefault || 1000, discardOldest: true, queueSize: 10 },
        TimestampsToReturn.Both,
      );
      item.on('changed', (dataValue) => {
        const v = dataValue.value || {};
        this.emit({
          type: 'value',
          nodeId,
          displayName: displayName || nodeId,
          value: v.value,
          dataType: typeof v.dataType === 'number' ? (DataType[v.dataType] || String(v.dataType)) : String(v.dataType || ''),
          quality: dataValue.statusCode ? dataValue.statusCode.toString() : '',
          timestamp: dataValue.serverTimestamp ? dataValue.serverTimestamp.toISOString() : new Date().toISOString(),
        });
      });
      item.on('err', (err) => {
        this.emit({ type: 'status', status: 'error', message: `monitor ${nodeId}: ${err.message}` });
      });
      this.monitored.set(nodeId, { item, displayName: displayName || nodeId });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async unsubscribe(nodeId) {
    const m = this.monitored.get(nodeId);
    if (!m) return { success: true, missing: true };
    try { await m.item.terminate(); } catch { /* already gone */ }
    this.monitored.delete(nodeId);
    return { success: true };
  }

  async _cleanup() {
    for (const [, m] of this.monitored) { try { await m.item.terminate(); } catch { /* ignore */ } }
    this.monitored.clear();
    if (this.subscription) { try { await this.subscription.terminate(); } catch { /* ignore */ } this.subscription = null; }
    if (this.session) { try { await this.session.close(); } catch { /* ignore */ } this.session = null; }
    if (this.client) { try { await this.client.disconnect(); } catch { /* ignore */ } this.client = null; }
    this.connected = false;
  }

  async disconnect() {
    const had = !!(this.client || this.session || this.subscription || this.monitored.size);
    await this._cleanup();
    if (had) this.emit({ type: 'status', status: 'disconnected' });
    return { success: true };
  }
}

module.exports = OpcuaClient;

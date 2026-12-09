/* ═══════════════════════════════════════════════════════
   MQTT Charts — Commercial Edition
   bezier curves · gradient fills · auto-demo · BI dashboard
   ═══════════════════════════════════════════════════════ */
const PALETTE = ['#3b82f6','#10b981','#f59e0b','#ef4444','#a855f7','#06b6d4','#fb923c','#ec4899','#84cc16','#e879f9'];
const STORE_KEY = 'mqtt-charts-v6';

/* ─── Time ranges (ms) ─── */
const TIME_RANGES = {
  '30s': 30000, '1m': 60000, '2m': 120000, '5m': 300000,
  '15m': 900000, '30m': 1800000, '1h': 3600000, '2h': 7200000, 'all': 0,
};

/* ─── Default limits config ─── */
const DLIMITS = {upper:{value:100,color:'#ef4444',label:'Upper',on:false},lower:{value:0,color:'#ef4444',label:'Lower',on:false}};
const DEFAULT_TIME_RANGE = '5m';

/* ─── i18n ─── */
const I18N = {
  zh:{appTitle:'MQTT 实时图表',connection:'连接',brokerUrl:'Broker 地址',username:'用户',password:'密码',clientId:'客户端 ID',connect:'连接',disconnect:'断开',testConnection:'⚡ 测试连接 & 演示',charts:'图表',spacing:'间距',clearData:'清除数据',startDemo:'▶ 启动演示数据',addChart:'添加图表',editChart:'编辑图表',chartTitle:'图表标题',mqttTopic:'MQTT 主题',chartMode:'模式',autoMode:'自动多线',manualMode:'自定义表达式',expression:'值表达式',expressionHint:'用 data 访问 JSON',fieldsFilter:'字段过滤',fieldsFilterHint:'逗号分隔。留空 = 显示所有数字字段。',maxPoints:'最大点数',timeRange:'时间范围',allTime:'全部',lineColor:'颜色',yAxisLabel:'Y 轴标签',cancel:'取消',save:'保存',export:'导出 CSV',noChartsTitle:'暂无图表',noChartsDesc:'连接 MQTT 后创建图表。',orTest:'或点击 <strong>测试连接 & 演示</strong> 立即体验。',disconnected:'未连接',connecting:'连接中',connected:'已连接',connectionFailed:'连接失败',offline:'离线重连中',fields:'字段',points:'点',msgRate:'消息/秒',current:'当前',min:'最小',max:'最大',avg:'平均',count:'数量',auto:'自动',manual:'手动',paused:'已暂停',lastUpdate:'最后更新',demoRunning:'演示运行中',jsonPreview:'JSON 预览',jsonWaiting:'等待消息...',limits:'阈值线',upperLimit:'上限',lowerLimit:'下限',limitValue:'值',limitColor:'颜色',limitLabel:'标签',limitEnable:'开启',dataPath:'数据路径 (子对象)',dataPathHint:'如果 JSON 是嵌套结构，选择要监控的子对象',probeTopic:'探测 Topic',probe:'探测',probeHint:'输入 topic 点击探测，查看返回的 JSON 结构',probing:'探测中...',probeSuccess:'已收到数据，查看 JSON 预览',probeFail:'5 秒内未收到消息',opcua:'OPC UA',modbus:'Modbus TCP',opcuaEndpoint:'Endpoint 地址',opcuaSampling:'采样间隔 (ms)',opcuaNode:'节点 NodeId',browse:'浏览',subscribe:'订阅',opcuaNodeHint:'输入 NodeId 点订阅，或点浏览查看节点（Objects 节点：i=85）',opcuaNodeHint2:'先在左侧 OPC UA 面板订阅节点',modbusHost:'主机',modbusPort:'端口',modbusUnit:'从站 ID',modbusPoll:'轮询间隔 (ms)',modbusAddress:'地址',modbusType:'类型',holding:'保持寄存器',inputReg:'输入寄存器',modbusDatatype:'数据类型',modbusLabel:'标签',modbusScale:'倍率',modbusUnitLabel:'单位',addRegister:'添加寄存器',dataSource:'数据源',modbusRegister:'Modbus 寄存器',modbusRegHint:'先在左侧 Modbus 面板添加寄存器',modbusAddrHint:'0 基协议地址：手册上的 40001 = 地址 0；40002 = 地址 1',noNodes:'暂无订阅节点，点击订阅添加',noRegisters:'暂无寄存器，点击添加',reconnecting:'重连中…',opcuaAuth:'鉴权方式',authAnonymous:'匿名',authUsername:'用户名密码',authCertificate:'X.509 证书',opcuaSecPolicy:'安全策略',opcuaSecMode:'安全模式',opcuaUserCert:'用户证书 (.pem/.der)',opcuaUserKey:'用户私钥 (.pem)',opcuaAppCert:'应用证书（可选）',opcuaAppKey:'应用私钥（可选）',opcuaCertHint:'用户证书须已在服务器 UserPKI 受信；可用 openssl 自签，见 README',opcuaAppCertHint:'留空则自动生成自签应用证书',topicTree:'主题树',subscribeAll:'订阅 #',unsubscribeAll:'取消订阅 #',clearTopics:'清空',topicEmpty:'暂无主题 — 连接并订阅 #',topicSearch:'过滤主题…',topicChart:'建图',topicHistory:'历史'},
  en:{appTitle:'MQTT Charts',connection:'Connection',brokerUrl:'Broker URL',username:'User',password:'Pass',clientId:'Client ID',connect:'Connect',disconnect:'Disconnect',testConnection:'⚡ Test Connection & Demo',charts:'Charts',spacing:'Spacing',clearData:'Clear Data',startDemo:'▶ Start Demo Data',addChart:'Add Chart',editChart:'Edit Chart',chartTitle:'Chart Title',mqttTopic:'MQTT Topic',chartMode:'Mode',autoMode:'Auto Multi-Line',manualMode:'Custom Expression',expression:'Value Expression',expressionHint:'Use data for the JSON',fieldsFilter:'Fields Filter',fieldsFilterHint:'Comma-separated. Empty = show all numeric fields.',maxPoints:'Max Points',timeRange:'Time Range',allTime:'All',lineColor:'Color',yAxisLabel:'Y-axis Label',cancel:'Cancel',save:'Save',export:'Export CSV',noChartsTitle:'No Charts Yet',noChartsDesc:'Connect to MQTT, then create a chart.',orTest:'Or click <strong>Test Connection & Demo</strong> to see it live.',disconnected:'Disconnected',connecting:'Connecting',connected:'Connected',connectionFailed:'Connection failed',offline:'Offline, reconnecting',fields:'Fields',points:'Points',current:'Current',min:'Min',max:'Max',avg:'Avg',count:'Count',auto:'Auto',manual:'Manual',paused:'Paused',lastUpdate:'Last update',demoRunning:'Demo running',jsonPreview:'JSON Preview',jsonWaiting:'Waiting for messages...',limits:'Limits',upperLimit:'Upper',lowerLimit:'Lower',limitValue:'Value',limitColor:'Color',limitLabel:'Label',limitEnable:'Enable',dataPath:'Data Path (sub-object)',dataPathHint:'Select a sub-object if the JSON is nested',probeTopic:'Probe Topic',probe:'Probe',probeHint:'Enter topic, click probe to see JSON structure',probing:'Probing...',probeSuccess:'Data received, check JSON preview',probeFail:'No message in 5s',opcua:'OPC UA',modbus:'Modbus TCP',opcuaEndpoint:'Endpoint URL',opcuaSampling:'Sampling interval (ms)',opcuaNode:'Node NodeId',browse:'Browse',subscribe:'Subscribe',opcuaNodeHint:'Enter a NodeId and subscribe, or browse nodes (Objects node: i=85)',opcuaNodeHint2:'Subscribe nodes in the left OPC UA panel first',modbusHost:'Host',modbusPort:'Port',modbusUnit:'Unit ID',modbusPoll:'Poll interval (ms)',modbusAddress:'Address',modbusType:'Type',holding:'Holding register',inputReg:'Input register',modbusDatatype:'Data type',modbusLabel:'Label',modbusScale:'Scale',modbusUnitLabel:'Unit',addRegister:'Add register',dataSource:'Data source',modbusRegister:'Modbus register',modbusRegHint:'Add registers in the left Modbus panel first',modbusAddrHint:'0-based protocol address: manual 40001 = address 0; 40002 = address 1',noNodes:'No subscribed nodes yet, click Subscribe to add',noRegisters:'No registers yet, click Add',reconnecting:'Reconnecting…',opcuaAuth:'Auth Type',authAnonymous:'Anonymous',authUsername:'Username & password',authCertificate:'X.509 certificate',opcuaSecPolicy:'Security Policy',opcuaSecMode:'Security Mode',opcuaUserCert:'User certificate (.pem/.der)',opcuaUserKey:'User private key (.pem)',opcuaAppCert:'Application cert (optional)',opcuaAppKey:'Application key (optional)',opcuaCertHint:'User cert must be trusted in the server UserPKI; self-sign with openssl, see README',opcuaAppCertHint:'Leave empty to auto-generate a self-signed app certificate',topicTree:'Topic Tree',subscribeAll:'Subscribe #',unsubscribeAll:'Unsubscribe #',clearTopics:'Clear',topicEmpty:'No topics yet — connect and subscribe #',topicSearch:'Filter topics…',topicChart:'Chart',topicHistory:'History'}
};
let lang='en';
const t=k=>(I18N[lang]||{})[k]||k;
function applyLang(){try{document.querySelectorAll('[data-i18n]').forEach(e=>{const v=t(e.dataset.i18n);if(v==null)return;if(v.includes('<'))e.innerHTML=v;else e.textContent=v;});document.querySelectorAll('[data-i18n-ph]').forEach(e=>{const v=t(e.dataset.i18nPh);if(v!=null)e.placeholder=v;});$('lang-toggle').textContent=lang==='zh'?'EN':'中';}catch(e){console.warn('lang:',e)}}

/* ─── State ─── */
const S={connected:false,connecting:false,charts:[],data:{},inst:{},maxId:null,maxInst:null,nextId:1,editId:null,lastJson:null,jsonCount:0,selectedId:null,lastPayloadByTopic:{},selectedJsonTopic:null,gridGap:12,panelH:{connection:null,json:null},msgRate:0,msgRateTimer:0,totalPoints:0,opcua:{connected:false,connecting:false,endpoint:'',sampling:1000,nodes:[],browseResults:[],browseNode:'i=84',auth:{type:'anonymous',username:'',password:'',securityPolicy:'None',securityMode:'None',userCert:'',userKey:'',appCert:'',appKey:''}},modbus:{connected:false,connecting:false,host:'127.0.0.1',port:502,unitId:1,intervalMs:1000,registers:[]},topics:{map:new Map(),collapsed:new Set(),filter:'',subAll:false,renderTimer:null,selected:null,showHist:new Set()}};
let dragSrc=null;

/* ─── Toast system ─── */
function toast(msg,type='info',ms=3000){
  let c=document.querySelector('.toast-container');if(!c){c=document.createElement('div');c.className='toast-container';document.body.appendChild(c);}
  const el=document.createElement('div');el.className=`toast ${type}`;
  el.innerHTML=`<span class="toast-icon"></span><span>${esc(msg)}</span>`;
  c.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),250);},ms);
}

/* ─── Object pool for data points (reduce GC pressure) ─── */
const ptPool=[];
function pt(x,y){const p=ptPool.pop()||{};p.x=x;p.y=y;return p;}
function recyclePt(p){p.x=null;p.y=null;if(ptPool.length<5000)ptPool.push(p);}

/* ─── Batched message queue ─── */
const msgQueue=[];
let msgProcessing=false;
function enqueueMsg(ch,payload){
  msgQueue.push({ch,payload});
  if(!msgProcessing){msgProcessing=true;requestAnimationFrame(flushMsgs);}
}
function flushMsgs(){
  const batch=msgQueue.splice(0,Math.min(msgQueue.length,200));
  msgProcessing=false;
  // Skip heavy chart updates if window hidden (save CPU)
  const hidden=document.hidden;
  for(const{ch,payload}of batch){
    if(hidden){S.data[ch.id]&&Object.values(S.data[ch.id].fields).forEach(a=>{if(a.length>ch.maxPoints)a.splice(0,a.length-ch.maxPoints);});continue;}
    processMsg(ch,payload);
  }
  if(msgQueue.length)requestAnimationFrame(flushMsgs);
}

/* ─── Throttled update queue ─── */
const uq=new Set();let rafId=null;

/* ─── JSON preview throttle (500ms) ─── */
let jsonPreviewTimer=null;
function queueUp(id){if(document.hidden)return;uq.add(id);if(!rafId){rafId=requestAnimationFrame(()=>{uq.forEach(id=>_upd(id));uq.clear();rafId=null;if(S.maxId!==null)updBI();});}}

/* ─── Storage ─── */
function save(){try{const c=S.charts.map(c=>({id:c.id,title:c.title,topic:c.topic,source:c.source||'mqtt',mode:c.mode,expression:c.expression,maxPoints:c.maxPoints,color:c.color,yLabel:c.yLabel,paused:c.paused,fieldsFilter:c.fieldsFilter||[],timeRange:c.timeRange||DEFAULT_TIME_RANGE,h:c.h,limits:c.limits,subKey:c.subKey||'',hiddenFields:c.hiddenFields||[]}));localStorage.setItem(STORE_KEY,JSON.stringify({charts:c,nextId:S.nextId,broker:$('broker-url').value,lang,gridGap:S.gridGap,panelH:S.panelH,opcua:{endpoint:$('opcua-endpoint').value,sampling:+$('opcua-sampling').value||1000,nodes:S.opcua.nodes.map(n=>({nodeId:n.nodeId,displayName:n.displayName})),auth:readOpcuaAuth()},modbus:{host:$('modbus-host').value,port:+$('modbus-port').value||502,unitId:+$('modbus-unit').value||1,intervalMs:+$('modbus-poll').value||1000,registers:S.modbus.registers}}));}catch{}}
function load(){try{const r=localStorage.getItem(STORE_KEY);if(!r)return;const c=JSON.parse(r);if(c.lang)lang=c.lang;if(c.broker)$('broker-url').value=c.broker;if(c.gridGap)S.gridGap=c.gridGap;if(c.panelH)S.panelH={...{connection:null,json:null},...c.panelH};if(c.opcua){S.opcua.endpoint=c.opcua.endpoint||'';S.opcua.sampling=c.opcua.sampling||1000;S.opcua.nodes=(c.opcua.nodes||[]).map(n=>({...n,value:null,quality:'',timestamp:''}));if(c.opcua.auth)S.opcua.auth={...S.opcua.auth,...c.opcua.auth};}if(c.modbus){S.modbus.host=c.modbus.host||'127.0.0.1';S.modbus.port=c.modbus.port||502;S.modbus.unitId=c.modbus.unitId==null?1:c.modbus.unitId;S.modbus.intervalMs=c.modbus.intervalMs||1000;S.modbus.registers=(c.modbus.registers||[]).map(r=>({...r,value:null,timestamp:''}));}if(c.charts)c.charts.forEach(ch=>{S.charts.push({...ch,source:ch.source||'mqtt',paused:ch.paused||false,fieldsFilter:ch.fieldsFilter||[],timeRange:ch.timeRange||DEFAULT_TIME_RANGE,h:ch.h,limits:ch.limits||JSON.parse(JSON.stringify(DLIMITS)),subKey:ch.subKey||'',hiddenFields:ch.hiddenFields||[]});S.data[ch.id]={fields:{}};if(ch.id>=S.nextId)S.nextId=ch.id+1;});if(c.nextId)S.nextId=Math.max(S.nextId,c.nextId);}catch{}}

function applyGridGap(){const c=$('charts-container');if(c)c.style.gap=S.gridGap+'px';}

/* ─── Init ─── */
window.onerror=(m,s,l,c,e)=>{console.error('GLOBAL:',m,e);try{toast('Error: '+m,'error',5000)}catch{}};
document.addEventListener('DOMContentLoaded',()=>{
  try{
  if(typeof Chart==='undefined'){document.body.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0b0f17;color:#ef4444;font-family:sans-serif;flex-direction:column;gap:12px"><h2>Chart.js failed to load</h2><p style="color:#94a3b8;font-size:13px">Check network connection or reload</p></div>`;return;}
  load();setupEv();applyLang();renderGrid();setupMQTT();setupOPCUA();setupModbus();restoreSourceForms();setupPanelResizers();renderTopicTree();
  applyGridGap();
  applyPanelHeights();
  setInterval(pruneAll,5000);
  setInterval(()=>{
    for(const id in S.data) if(!S.charts.some(c=>c.id===+id)){recycleData(+id);delete S.data[id];}
    if(ptPool.length>5000)ptPool.length=5000;
  },30000);
  }catch(e){console.error('init:',e);document.body.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0b0f17;color:#ef4444;font-family:sans-serif;flex-direction:column;gap:12px"><h2 style="color:#ef4444">Init Error</h2><p style="color:#94a3b8;font-size:13px">${esc(e.message)}</p><button onclick="location.reload()" style="margin-top:12px;padding:8px 20px;border-radius:6px;border:1px solid #1f2937;background:#111827;color:#e5e7eb;cursor:pointer">Reload</button></div>`;}
});

/* ─── Sidebar panel resizers (drag to resize) ─── */
function setupPanelResizers(){
  document.querySelectorAll('.panel-resizer').forEach(rz=>{
    rz.addEventListener('mousedown',e=>startPanelResize(e,rz));
  });
}

let panelResize=null;
function startPanelResize(e,rz){
  e.preventDefault();
  const above=$(`panel-${rz.dataset.above}`);
  const below=$(`panel-${rz.dataset.below}`);
  if(!above||!below)return;
  const aboveH=above.offsetHeight;
  const belowH=below.offsetHeight;
  const startY=e.clientY;
    const isTop=rz.dataset.below==='json';
  rz.classList.add('dragging');
  document.body.style.cursor='ns-resize';
  document.body.style.userSelect='none';
  panelResize={rz,startY,above,below,aboveH,belowH,isTop};

  const onMove=ev=>{
    if(!panelResize)return;
    const dy=ev.clientY-panelResize.startY;
    if(panelResize.isTop){
      // Connection panel gets fixed height, Charts fills the rest
      const nh=Math.max(40,panelResize.aboveH+dy);
      panelResize.above.style.flex=`0 0 ${nh}px`;
      panelResize.below.style.flex='1';
    }else{
      // JSON panel gets fixed height, Charts fills the rest
      const nh=Math.max(40,panelResize.belowH-dy);
      panelResize.below.style.flex=`0 0 ${nh}px`;
      panelResize.above.style.flex='1';
    }
  };
  const onUp=()=>{
    if(!panelResize)return;
    panelResize.rz.classList.remove('dragging');
    document.body.style.cursor='';document.body.style.userSelect='';
    const aKey=panelResize.above.dataset.panel;
    const bKey=panelResize.below.dataset.panel;
    S.panelH[aKey]=panelResize.above.offsetHeight;
    S.panelH[bKey]=panelResize.below.offsetHeight;
    save();
    panelResize=null;
    document.removeEventListener('mousemove',onMove);
    document.removeEventListener('mouseup',onUp);
  };
  document.addEventListener('mousemove',onMove);
  document.addEventListener('mouseup',onUp);
}

function applyPanelHeights(){
  for(const[key,h]of Object.entries(S.panelH)){
    if(h!=null&&key!=='charts'){
      const el=$(`panel-${key}`);
      if(el)el.style.flex=`0 0 ${h}px`;
    }
  }
}

/* ─── Probe Topic: subscribe, wait for 1 message, show in JSON preview ─── */
async function probeTopic(){
  if(!S.connected){toast(lang==='zh'?'请先连接':'Connect first','warn');return;}
  const topic=$('probe-topic').value.trim();
  if(!topic){toast(lang==='zh'?'请输入 topic':'Enter a topic','warn');return;}
  const btn=$('probe-btn');
  btn.disabled=true;btn.textContent=t('probing');
  // Subscribe
  await window.mqttAPI.subscribe(topic);
  S.selectedJsonTopic=topic;
  // Wait up to 5s for a message
  let got=false;
  const check=()=>{if(S.lastPayloadByTopic[topic]){got=true;renderJsonPreview();}};
  const interval=setInterval(check,200);
  setTimeout(()=>{
    clearInterval(interval);
    btn.disabled=false;btn.textContent=t('probe');
    if(got){toast(t('probeSuccess'),'success');}
    else{toast(t('probeFail'),'warn');}
  },5000);
}

/* ─── MQTT ─── */
function setupMQTT(){
  window.mqttAPI.onMessage(({topic,payload})=>{
    if(typeof payload==='string'){try{payload=JSON.parse(payload)}catch{return}}
    S.lastPayloadByTopic[topic]=payload;
    S.lastJson={topic,payload};
    recordTopic(topic,payload);
    if(S.jsonCount<999999)S.jsonCount++;
    if(!S.selectedJsonTopic)S.selectedJsonTopic=topic;
    if(!jsonPreviewTimer){jsonPreviewTimer=setTimeout(()=>{renderJsonPreview();jsonPreviewTimer=null;},500);}
    // Batch processing for performance
    S.charts.forEach(ch=>{if(ch.topic===topic&&!ch.paused)enqueueMsg(ch,payload);});
  });
  window.mqttAPI.onStatus(({status,msg})=>onStatus(status,msg));
}

/* ─── OPC UA + Modbus: feed any numeric source into the same chart engine ───
   Each OPC UA node / Modbus register becomes a virtual "topic":
   opcua:<nodeId> / modbus:<label>, with a { value } payload. Charts
   match on ch.topic exactly like MQTT, so auto mode, fieldsFilter,
   limits, BI view and CSV export all work unchanged. */
function feedValue(key, value) {
  if (typeof value !== 'number' || isNaN(value)) return;
  const payload = { value };
  S.lastPayloadByTopic[key] = payload;
  S.charts.forEach((ch) => { if (ch.topic === key && !ch.paused) enqueueMsg(ch, payload); });
}

/* ─── OPC UA ─── */
function setupOPCUA() {
  window.opcuaAPI.onValue((ev) => {
    const node = S.opcua.nodes.find((n) => n.nodeId === ev.nodeId);
    if (node) { node.value = ev.value; node.quality = ev.quality || ''; node.timestamp = ev.timestamp || ''; renderOpcuaNodes(); }
    feedValue('opcua:' + ev.nodeId, ev.value);
  });
  window.opcuaAPI.onStatus(({ status, message }) => onOpcuaStatus(status, message));
  // v1.2.0: auth UI — type select shows/hides username / certificate
  // sections; security mode toggles the optional app-cert section.
  $('opcua-auth-type').onchange = updateOpcuaAuthUI;
  $('opcua-sec-mode').onchange = updateOpcuaAuthUI;
  $('opcua-user-cert-btn').onclick = async () => { const r = await pickFile([{ name: 'Certificates', extensions: ['pem', 'der', 'crt'] }, { name: 'All Files', extensions: ['*'] }]); if (r) $('opcua-user-cert').value = r; };
  $('opcua-user-key-btn').onclick = async () => { const r = await pickFile([{ name: 'Private Keys', extensions: ['pem', 'key'] }, { name: 'All Files', extensions: ['*'] }]); if (r) $('opcua-user-key').value = r; };
  $('opcua-app-cert-btn').onclick = async () => { const r = await pickFile([{ name: 'Certificates', extensions: ['pem', 'der', 'crt'] }, { name: 'All Files', extensions: ['*'] }]); if (r) $('opcua-app-cert-file').value = r; };
  $('opcua-app-key-btn').onclick = async () => { const r = await pickFile([{ name: 'Private Keys', extensions: ['pem', 'key'] }, { name: 'All Files', extensions: ['*'] }]); if (r) $('opcua-app-key-file').value = r; };
  updateOpcuaAuthUI();
}
async function pickFile(filters) {
  if (!window.winAPI || !window.winAPI.pickFile) { toast('File picker not available', 'warn'); return null; }
  try {
    const r = await window.winAPI.pickFile({ filters });
    if (r && !r.canceled && r.filePaths && r.filePaths.length) return r.filePaths[0];
  } catch (e) { toast(e.message || 'pick file failed', 'error'); }
  return null;
}
function updateOpcuaAuthUI() {
  const type = $('opcua-auth-type').value;
  $('opcua-auth-username').style.display = type === 'username' ? '' : 'none';
  $('opcua-auth-cert').style.display = type === 'certificate' ? '' : 'none';
  $('opcua-app-cert').style.display = $('opcua-sec-mode').value !== 'None' ? '' : 'none';
}
function readOpcuaAuth() {
  const auth = {
    type: $('opcua-auth-type').value || 'anonymous',
    username: $('opcua-username').value.trim(),
    password: $('opcua-password').value,
    securityPolicy: $('opcua-sec-policy').value || 'None',
    securityMode: $('opcua-sec-mode').value || 'None',
    userCertificateFile: $('opcua-user-cert').value.trim(),
    userPrivateKeyFile: $('opcua-user-key').value.trim(),
    certificateFile: $('opcua-app-cert-file').value.trim(),
    privateKeyFile: $('opcua-app-key-file').value.trim(),
  };
  S.opcua.auth = { type: auth.type, username: auth.username, password: auth.password, securityPolicy: auth.securityPolicy, securityMode: auth.securityMode, userCert: auth.userCertificateFile, userKey: auth.userPrivateKeyFile, appCert: auth.certificateFile, appKey: auth.privateKeyFile };
  return auth;
}
function onOpcuaStatus(status, message) {
  S.opcua.connecting = false; $('opcua-connect-btn').disabled = false;
  const st = $('opcua-status-text');
  switch (status) {
    case 'connected':
      S.opcua.connected = true; $('opcua-disconnect-btn').disabled = false;
      st.textContent = t('connected'); st.style.color = 'var(--success)';
      resubAllOpcua();
      break;
    case 'disconnected':
      S.opcua.connected = false; $('opcua-disconnect-btn').disabled = true;
      st.textContent = t('disconnected'); st.style.color = 'var(--text-3)';
      break;
    case 'offline': st.textContent = t('offline'); st.style.color = 'var(--warning)'; break;
    case 'reconnecting': st.textContent = t('reconnecting'); st.style.color = 'var(--warning)'; break;
    case 'error': st.textContent = t('connectionFailed') + (message ? ': ' + message : ''); st.style.color = 'var(--error)'; break;
  }
}
async function doOpcuaConnect() {
  const url = $('opcua-endpoint').value.trim(); if (!url) return;
  const st = $('opcua-status-text'); st.textContent = t('connecting'); st.style.color = 'var(--warning)';
  $('opcua-connect-btn').disabled = true; S.opcua.connecting = true; save();
  const r = await window.opcuaAPI.connect({ endpointUrl: url, samplingInterval: +$('opcua-sampling').value || 1000, auth: readOpcuaAuth() });
  if (!r.success) { S.opcua.connecting = false; $('opcua-connect-btn').disabled = false; st.textContent = t('connectionFailed') + (r.error ? ': ' + r.error : ''); st.style.color = 'var(--error)'; toast(t('connectionFailed'), 'error'); }
  else toast(t('connected'), 'success');
}
function resubAllOpcua() {
  const si = +$('opcua-sampling').value || 1000;
  S.opcua.nodes.forEach((n) => window.opcuaAPI.subscribe({ nodeId: n.nodeId, samplingInterval: si, displayName: n.displayName }));
}
async function browseOpcua() {
  if (!S.opcua.connected) { toast(lang === 'zh' ? '请先连接 OPC UA' : 'Connect OPC UA first', 'warn'); return; }
  const nodeId = $('opcua-nodeid').value.trim() || 'i=84';
  const r = await window.opcuaAPI.browse(nodeId);
  if (!r.success) { toast(r.error || 'browse failed', 'error'); return; }
  S.opcua.browseResults = r.references || []; S.opcua.browseNode = r.nodeId;
  renderOpcuaBrowse();
}
function renderOpcuaBrowse() {
  const el = $('opcua-browse'); if (!el) return;
  if (!S.opcua.browseResults.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="src-head">${esc(S.opcua.browseNode)}</div>` + S.opcua.browseResults.map((r) => {
    const isVar = r.nodeClass === 2;
    return `<div class="src-row clickable" onclick="browseInto('${escJs(r.nodeId)}',${isVar})"><span class="src-cls">${esc(r.nodeClassName)}</span><span class="src-name">${esc(r.displayName || r.browseName)}</span><span class="src-id">${esc(r.nodeId)}</span></div>`;
  }).join('');
}
function browseInto(nodeId, isVar) {
  $('opcua-nodeid').value = nodeId;
  if (!isVar) browseOpcua();
}
async function subscribeOpcua() {
  if (!S.opcua.connected) { toast(lang === 'zh' ? '请先连接 OPC UA' : 'Connect OPC UA first', 'warn'); return; }
  const nodeId = $('opcua-nodeid').value.trim();
  if (!nodeId) { toast(lang === 'zh' ? '请输入 NodeId' : 'Enter a NodeId', 'warn'); return; }
  const displayName = nodeId.split(';').pop().replace(/^s=/, '');
  const r = await window.opcuaAPI.subscribe({ nodeId, samplingInterval: +$('opcua-sampling').value || 1000, displayName });
  if (!r.success) { toast(r.error || 'subscribe failed', 'error'); return; }
  if (!S.opcua.nodes.some((n) => n.nodeId === nodeId)) S.opcua.nodes.push({ nodeId, displayName, value: null, quality: '', timestamp: '' });
  renderOpcuaNodes(); save();
}
async function unsubscribeOpcua(nodeId) {
  await window.opcuaAPI.unsubscribe(nodeId);
  S.opcua.nodes = S.opcua.nodes.filter((n) => n.nodeId !== nodeId);
  renderOpcuaNodes(); save();
}
function renderOpcuaNodes() {
  const el = $('opcua-nodes'); if (!el) return;
  if (!S.opcua.nodes.length) { el.innerHTML = `<div class="src-empty">${t('noNodes')}</div>`; return; }
  el.innerHTML = S.opcua.nodes.map((n) => `<div class="src-row"><span class="src-name">${esc(n.displayName)}</span><span class="src-val">${n.value == null ? '—' : fmt(n.value)}</span><button class="src-x" onclick="unsubscribeOpcua('${escJs(n.nodeId)}')" title="Unsubscribe">✕</button></div><div class="src-sub">${esc(n.nodeId)}${n.quality ? ' · ' + esc(n.quality) : ''}</div>`).join('');
}

/* ─── Modbus TCP ─── */
function setupModbus() {
  window.modbusAPI.onValues(({ values }) => {
    (values || []).forEach((v) => {
      const reg = S.modbus.registers.find((r) => r.key === v.key);
      if (reg) { reg.value = v.value; reg.timestamp = v.timestamp || ''; }
      feedValue('modbus:' + v.label, v.value);
    });
    renderModbusRegisters();
  });
  window.modbusAPI.onStatus(({ status, message }) => onModbusStatus(status, message));
  window.modbusAPI.onRegisterError(({ label, error }) => { console.warn('modbus register:', label, error); });
}
function onModbusStatus(status, message) {
  S.modbus.connecting = false; $('modbus-connect-btn').disabled = false;
  const st = $('modbus-status-text');
  switch (status) {
    case 'connected':
      S.modbus.connected = true; $('modbus-disconnect-btn').disabled = false;
      st.textContent = t('connected'); st.style.color = 'var(--success)';
      restartModbusPolling();
      break;
    case 'disconnected':
      S.modbus.connected = false; $('modbus-disconnect-btn').disabled = true;
      st.textContent = t('disconnected'); st.style.color = 'var(--text-3)';
      break;
    case 'offline': st.textContent = t('offline'); st.style.color = 'var(--warning)'; break;
    case 'error': st.textContent = t('connectionFailed') + (message ? ': ' + message : ''); st.style.color = 'var(--error)'; break;
  }
}
async function doModbusConnect() {
  const host = $('modbus-host').value.trim() || '127.0.0.1';
  const port = +$('modbus-port').value || 502;
  const unitId = +$('modbus-unit').value || 1;
  const st = $('modbus-status-text'); st.textContent = t('connecting'); st.style.color = 'var(--warning)';
  $('modbus-connect-btn').disabled = true; S.modbus.connecting = true; save();
  const r = await window.modbusAPI.connect({ host, port, unitId });
  if (!r.success) { S.modbus.connecting = false; $('modbus-connect-btn').disabled = false; st.textContent = t('connectionFailed') + (r.error ? ': ' + r.error : ''); st.style.color = 'var(--error)'; toast(t('connectionFailed'), 'error'); }
  else toast(t('connected'), 'success');
}
function restartModbusPolling() {
  if (!S.modbus.connected) return;
  window.modbusAPI.start({ registers: S.modbus.registers, intervalMs: +$('modbus-poll').value || 1000 });
}
function addModbusRegister() {
  const label = $('modbus-label').value.trim();
  const address = +$('modbus-address').value;
  if (!label) { toast(lang === 'zh' ? '请输入标签' : 'Enter a label', 'warn'); return; }
  if (isNaN(address) || address < 0 || address > 65535) { toast(lang === 'zh' ? '地址范围 0–65535' : 'Address range 0–65535', 'warn'); return; }
  if (S.modbus.registers.some((r) => r.key === label)) { toast(lang === 'zh' ? '标签已存在' : 'Label already exists', 'warn'); return; }
  const reg = { key: label, label, address, regType: $('modbus-type').value, datatype: $('modbus-datatype').value, scale: +$('modbus-scale').value || 1, unit: $('modbus-unit-label').value.trim(), value: null, timestamp: '' };
  S.modbus.registers.push(reg);
  $('modbus-label').value = ''; $('modbus-address').value = '';
  renderModbusRegisters(); save();
  if (S.modbus.connected) restartModbusPolling();
}
function removeModbusRegister(key) {
  S.modbus.registers = S.modbus.registers.filter((r) => r.key !== key);
  renderModbusRegisters(); save();
  if (S.modbus.connected) restartModbusPolling();
}
function renderModbusRegisters() {
  const el = $('modbus-registers'); if (!el) return;
  if (!S.modbus.registers.length) { el.innerHTML = `<div class="src-empty">${t('noRegisters')}</div>`; return; }
  el.innerHTML = S.modbus.registers.map((r) => `<div class="src-row"><span class="src-cls">${r.regType === 'input' ? 'IN' : 'HOLD'}</span><span class="src-name">${esc(r.label)}</span><span class="src-val">${r.value == null ? '—' : fmt(r.value) + (r.unit ? ' ' + esc(r.unit) : '')}</span><button class="src-x" onclick="removeModbusRegister('${escJs(r.key)}')" title="Remove">✕</button></div><div class="src-sub">${esc(r.datatype)} · ${lang === 'zh' ? '地址' : 'addr'} ${r.address} · ×${r.scale}</div>`).join('');
}
function restoreSourceForms() {
  if (S.opcua.endpoint) $('opcua-endpoint').value = S.opcua.endpoint;
  if (S.opcua.sampling) $('opcua-sampling').value = S.opcua.sampling;
  const a = S.opcua.auth || {};
  if (a.type) $('opcua-auth-type').value = a.type;
  if (a.username != null) $('opcua-username').value = a.username;
  if (a.password != null) $('opcua-password').value = a.password;
  if (a.securityPolicy) $('opcua-sec-policy').value = a.securityPolicy;
  if (a.securityMode) $('opcua-sec-mode').value = a.securityMode;
  if (a.userCert != null) $('opcua-user-cert').value = a.userCert;
  if (a.userKey != null) $('opcua-user-key').value = a.userKey;
  if (a.appCert != null) $('opcua-app-cert-file').value = a.appCert;
  if (a.appKey != null) $('opcua-app-key-file').value = a.appKey;
  updateOpcuaAuthUI();
  if (S.modbus.host) $('modbus-host').value = S.modbus.host;
  if (S.modbus.port) $('modbus-port').value = S.modbus.port;
  if (S.modbus.unitId != null) $('modbus-unit').value = S.modbus.unitId;
  if (S.modbus.intervalMs) $('modbus-poll').value = S.modbus.intervalMs;
  renderOpcuaNodes(); renderModbusRegisters();
}

function escJs(s){return esc(s).replace(/'/g,"\\'")}
function selectJsonTopic(topic){S.selectedJsonTopic=topic;renderJsonPreview();}

/* ─── MQTT Topic Tree (v1.2.0) ─────────────────────────────
   Live hierarchical tree of received topics. Interaction model
   inspired by MQTT Explorer / MonsterMQ Explorer (see
   THIRD-PARTY-NOTICES.md), implemented from scratch — no code
   copied. recordTopic() runs on every incoming message; rendering
   is throttled (~400 ms) so a burst of topics stays cheap.
   Caps: 2000 topics, 10 payloads of history per topic. */
const TOPIC_MAX = 2000;
const TOPIC_HIST_MAX = 10;
function recordTopic(topic, payload) {
  const T = S.topics;
  let e = T.map.get(topic);
  if (!e) {
    if (T.map.size >= TOPIC_MAX) return; // cap: ignore new topics beyond limit
    e = { topic, count: 0, last: null, lastTs: 0, hist: [] };
    T.map.set(topic, e);
  }
  e.count++;
  e.last = payload;
  e.lastTs = Date.now();
  e.hist.unshift({ ts: e.lastTs, payload });
  if (e.hist.length > TOPIC_HIST_MAX) e.hist.length = TOPIC_HIST_MAX;
  scheduleTreeRender();
}
function scheduleTreeRender() {
  const T = S.topics;
  if (T.renderTimer) return;
  T.renderTimer = setTimeout(() => { T.renderTimer = null; renderTopicTree(); }, 400);
}
function renderTopicTree() {
  const el = $('topic-tree'); if (!el) return;
  const T = S.topics;
  const cnt = $('topic-count'); if (cnt) cnt.textContent = String(T.map.size);
  if (!T.map.size) { el.innerHTML = `<div class="src-empty">${t('topicEmpty')}</div>`; return; }
  const filter = T.filter.trim().toLowerCase();
  const root = {};
  for (const e of T.map.values()) {
    if (filter && !e.topic.toLowerCase().includes(filter)) continue;
    const segs = e.topic.split('/');
    let node = root;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i] || '(empty)';
      node[seg] = node[seg] || { __children: {}, __leaf: null };
      if (i === segs.length - 1) node[seg].__leaf = e;
      node = node[seg].__children;
    }
  }
  if (!Object.keys(root).length) { el.innerHTML = `<div class="src-empty">${t('topicEmpty')}</div>`; return; }
  el.innerHTML = renderTopicBranch(root, '', 0);
}
function topicLeafRow(e, seg, depth) {
  const sel = S.topics.selected === e.topic ? ' tt-sel' : '';
  const last = e.last == null ? '' : (typeof e.last === 'object' ? JSON.stringify(e.last) : String(e.last));
  let html = `<div class="tt-leaf${sel}" style="padding-left:${depth * 14 + 4}px" onclick="selectTopicTreeLeaf('${escJs(e.topic)}')" title="${esc(e.topic)}">`
    + `<span class="tt-name">${esc(seg)}</span>`
    + `<span class="tt-count-badge">${e.count}</span>`
    + `<span class="tt-val">${esc(last.slice(0, 40))}</span>`
    + `<button class="tt-act" title="${t('topicChart')}" onclick="event.stopPropagation();chartTopicFromTree('${escJs(e.topic)}')">📈</button>`
    + `<button class="tt-act" title="${t('topicHistory')}" onclick="event.stopPropagation();toggleTopicHistory('${escJs(e.topic)}')">🕘</button>`
    + `</div>`;
  if (S.topics.showHist.has(e.topic)) {
    html += `<div class="tt-hist" style="padding-left:${depth * 14 + 16}px">` + e.hist.map((h) => `<div class="tt-hist-row"><span class="tt-hist-ts">${new Date(h.ts).toLocaleTimeString()}</span><span class="tt-hist-val">${esc(typeof h.payload === 'object' ? JSON.stringify(h.payload) : String(h.payload)).slice(0, 120)}</span></div>`).join('') + `</div>`;
  }
  return html;
}
function renderTopicBranch(node, path, depth) {
  let html = '';
  for (const seg of Object.keys(node).sort()) {
    const child = node[seg];
    const full = path ? path + '/' + seg : seg;
    const hasChildren = Object.keys(child.__children).length > 0;
    const collapsed = S.topics.collapsed.has(full);
    if (hasChildren) {
      const count = countTopicSubtree(child);
      html += `<div class="tt-branch" style="padding-left:${depth * 14 + 4}px" onclick="toggleTopicBranch('${escJs(full)}')"><span class="tt-toggle">${collapsed ? '▸' : '▾'}</span><span class="tt-name">${esc(seg)}</span><span class="tt-count-badge">${count}</span></div>`;
      if (!collapsed) {
        if (child.__leaf) html += topicLeafRow(child.__leaf, seg + ' (topic)', depth + 1);
        html += renderTopicBranch(child.__children, full, depth + 1);
      }
    } else if (child.__leaf) {
      html += topicLeafRow(child.__leaf, seg, depth);
    }
  }
  return html;
}
function countTopicSubtree(node) {
  let n = node.__leaf ? node.__leaf.count : 0;
  for (const k of Object.keys(node.__children)) n += countTopicSubtree(node.__children[k]);
  return n;
}
function toggleTopicBranch(path) {
  if (S.topics.collapsed.has(path)) S.topics.collapsed.delete(path);
  else S.topics.collapsed.add(path);
  renderTopicTree();
}
function selectTopicTreeLeaf(topic) {
  S.topics.selected = topic;
  S.selectedJsonTopic = topic;
  renderJsonPreview();
  renderTopicTree();
}
function chartTopicFromTree(topic) {
  S.selectedJsonTopic = topic;
  S.topics.selected = topic;
  renderJsonPreview();
  openModal();
}
function toggleTopicHistory(topic) {
  if (S.topics.showHist.has(topic)) S.topics.showHist.delete(topic);
  else S.topics.showHist.add(topic);
  renderTopicTree();
}
async function toggleSubAll() {
  if (!S.connected) { toast(lang === 'zh' ? '请先连接 MQTT' : 'Connect MQTT first', 'warn'); return; }
  const btn = $('topic-suball-btn');
  if (!S.topics.subAll) {
    const r = await window.mqttAPI.subscribe('#');
    if (!r || !r.success) { toast((r && r.error) || 'subscribe # failed', 'error'); return; }
    S.topics.subAll = true;
    btn.textContent = t('unsubscribeAll');
  } else {
    await window.mqttAPI.unsubscribe('#');
    S.topics.subAll = false;
    btn.textContent = t('subscribeAll');
  }
}
function clearTopics() {
  S.topics.map.clear();
  S.topics.collapsed.clear();
  S.topics.showHist.clear();
  S.topics.selected = null;
  renderTopicTree();
}

function renderJsonPreview(){
  try{
  const el=$('json-preview');
  if(!el)return;
  const topics=Object.keys(S.lastPayloadByTopic);
  let topic=S.selectedJsonTopic;
  if(!topic||!S.lastPayloadByTopic[topic]){topic=topics.length?topics[0]:null;S.selectedJsonTopic=topic;}
  let tabs='';
  if(topics.length>1){
    tabs=`<div class="json-tabs">${topics.map(tp=>`<span class="json-tab${tp===topic?' active':''}" onclick="selectJsonTopic('${escJs(tp)}')">${esc(tp)}</span>`).join('')}</div>`;
  }
  if(!topic||!S.lastPayloadByTopic[topic]){
    el.innerHTML=tabs+`<div class="json-empty" data-i18n="jsonWaiting">Waiting for messages...</div>`;
    return;
  }
  const payload=S.lastPayloadByTopic[topic];
  const matchingCharts=S.charts.filter(c=>c.topic===topic);
  function buildTree(obj,prefix){
    if(!obj||typeof obj!=='object'||Array.isArray(obj))return '';
    let html='';
    for(const[k,v]of Object.entries(obj)){
      const path=prefix?prefix+'.'+k:k;
      const isObj=v&&typeof v==='object'&&!Array.isArray(v);
      if(isObj){
        const chartForSub=matchingCharts.find(c=>c.subKey===path);
        const subBadge=chartForSub?`<span class="json-sub-badge" title="${esc(chartForSub.title)}">${esc(chartForSub.title)}</span>`:'';
        html+=`<div class="json-node"><div class="json-line" onclick="this.parentElement.querySelector('.json-children').classList.toggle('collapsed')"><span class="json-toggle">▾</span><span class="json-key">"${esc(k)}"</span><span class="json-punc">:</span> <span class="json-punc">{</span> <span class="json-count">${Object.keys(v).length}</span>${subBadge}</div>`;
        html+=`<div class="json-children">${buildTree(v,path)}</div></div>`;
      }else{
        const isNum=!isNaN(+v)&&typeof v!=='object';
        const cls=typeof v==='string'?'json-str':typeof v==='boolean'?'json-bool':v===null?'json-null':'json-num';
        const valStr=typeof v==='string'?`"${esc(v)}"`:v===null?'null':v;
        if(isNum){
          const subKey=prefix||'';
          const ch=matchingCharts.find(c=>c.subKey===subKey);
          let checked=false;
          if(ch&&ch.fieldsFilter.includes(k))checked=!ch.hiddenFields.includes(k);
          html+=`<div class="json-line json-leaf"><input type="checkbox" class="json-check" ${checked?'checked':''} onclick="event.stopPropagation();toggleFieldByPath('${escJs(topic)}','${escJs(path)}')" title="${esc(path)} = ${v}"><span class="json-key">"${esc(k)}"</span><span class="json-punc">:</span> <span class="${cls}">${valStr}</span></div>`;
        }else{
          html+=`<div class="json-line json-leaf"><span style="display:inline-block;width:14px"></span><span class="json-key">"${esc(k)}"</span><span class="json-punc">:</span> <span class="${cls}">${valStr}</span></div>`;
        }
      }
    }
    return html;
  }
  const treeHtml=buildTree(payload,'');
  let numCount=0;
  function countNum(obj){if(!obj||typeof obj!=='object')return;for(const v of Object.values(obj)){if(v&&typeof v==='object')countNum(v);else if(!isNaN(+v)&&typeof v!=='object')numCount++;}}
  countNum(payload);
  const hint=lang==='zh'?'勾选字段 → 添加到已有图表（需先新建图表）':'Check field → add to existing chart';
  el.innerHTML=`${tabs}<div class="json-topic">${esc(topic)} · #${S.jsonCount} · ${numCount} ${lang==='zh'?'个数值':'num fields'} <span class="json-hint-inline">${hint}</span></div><div class="json-tree">${treeHtml}</div>`;
  }catch(e){console.warn('jsonPrev:',e)}
}

function toggleFieldByPath(topic,path){
  const dotIdx=path.indexOf('.');
  const subKey=dotIdx>0?path.substring(0,dotIdx):'';
  const fieldName=dotIdx>0?path.substring(dotIdx+1):path;
  const ch=S.charts.find(c=>c.topic===topic&&c.subKey===subKey);
  if(!ch){
    toast(lang==='zh'?'请先新建图表（选择该 topic 和子对象）':'Create a chart with this topic+subKey first','warn',3000);
    setTimeout(renderJsonPreview,10);
    return;
  }
  if(ch.fieldsFilter.includes(fieldName)){
    if(ch.hiddenFields.includes(fieldName))ch.hiddenFields=ch.hiddenFields.filter(f=>f!==fieldName);
    else ch.hiddenFields.push(fieldName);
    const inst=S.inst[ch.id],data=S.data[ch.id];
    if(inst&&data){
      const fields=Object.keys(data.fields);
      const dsIdx=fields.indexOf(fieldName);
      if(dsIdx>=0&&inst.data.datasets[dsIdx]){inst.data.datasets[dsIdx].hidden=ch.hiddenFields.includes(fieldName);inst.update('none');}
    }
    if(S.maxId===ch.id&&S.maxInst){try{S.maxInst.update('none');}catch{}}
    updLegend(ch.id);
    save();
  }else{
    toast(lang==='zh'?'该字段未在图表中选择，请编辑图表添加':'Field not in chart, edit chart to add it','warn',2000);
    setTimeout(renderJsonPreview,10);
  }
}

function onStatus(status,msg){
  S.connecting=false;$('connect-btn').disabled=false;
  const dot=$('status-dot'),st=$('status-text');
  switch(status){
    case 'connected':
      S.connected=true;$('disconnect-btn').disabled=false;
      dot.className='status-dot on';st.textContent=t('connected');st.style.color='var(--success)';
      $('probe-group').style.display='';
      subAll();
      break;
    case 'disconnected':
      S.connected=false;$('disconnect-btn').disabled=true;
      dot.className='status-dot off';st.textContent=t('disconnected');st.style.color='var(--text-3)';
      $('probe-group').style.display='none';
      S.topics.subAll=false;const tsb=$('topic-suball-btn');if(tsb)tsb.textContent=t('subscribeAll');
      break;
    case 'offline':st.textContent=t('offline');st.style.color='var(--warning)';dot.className='status-dot wait';break;
    case 'error':st.textContent=t('connectionFailed')+(msg?': '+msg:'');st.style.color='var(--error)';dot.className='status-dot err';break;
  }
}

/* ─── Events ─── */
function setupEv(){
  try{
  $('btn-close').onclick=()=>window.winAPI.close();
  $('btn-min').onclick=()=>window.winAPI.minimize();
  $('btn-max').onclick=()=>window.winAPI.toggleMaximize();
  $('lang-toggle').onclick=()=>{lang=lang==='zh'?'en':'zh';applyLang();save();};
  $('connect-btn').onclick=doConnect;
  $('disconnect-btn').onclick=async()=>{window.mqttAPI.disconnect();};
  $('probe-btn').onclick=probeTopic;
  $('opcua-connect-btn').onclick=doOpcuaConnect;
  $('opcua-disconnect-btn').onclick=async()=>{window.opcuaAPI.disconnect();};
  $('opcua-browse-btn').onclick=browseOpcua;
  $('opcua-sub-btn').onclick=subscribeOpcua;
  $('opcua-nodeid').addEventListener('keydown',e=>{if(e.key==='Enter')subscribeOpcua();});
  $('modbus-connect-btn').onclick=doModbusConnect;
  $('modbus-disconnect-btn').onclick=async()=>{window.modbusAPI.disconnect();};
  $('modbus-add-btn').onclick=addModbusRegister;
  $('modbus-label').addEventListener('keydown',e=>{if(e.key==='Enter')addModbusRegister();});
  $('chart-source').onchange=onSourceChange;
  $('probe-topic').addEventListener('keydown',e=>{if(e.key==='Enter')probeTopic();});
  $('topic-search').oninput=e=>{S.topics.filter=e.target.value;renderTopicTree();};
  $('topic-suball-btn').onclick=toggleSubAll;
  $('topic-clear-btn').onclick=clearTopics;
  $('add-chart-btn').onclick=()=>openModal();
  $('empty-add-btn').onclick=()=>openModal();
  $('modal-save').onclick=saveChart;
  $('modal-cancel').onclick=closeModal;
  $('modal-close').onclick=closeModal;
  $('sidebar-hide').onclick=()=>{document.getElementById('app').classList.add('sb-hidden');};
  $('sidebar-show').onclick=()=>{document.getElementById('app').classList.remove('sb-hidden');};
  $('bi-close').onclick=closeBI;
  $('bi-back').onclick=closeBI;
  $('bi-export').onclick=exportCSV;
  $('modal-overlay').onclick=e=>{if(e.target===e.currentTarget)closeModal();};
  $('chart-mode').onchange=e=>{const m=e.target.value==='manual';$('expression-group').style.display=m?'':'none';$('color-group').style.display=m?'':'none';$('fields-filter-group').style.display=m?'none':'';};
  $('chart-topic').oninput=e=>populateSubKeys(e.target.value.trim(),'');
  }catch(e){console.warn('setupEv:',e)}
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.isContentEditable)return;
    if(e.key==='Escape'){if(!$('modal-overlay').classList.contains('hidden'))closeModal();else if(S.maxId!==null)closeBI();}
    if(e.ctrlKey&&e.key==='n'){e.preventDefault();openModal();}
    if(e.ctrlKey&&e.key==='w'){e.preventDefault();if(S.selectedId!==null)removeChart(S.selectedId);}
    if(e.code==='Space'){e.preventDefault();if(S.selectedId!==null)togglePause(S.selectedId);}
  });
  // Status bar updater every second
  setInterval(updateStatusbar,1000);
}

function updateStatusbar(){
  const dot=$('sb-dot'),conn=$('sb-conn');
  if(S.connected){dot.style.background='var(--success)';conn.textContent=lang==='zh'?'已连接':'Connected';}
  else if(S.connecting){dot.style.background='var(--warning)';conn.textContent=lang==='zh'?'连接中':'Connecting';}
  else{dot.style.background='var(--text-4)';conn.textContent=lang==='zh'?'未连接':'Disconnected';}
  $('sb-charts').textContent=S.charts.length;
  // Total points
  let tot=0;for(const id in S.data){for(const f in S.data[id].fields)tot+=S.data[id].fields[f].length;}
  $('sb-points').textContent=tot.toLocaleString();
  // Msg rate
  $('sb-rate').textContent=S.msgRateTimer;
  S.msgRate=S.msgRateTimer;S.msgRateTimer=0;
  // Memory estimate
  const memKB=Math.round((tot*16+ptPool.length*8)/1024);
  $('sb-mem').textContent=memKB<1024?memKB+' KB':(memKB/1024).toFixed(1)+' MB';
}

async function doConnect(){
  const url=$('broker-url').value.trim();if(!url)return;
  const st=$('status-text');st.textContent=t('connecting');st.style.color='var(--warning)';
  $('connect-btn').disabled=true;S.connecting=true;$('status-dot').className='status-dot wait';save();
  const r=await window.mqttAPI.connect({url,username:$('mqtt-user').value.trim()||undefined,password:$('mqtt-pass').value.trim()||undefined,clientId:$('mqtt-cid').value.trim()||undefined});
  if(!r.success){S.connecting=false;$('connect-btn').disabled=false;$('status-dot').className='status-dot err';st.textContent=t('connectionFailed')+(r.error?': '+r.error:'');st.style.color='var(--error)';toast(t('connectionFailed'),'error');}
  else toast(t('connected'),'success');
}
function subAll(){const ts=new Set();S.charts.forEach(c=>{if(c.topic&&(c.source||'mqtt')==='mqtt')ts.add(c.topic);});ts.forEach(tp=>window.mqttAPI.subscribe(tp));}
function unsubIfNeeded(topic){if(topic.startsWith('opcua:')||topic.startsWith('modbus:'))return;if(!S.charts.some(c=>c.topic===topic))window.mqttAPI.unsubscribe(topic);}

/* ─── Data Processing ─── */
function processMsg(ch,payload){
  if(!S.data[ch.id])S.data[ch.id]={fields:{}};
  S.lastPayloadByTopic[ch.topic]=payload;
  const d=S.data[ch.id],now=new Date();
  if(ch.mode==='manual'){
    const v=evalExpr(payload,ch.expression);
    if(v==null||isNaN(v))return;
    if(!d.fields._v)d.fields._v=[];
    const a=d.fields._v;a.push(pt(now,+v));
    if(a.length>ch.maxPoints){const old=a.shift();if(old)recyclePt(old);}
    S.msgRateTimer++;queueUp(ch.id);return;
  }
  let nf=false;
  let dataObj=payload;
  if(ch.subKey){dataObj=payload[ch.subKey];if(!dataObj||typeof dataObj!=='object')return;}
  if(dataObj&&typeof dataObj==='object'&&!Array.isArray(dataObj)){
    for(const[k,v]of Object.entries(dataObj)){
      const n=+v;if(isNaN(n))continue;
      if(!ch.fieldsFilter.includes(k))continue;
      if(!d.fields[k]){d.fields[k]=[];nf=true;}
      const a=d.fields[k];a.push(pt(now,n));
      if(a.length>ch.maxPoints){const old=a.shift();if(old)recyclePt(old);}
    }
  }
  if(nf){renderGrid();}
  pruneData(ch.id);
  queueUp(ch.id);
}
function evalExpr(d,e){try{return new Function('data',`return (${e});`)(d)}catch{return null}}

/* ─── Memory management: prune data older than timeRange ─── */
function pruneData(id){
  const ch=S.charts.find(c=>c.id===id),d=S.data[id];
  if(!ch||!d)return;
  const rangeMs=TIME_RANGES[ch.timeRange]||0;
  if(rangeMs===0)return; // 'all' = keep everything (capped by maxPoints)
  const cutoff=Date.now()-rangeMs;
  let pruned=false;
  for(const f in d.fields){
    const a=d.fields[f];
    let i=0;
    while(i<a.length&&a[i].x.getTime()<cutoff)i++;
    if(i>0){a.splice(0,i);pruned=true;}
  }
  return pruned;
}

function pruneAll(){
  S.charts.forEach(ch=>{if(pruneData(ch.id))queueUp(ch.id);});
}

function setTimeRange(id,range){
  const ch=S.charts.find(c=>c.id===id);
  if(!ch)return;
  ch.timeRange=range;
  pruneData(id);
  try{if(S.inst[id])S.inst[id].update('none');}catch{}
  queueUp(id);
  save();
}

/* ─── Stats ─── */
function stats(pts){
  if(!pts||!pts.length)return null;
  let mn=Infinity,mx=-Infinity,sm=0;
  for(const p of pts){if(p.y<mn)mn=p.y;if(p.y>mx)mx=p.y;sm+=p.y;}
  const cur=pts[pts.length-1].y,first=pts[0].y,ch=cur-first,pct=first!==0?(ch/Math.abs(first))*100:0;
  return{cur,mn,mx,avg:sm/pts.length,count:pts.length,change:ch,pct,firstTime:pts[0].x,lastTime:pts[pts.length-1].x};
}

/* ─── CRUD ─── */
function addChart(cfg){
  const id=S.nextId++;
  const ff=Array.isArray(cfg.fieldsFilter)?cfg.fieldsFilter.filter(Boolean):(cfg.fieldsFilter||'').split(',').map(s=>s.trim()).filter(Boolean);
  const ch={id,paused:false,title:cfg.title||`Chart ${id}`,topic:cfg.topic||'',source:cfg.source||'mqtt',mode:cfg.mode||'auto',expression:cfg.expression||'data.value',maxPoints:+cfg.maxPoints||10000,color:cfg.color||PALETTE[(S.charts.length)%PALETTE.length],yLabel:cfg.yLabel||'',fieldsFilter:ff,timeRange:cfg.timeRange||DEFAULT_TIME_RANGE,h:null,limits:JSON.parse(JSON.stringify(DLIMITS)),subKey:cfg.subKey||'',hiddenFields:cfg.hiddenFields||[]};
  S.charts.push(ch);S.data[id]={fields:{}};
  renderGrid();
  if(S.connected&&ch.topic&&ch.source==='mqtt')window.mqttAPI.subscribe(ch.topic);
  save();return ch;
}
function recycleData(id){const d=S.data[id];if(!d)return;for(const f in d.fields){const a=d.fields[f];while(a.length){const p=a.pop();if(p)recyclePt(p);}}}
function removeChart(id){
  const card=document.querySelector(`.card[data-cid="${id}"]`);
  const ch=S.charts.find(c=>c.id===id);
  const topic=ch?.topic;
  if(card){card.classList.add('removing');setTimeout(()=>{
    S.charts=S.charts.filter(c=>c.id!==id);recycleData(id);delete S.data[id];
    if(S.inst[id]){S.inst[id].destroy();delete S.inst[id];}
    if(topic)unsubIfNeeded(topic);
    if(S.maxId===id)closeBI();if(S.selectedId===id)S.selectedId=null;
    renderGrid();save();
  },180);}else{
    S.charts=S.charts.filter(c=>c.id!==id);recycleData(id);delete S.data[id];
    if(S.inst[id]){S.inst[id].destroy();delete S.inst[id];}
    if(topic)unsubIfNeeded(topic);
    if(S.maxId===id)closeBI();if(S.selectedId===id)S.selectedId=null;
    renderGrid();save();
  }
}
function togglePause(id){const ch=S.charts.find(c=>c.id===id);if(ch){ch.paused=!ch.paused;save();}}

/* ─── Render Grid ─── */
function renderGrid(){
  const c=$('charts-container'),empty=$('empty-state');
  if(!S.charts.length){c.innerHTML='';c.className='grid';empty.style.display='';return;}
  empty.style.display='none';
  const n=S.charts.length;c.className=`grid has-${Math.min(n,2)}`;
  applyGridGap();
  const ex=new Map();
  c.querySelectorAll('.card').forEach(el=>{const id=+el.dataset.cid;if(S.charts.some(ch=>ch.id===id))ex.set(id,el);});
  const f=document.createDocumentFragment();
  S.charts.forEach(ch=>{let el=ex.get(ch.id);if(el){f.appendChild(el);ex.delete(ch.id);return;}el=createCard(ch);f.appendChild(el);});
  ex.forEach(el=>{const id=+el.dataset.cid;if(S.inst[id]){S.inst[id].destroy();delete S.inst[id];}});
  c.innerHTML='';c.appendChild(f);
  requestAnimationFrame(()=>{
    S.charts.forEach(ch=>{
      const cv=$(`cv-${ch.id}`);
      if(cv&&!S.inst[ch.id])initChart(ch,cv);
      // Apply saved size
      const card=document.querySelector(`.card[data-cid="${ch.id}"]`);
      if(card&&ch.h)card.style.height=ch.h+'px';
    });
    S.charts.forEach(ch=>_upd(ch.id));
    if(S.selectedId!==null){const c2=document.querySelector(`.card[data-cid="${S.selectedId}"]`);if(c2)c2.classList.add('selected');const ft=$(`cf-${S.selectedId}`);if(ft){ft.style.display='';renderFieldToolbar(S.selectedId);}}
    // Observe card resize to save heights
    S.charts.forEach(ch=>{
      const card=document.querySelector(`.card[data-cid="${ch.id}"]`);
      if(card&&!card._ro){
        card._roTimer=null;
        card._ro=new ResizeObserver(()=>{
          ch.h=card.offsetHeight;
          if(card._roTimer)clearTimeout(card._roTimer);
          card._roTimer=setTimeout(save,300);
        });
        card._ro.observe(card);
      }
    });
  });
}

function topicLabel(ch){
  if(ch.source==='opcua')return 'OPC UA · '+ch.topic.replace(/^opcua:/,'');
  if(ch.source==='modbus')return 'Modbus · '+ch.topic.replace(/^modbus:/,'');
  return ch.topic+(ch.subKey?' / '+ch.subKey:'');
}

function createCard(ch){
  const card=document.createElement('div');
  card.className='card';card.dataset.cid=ch.id;card.draggable=true;
  card.innerHTML=`<div class="card-head"><span class="card-title" id="ct-${ch.id}" ondblclick="renameChart(${ch.id})" title="Double-click to rename">${esc(ch.title)}</span><span class="card-topic">${esc(topicLabel(ch))}</span><select class="time-sel" onchange="setTimeRange(${ch.id},this.value)" title="Time range">${Object.keys(TIME_RANGES).map(r=>`<option value="${r}"${ch.timeRange===r?' selected':''}>${r}</option>`).join('')}</select><div class="card-acts"><button class="act limit" onclick="event.stopPropagation();toggleLimits(${ch.id})" title="Limits">⫧</button><button class="act pause" onclick="togglePause(${ch.id})" title="Pause">${ch.paused?'▶':'⏸'}</button><button class="act max" onclick="openBI(${ch.id})" title="Maximize">⛶</button><button class="act del" onclick="removeChart(${ch.id})" title="Delete">✕</button></div></div><div class="card-body"><canvas id="cv-${ch.id}"></canvas><div class="limit-popover" id="lp-${ch.id}"></div></div><div class="card-legend" id="lg-${ch.id}"></div><div class="card-fields" id="cf-${ch.id}"></div><div class="card-resize"></div>`;
  // Click to select chart (not when clicking buttons/selects/legend)
  card.addEventListener('click',e=>{if(e.target.closest('button')||e.target.closest('select')||e.target.closest('.legend-item')||e.target.closest('.ft-chip')||e.target.isContentEditable)return;selectChart(ch.id);});
  card.addEventListener('dragstart',e=>{if(e.target.closest('.card-resize')||e.target.isContentEditable){e.preventDefault();return;}dragSrc=ch.id;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';const g=card.cloneNode(true);g.className='card drag-ghost';g.style.width=card.offsetWidth+'px';document.body.appendChild(g);e.dataTransfer.setDragImage(g,0,0);setTimeout(()=>document.body.removeChild(g),0);});
  card.addEventListener('dragend',()=>{card.classList.remove('dragging');document.querySelectorAll('.card').forEach(c=>c.classList.remove('drag-over'));dragSrc=null;});
  card.addEventListener('dragover',e=>{e.preventDefault();if(dragSrc!==ch.id)card.classList.add('drag-over');});
  card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
  card.addEventListener('drop',()=>{card.classList.remove('drag-over');if(dragSrc&&dragSrc!==ch.id)reorder(dragSrc,ch.id);});
  return card;
}

function renameChart(id){
  const el=$(`ct-${id}`);if(!el)return;
  el.contentEditable=true;el.focus();
  const range=document.createRange();range.selectNodeContents(el);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  el.addEventListener('blur',()=>{el.contentEditable=false;const ch=S.charts.find(c=>c.id===id);if(ch){ch.title=el.textContent.trim()||`Chart ${id}`;el.textContent=ch.title;save();}},{once:true});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el.blur();}if(e.key==='Escape'){el.textContent=S.charts.find(c=>c.id===id)?.title||'';el.blur();}});
}
function reorder(f,t){const fi=S.charts.findIndex(c=>c.id===f),ti=S.charts.findIndex(c=>c.id===t);if(fi===-1||ti===-1)return;const[m]=S.charts.splice(fi,1);S.charts.splice(ti,0,m);renderGrid();save();}

/* ─── Chart.js with gradient fills & bezier ─── */
function makeGradient(ctx,color){
  const g=ctx.createLinearGradient(0,0,0,300);
  g.addColorStop(0,color+'40');g.addColorStop(1,color+'00');return g;
}

const chartOpts=(ch,large)=>({
  responsive:true,maintainAspectRatio:false,animation:{duration:300,easing:'easeOutQuart'},
  interaction:{mode:'nearest',intersect:false},
  plugins:{
    legend:{display:false},
    tooltip:{backgroundColor:'#111827',titleColor:'#94a3b8',bodyColor:'#e5e7eb',borderColor:'#1f2937',borderWidth:1,padding:10,cornerRadius:8,titleFont:{size:10},bodyFont:{size:11},usePointStyle:true,boxPadding:4},
  },
  scales:{
    x:{type:'time',time:{unit:'second',displayFormats:{second:'HH:mm:ss',minute:'HH:mm',hour:'HH:mm'}},grid:{color:'rgba(255,255,255,.03)'},ticks:{color:'#64748b',maxTicksLimit:large?12:8,font:{size:large?11:9}}},
    y:{beginAtZero:false,grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#64748b',font:{size:large?11:9}},title:{display:!!ch.yLabel,text:ch.yLabel||'',color:'#94a3b8',font:{size:large?11:10}}},
  },
});

function initChart(ch,canvas){
  try{
    const ctx=canvas.getContext('2d');
    const data=S.data[ch.id];const fields=data?Object.keys(data.fields):[];
    S.inst[ch.id]=new Chart(ctx,{type:'line',data:{datasets:buildDS(ch,fields,data,ctx)},options:chartOpts(ch,false)});
  }catch(e){console.warn('initChart:',e.message);}
}

function buildDS(ch,fields,data,ctx){
  const ds=[];
  if(ch.mode==='manual'){
    const c=ch.color;
    ds.push({label:ch.title,data:data?.fields._v||[],borderColor:c,backgroundColor:ctx?makeGradient(ctx,c):c+'15',borderWidth:2.5,fill:true,tension:0.4,pointRadius:0,pointHoverRadius:5,pointHoverBackgroundColor:c,pointHoverBorderColor:'#fff',pointHoverBorderWidth:2,hidden:ch.hiddenFields.includes('_v')});
  }else{
    fields.forEach((f,i)=>{const ci=i%PALETTE.length,c=PALETTE[ci];
      ds.push({label:f,data:data?.fields[f]||[],borderColor:c,backgroundColor:ctx?makeGradient(ctx,c):c+'12',borderWidth:2,fill:false,tension:0.4,pointRadius:0,pointHoverRadius:5,pointHoverBackgroundColor:c,pointHoverBorderColor:'#fff',pointHoverBorderWidth:2,hidden:ch.hiddenFields.includes(f)});
    });
    if(!ds.length)ds.push({label:ch.title,data:[],borderColor:PALETTE[0],backgroundColor:PALETTE[0]+'12',borderWidth:2,fill:false,tension:0.4,pointRadius:0});
  }
  return ds;
}

function _upd(id){
  const inst=S.inst[id],data=S.data[id],ch=S.charts.find(c=>c.id===id);
  if(!inst||!data||!ch)return;
  const fields=Object.keys(data.fields);
  try{
    if(ch.mode==='manual'){
      if(!inst.data.datasets[0]){const ds=buildDS(ch,['_v'],data);if(ds.length)inst.data.datasets.push(ds[0]);}
      if(inst.data.datasets[0])inst.data.datasets[0].data=data.fields._v||[];
    }else{
      fields.forEach((f,i)=>{
        if(i<inst.data.datasets.length){inst.data.datasets[i].label=f;inst.data.datasets[i].data=data.fields[f]||[];inst.data.datasets[i].hidden=ch.hiddenFields.includes(f);}
        else{const ci=i%PALETTE.length,c=PALETTE[ci];inst.data.datasets.push({label:f,data:data.fields[f]||[],borderColor:c,backgroundColor:c+'12',borderWidth:2,fill:false,tension:0.4,pointRadius:0,pointHoverRadius:5,pointHoverBackgroundColor:c,pointHoverBorderColor:'#fff',pointHoverBorderWidth:2,hidden:ch.hiddenFields.includes(f)});}
      });
      while(inst.data.datasets.length>Math.max(1,fields.length))inst.data.datasets.pop();
      if(!inst.data.datasets.length){const c=PALETTE[0];inst.data.datasets.push({label:ch.title,data:[],borderColor:c,backgroundColor:c+'12',borderWidth:2,fill:false,tension:0.4,pointRadius:0});}
    }
    inst.update('none');
  }catch(e){console.warn('Chart:',e.message)}
  updLegend(id);
}

function updLegend(id){
  const el=$(`lg-${id}`);if(!el)return;
  const ch=S.charts.find(c=>c.id===id),data=S.data[id];if(!ch||!data)return;
  const fields=ch.mode==='manual'?['_v']:Object.keys(data.fields);
  const inst=S.inst[id];
  el.innerHTML=fields.map(f=>{
    const a=data.fields[f]||[],last=a.length?a[a.length-1].y:null;
    const nm=f==='_v'?ch.title:f;
    const ci=(ch.mode==='manual'?0:fields.indexOf(f))%PALETTE.length;
    const color=ch.mode==='manual'?ch.color:PALETTE[ci];
    // Check if this dataset is hidden
    const dsIdx=ch.mode==='manual'?0:fields.indexOf(f);
    const hidden=inst&&inst.data.datasets[dsIdx]?inst.data.datasets[dsIdx].hidden:false;
    return `<span class="legend-item${hidden?' hidden-line':''}" onclick="toggleLine(${id},${dsIdx})"><span class="legend-dot" style="background:${color}"></span>${esc(nm)}${last!=null?` <span class="legend-val">${fmt(last)}</span>`:''}</span>`;
  }).join('');
}

function toggleLine(id,dsIdx){
  const inst=S.inst[id];if(!inst||!inst.data.datasets[dsIdx])return;
  const ch=S.charts.find(c=>c.id===id);if(!ch)return;
  inst.data.datasets[dsIdx].hidden=!inst.data.datasets[dsIdx].hidden;
  const fields=ch.mode==='manual'?['_v']:Object.keys(S.data[id].fields);
  const fName=fields[dsIdx];if(!fName)return;
  if(inst.data.datasets[dsIdx].hidden){if(!ch.hiddenFields.includes(fName))ch.hiddenFields.push(fName);}
  else{ch.hiddenFields=ch.hiddenFields.filter(f=>f!==fName);}
  try{inst.update('none');}catch{}
  updLegend(id);
  if(S.selectedId===id)renderFieldToolbar(id);
  // Sync BI if open
  if(S.maxId===id&&S.maxInst){try{S.maxInst.update('none');}catch{}}
  save();
}

/* ─── Limit Lines ─── */
function toggleLimits(id){
  const ch=S.charts.find(c=>c.id===id);if(!ch)return;
  const pop=$(`lp-${id}`);if(!pop)return;
  if(pop.style.display==='block'){pop.style.display='none';return;}
  renderLimitPopover(id);
  pop.style.display='block';
}

function renderLimitPopover(id){
  const ch=S.charts.find(c=>c.id===id);if(!ch)return;
  const pop=$(`lp-${id}`);if(!pop)return;
  const L=ch.limits;
  pop.innerHTML=`<div class="lp-head">${t('limits')} <button class="lp-close" onclick="toggleLimits(${id})">✕</button></div>
<div class="lp-row"><label class="lp-toggle"><input type="checkbox" ${L.upper.on?'checked':''} oninput="setLimit(${id},'upper','on',this.checked)"> ${t('upperLimit')}</label><input type="number" class="lp-val" value="${L.upper.value}" oninput="setLimit(${id},'upper','value',+this.value)"><input type="color" class="lp-col" value="${L.upper.color}" oninput="setLimit(${id},'upper','color',this.value)"><input class="lp-lbl" value="${esc(L.upper.label)}" placeholder="${t('limitLabel')}" oninput="setLimit(${id},'upper','label',this.value)"></div>
<div class="lp-row"><label class="lp-toggle"><input type="checkbox" ${L.lower.on?'checked':''} oninput="setLimit(${id},'lower','on',this.checked)"> ${t('lowerLimit')}</label><input type="number" class="lp-val" value="${L.lower.value}" oninput="setLimit(${id},'lower','value',+this.value)"><input type="color" class="lp-col" value="${L.lower.color}" oninput="setLimit(${id},'lower','color',this.value)"><input class="lp-lbl" value="${esc(L.lower.label)}" placeholder="${t('limitLabel')}" oninput="setLimit(${id},'lower','label',this.value)"></div>`;
}

function setLimit(id,which,prop,val){
  id=+id;
  const ch=S.charts.find(c=>c.id===id);if(!ch||!ch.limits)return;
  ch.limits[which][prop]=val;
  try{if(S.inst[id])S.inst[id].update('none');}catch{}
  try{if(S.maxId===id&&S.maxInst)S.maxInst.update('none');}catch{}
  save();
}

// Chart.js plugin to draw limit lines on canvas
const limitPlugin={id:'limits',afterDraw:function(chart){
  const canvasId=chart.canvas.id||'';
  let ch=null;
  if(canvasId.startsWith('cv-')){
    ch=S.charts.find(c=>c.id===+canvasId.replace('cv-',''));
  }else if(canvasId==='bi-canvas'&&S.maxId!=null){
    ch=S.charts.find(c=>c.id===S.maxId);
  }
  if(!ch||!ch.limits)return;
  if(!ch.limits.upper.on&&!ch.limits.lower.on)return;
  const{ctx,chartArea:{top,bottom,left,right},scales}=chart;
  if(!scales.y)return;
  const drawLine=({value,color,label,on})=>{
    if(!on)return;
    const y=scales.y.getPixelForValue(value);
    if(y<top-5||y>bottom+5)return;
    ctx.save();
    ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
    ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle=color;ctx.font='9px -apple-system,sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';
    ctx.fillText(label?label+': '+value:value,right-2,y-2);
    ctx.restore();
  };
  const fillZone=(which)=>{
    if(!ch.limits[which].on)return;
    const y=scales.y.getPixelForValue(ch.limits[which].value);
    if(y<top||y>bottom)return;
    ctx.save();
    ctx.fillStyle=ch.limits[which].color+'20';
    if(which==='upper')ctx.fillRect(left,top,right-left,y-top);
    else ctx.fillRect(left,y,right-left,bottom-y);
    ctx.restore();
  };
  drawLine({...ch.limits.upper});drawLine({...ch.limits.lower});
  fillZone('upper');fillZone('lower');
}};

// Register plugin
Chart.register(limitPlugin);

/* ─── Interactive field management ─── */
function selectChart(id){
  S.selectedId=S.selectedId===id?null:id;
  document.querySelectorAll('.card').forEach(c=>{c.classList.toggle('selected',+c.dataset.cid===S.selectedId);});
  // Show/hide field toolbar
  document.querySelectorAll('.card-fields').forEach(el=>{el.style.display='none';});
  if(S.selectedId!==null){
    const ft=$(`cf-${S.selectedId}`);
    if(ft){ft.style.display='';renderFieldToolbar(S.selectedId);}
  }
  // Update JSON chips to reflect selected chart
  renderJsonPreview();
}

function getAvailableFields(ch){
  const data=S.data[ch.id];
  const collected=data?Object.keys(data.fields):[];
  const last=S.lastPayloadByTopic[ch.topic];
  let jsonFields=[];
  if(last&&typeof last==='object'&&!Array.isArray(last)){
    const obj=ch.subKey?last[ch.subKey]:last;
    if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
      jsonFields=Object.entries(obj).filter(([,v])=>!isNaN(+v)).map(([k])=>k);
    }
  }
  return [...new Set([...collected,...jsonFields.filter(f=>ch.fieldsFilter.includes(f))])];
}

function renderFieldToolbar(id){
  const ch=S.charts.find(c=>c.id===id);if(!ch)return;
  const el=$(`cf-${id}`);if(!el)return;
  const available=getAvailableFields(ch);
  if(!available.length){el.innerHTML=`<span class="ft-empty">${lang==='zh'?'暂无字段，等待数据...':'No fields yet, waiting for data...'}</span>`;return;}
  const data=S.data[id],inst=S.inst[id];
  const fields=ch.mode==='manual'?['_v']:Object.keys(data?.fields||{});
  el.innerHTML=available.map(f=>{
    const hasData=!!data?.fields[f];
    const dsIdx=fields.indexOf(f);
    const hidden=inst&&inst.data.datasets[dsIdx]?inst.data.datasets[dsIdx].hidden:false;
    const ci=(ch.mode==='manual'?0:Math.max(0,fields.indexOf(f)))%PALETTE.length;
    const color=ch.mode==='manual'?ch.color:PALETTE[ci];
    let cls='ft-chip';
    if(hasData&&!hidden)cls+=' ft-active';
    else if(hasData&&hidden)cls+=' ft-hidden';
    else cls+=' ft-available';
    const icon=hasData&&!hidden?'●':hasData&&hidden?'⊘':'+';
    const nm=f==='_v'?ch.title:f;
    return `<span class="${cls}" onclick="toggleField(${id},'${esc(f)}')" style="--cc:${color}"><span class="ft-icon">${icon}</span>${esc(nm)}</span>`;
  }).join('');
}

function toggleField(chartId,field){
  const ch=S.charts.find(c=>c.id===chartId),data=S.data[chartId];
  if(!ch||!data)return;
  if(data.fields[field]){
    const inst=S.inst[chartId];
    const fields=Object.keys(data.fields);
    const dsIdx=fields.indexOf(field);
    if(inst&&inst.data.datasets[dsIdx]!==undefined){
      inst.data.datasets[dsIdx].hidden=!inst.data.datasets[dsIdx].hidden;
      // Persist hidden state
      if(inst.data.datasets[dsIdx].hidden){
        if(!ch.hiddenFields.includes(field))ch.hiddenFields.push(field);
      }else{
        ch.hiddenFields=ch.hiddenFields.filter(f=>f!==field);
      }
      inst.update('none');
    }
  }else{
    if(!ch.fieldsFilter.includes(field))ch.fieldsFilter.push(field);
  }
  updLegend(chartId);
  renderFieldToolbar(chartId);
  save();
}

/* ─── Sidebar List ─── */
/* ─── BI Dashboard ─── */
function openBI(id){S.maxId=id;const ch=S.charts.find(c=>c.id===id);if(!ch)return;$('bi-title').textContent=ch.title;$('bi-sub').textContent=ch.topic;$('bi-view').classList.remove('hidden');pruneData(id);renderBI();}
function renderBI(){
  if(S.maxId==null)return;
  const ch=S.charts.find(c=>c.id===S.maxId),data=S.data[S.maxId];if(!ch||!data)return;
  const fields=ch.mode==='manual'?['_v']:Object.keys(data.fields);
  renderBIKPI(fields,ch,data);renderBIChart(fields,ch,data);renderBITable(fields,ch,data);
}
function renderBIKPI(fields,ch,data){
  $('bi-kpis').innerHTML=fields.map(f=>{
    const a=data.fields[f]||[],st=stats(a);if(!st)return'';
    const nm=f==='_v'?ch.title:f;const ci=(ch.mode==='manual'?0:fields.indexOf(f))%PALETTE.length;
    const color=ch.mode==='manual'?ch.color:PALETTE[ci];
    const tc=st.pct>0.1?'up':st.pct<-0.1?'down':'flat';
    const ar=st.pct>0.1?'▲':st.pct<-0.1?'▼':'—';
    return `<div class="kpi"><div class="kpi-label"><span class="ld" style="background:${color}"></span>${esc(nm)}</div><div class="kpi-value">${fmt(st.cur)}</div><div class="kpi-sub"><span>${t('min')} ${fmt(st.mn)}</span><span>${t('max')} ${fmt(st.mx)}</span><span>${t('avg')} ${fmt(st.avg)}</span></div><div class="kpi-trend ${tc}">${ar} ${Math.abs(st.pct).toFixed(1)}% · ${st.count} ${t('points')}</div></div>`;
  }).join('');
  let tot=0,lt=null;fields.forEach(f=>{const a=data.fields[f]||[];tot+=a.length;if(a.length)lt=a[a.length-1].x;});
  $('bi-meta').textContent=`${tot} ${t('points')}${lt?' · '+t('lastUpdate')+' '+new Date(lt).toLocaleTimeString():''}`;
}
function renderBIChart(fields,ch,data){
  try{
    if(S.maxInst){S.maxInst.destroy();S.maxInst=null;}
    const cv=$('bi-canvas'),ctx=cv.getContext('2d');
    const ds=buildDS(ch,fields,data,ctx).map(d=>({...d,borderWidth:2.8,pointRadius:1,pointHitRadius:14}));
    const o=chartOpts(ch,true);
    o.plugins.legend={display:true,labels:{color:'#94a3b8',font:{size:11},padding:14,usePointStyle:true,pointStyle:'circle'}};
    o.scales.x.grid.color='rgba(255,255,255,.04)';o.scales.y.grid.color='rgba(255,255,255,.05)';
    S.maxInst=new Chart(ctx,{type:'line',data:{datasets:ds},options:o});
  }catch(e){console.warn('BI Chart:',e.message);}
}
function renderBITable(fields,ch,data){
  $('bi-tbody').innerHTML=fields.map(f=>{
    const a=data.fields[f]||[],st=stats(a)||{cur:'—',mn:'—',mx:'—',avg:'—',count:0};
    const nm=f==='_v'?ch.title:f;const ci=(ch.mode==='manual'?0:fields.indexOf(f))%PALETTE.length;
    const color=ch.mode==='manual'?ch.color:PALETTE[ci];
    return `<tr><td><span class="ld" style="background:${color}"></span>${esc(nm)}</td><td>${fmt(st.cur)}</td><td>${fmt(st.mn)}</td><td>${fmt(st.mx)}</td><td>${fmt(st.avg)}</td><td>${st.count}</td></tr>`;
  }).join('');
}
function updBI(){
  if(S.maxId==null||!S.maxInst)return;
  const ch=S.charts.find(c=>c.id===S.maxId),data=S.data[S.maxId];if(!ch||!data)return;
  try{
    const fields=ch.mode==='manual'?['_v']:Object.keys(data.fields);
    S.maxInst.data.datasets=buildDS(ch,fields,data).map(d=>({...d,borderWidth:2.8,pointRadius:1}));
    S.maxInst.update('none');
    renderBIKPI(fields,ch,data);renderBITable(fields,ch,data);
  }catch(e){console.warn('updBI:',e.message);}
}
function closeBI(){S.maxId=null;$('bi-view').classList.add('hidden');if(S.maxInst){S.maxInst.destroy();S.maxInst=null;}}

/* ─── Export CSV ─── */
function exportCSV(){
  if(S.maxId==null)return;
  const ch=S.charts.find(c=>c.id===S.maxId),data=S.data[S.maxId];if(!ch||!data)return;
  const fields=ch.mode==='manual'?['_v']:Object.keys(data.fields);if(!fields.length)return;
  const times=new Set();fields.forEach(f=>(data.fields[f]||[]).forEach(p=>times.add(p.x.getTime())));
  const ts=[...times].sort((a,b)=>a-b);
  const rows=[['timestamp',...fields.map(f=>f==='_v'?ch.title:f)]];
  ts.forEach(t=>{const r=[new Date(t).toISOString()];fields.forEach(f=>{const p=(data.fields[f]||[]).find(p=>p.x.getTime()===t);r.push(p?p.y:'');});rows.push(r);});
  const csv=rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const b=new Blob([csv],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`${ch.title.replace(/[^a-zA-Z0-9_\-]/g,'_')}_${Date.now()}.csv`;a.click();URL.revokeObjectURL(a.href);
}

/* ─── Modal ─── */
function onSourceChange(){
  const src=$('chart-source').value;
  const isM=$('chart-mode').value==='manual';
  $('topic-group').style.display=src==='mqtt'?'':'none';
  $('subkey-group').style.display=src==='mqtt'?'':'none';
  $('opcua-node-group').style.display=src==='opcua'?'':'none';
  $('modbus-reg-group').style.display=src==='modbus'?'':'none';
  $('mode-group').style.display=src==='mqtt'?'':'none';
  $('expression-group').style.display=(src==='mqtt'&&isM)?'':'none';
  $('color-group').style.display=(src==='mqtt'&&isM)?'':'none';
  $('fields-filter-group').style.display=(src==='mqtt'&&!isM)?'':'none';
  if(src==='opcua')populateOpcuaNodeSelect();
  if(src==='modbus')populateModbusRegSelect();
}
function populateOpcuaNodeSelect(){
  const sel=$('chart-opcua-node');if(!sel)return;
  if(!S.opcua.nodes.length){sel.innerHTML=`<option value="">${lang==='zh'?'暂无订阅节点':'No subscribed nodes'}</option>`;return;}
  sel.innerHTML=S.opcua.nodes.map(n=>`<option value="${esc(n.nodeId)}">${esc(n.displayName)} (${esc(n.nodeId)})</option>`).join('');
}
function populateModbusRegSelect(){
  const sel=$('chart-modbus-reg');if(!sel)return;
  if(!S.modbus.registers.length){sel.innerHTML=`<option value="">${lang==='zh'?'暂无寄存器':'No registers'}</option>`;return;}
  sel.innerHTML=S.modbus.registers.map(r=>`<option value="${esc(r.label)}">${esc(r.label)} · ${esc(r.datatype)} · ${lang==='zh'?'地址':'addr'} ${r.address}</option>`).join('');
}
function openModal(editId){
  S.editId=editId||null;
  $('modal-title').textContent=editId?t('editChart'):t('addChart');
  if(editId){const c=S.charts.find(c=>c.id===editId);if(c){$('chart-title').value=c.title;$('chart-source').value=c.source||'mqtt';$('chart-topic').value=c.topic;$('chart-mode').value=c.mode;$('chart-expression').value=c.expression;$('chart-maxpoints').value=c.maxPoints;$('chart-color').value=c.color;$('chart-ylabel').value=c.yLabel||'';$('chart-timerange').value=c.timeRange||DEFAULT_TIME_RANGE;populateSubKeys(c.topic,c.subKey||'');populateFieldChecklist(c.topic,c.subKey||'',c.fieldsFilter||[]);}}
  else{$('chart-title').value='';$('chart-source').value='mqtt';$('chart-topic').value=S.selectedJsonTopic||'';$('chart-mode').value='auto';$('chart-expression').value='data.value';$('chart-maxpoints').value='10000';$('chart-color').value=PALETTE[S.charts.length%PALETTE.length];$('chart-ylabel').value='';$('chart-timerange').value=DEFAULT_TIME_RANGE;populateSubKeys(S.selectedJsonTopic||'','');populateFieldChecklist(S.selectedJsonTopic||'','',[]);}
  onSourceChange();
  // Restore the saved node/register when editing a non-MQTT chart.
  if(editId){const c=S.charts.find(c=>c.id===editId);if(c){if(c.source==='opcua')$('chart-opcua-node').value=c.topic.replace(/^opcua:/,'');if(c.source==='modbus')$('chart-modbus-reg').value=c.topic.replace(/^modbus:/,'');}}
  $('modal-overlay').classList.remove('hidden');setTimeout(()=>$('chart-title').focus(),80);
}
function populateSubKeys(topic,selected){
  const sel=$('chart-subkey');if(!sel)return;
  let html='<option value="">— Top Level —</option>';
  if(topic){
    const last=S.lastPayloadByTopic[topic];
    if(last&&typeof last==='object'&&!Array.isArray(last)){
      for(const[k,v]of Object.entries(last)){
        if(v&&typeof v==='object'&&!Array.isArray(v)){
          html+=`<option value="${esc(k)}"${k===selected?' selected':''}>${esc(k)}</option>`;
        }
      }
    }
  }
  sel.innerHTML=html;
  // When subKey changes, refresh field checklist
  sel.onchange=()=>populateFieldChecklist($('chart-topic').value.trim(),sel.value,[]);
}
function populateFieldChecklist(topic,subKey,selectedFields){
  const el=$('field-checklist');if(!el)return;
  if(!topic){el.innerHTML=`<span class="ft-empty">${lang==='zh'?'先填 topic 并探测':'Enter topic and probe first'}</span>`;return;}
  const last=S.lastPayloadByTopic[topic];
  if(!last){el.innerHTML=`<span class="ft-empty">${lang==='zh'?'未收到数据，请先探测该 topic':'No data, probe the topic first'}</span>`;return;}
  let obj=last;
  if(subKey){obj=last[subKey];if(!obj){el.innerHTML=`<span class="ft-empty">${lang==='zh'?'该子对象无数据':'No data for this sub-object'}</span>`;return;}}
  if(!obj||typeof obj!=='object'||Array.isArray(obj)){el.innerHTML=`<span class="ft-empty">—</span>`;return;}
  const numFields=Object.entries(obj).filter(([,v])=>!isNaN(+v)&&typeof v!=='object');
  if(!numFields.length){el.innerHTML=`<span class="ft-empty">${lang==='zh'?'无数值字段':'No numeric fields'}</span>`;return;}
  const allChecked=numFields.every(([k])=>selectedFields.includes(k));
  let html=`<div class="fc-toolbar"><label class="fc-item fc-all"><input type="checkbox" id="fc-select-all" ${allChecked?'checked':''} oninput="document.querySelectorAll('#field-checklist .fc-field input').forEach(cb=>cb.checked=this.checked)"><span>${lang==='zh'?'全选':'Select All'}</span></label><input type="text" id="fc-search" class="fc-search" placeholder="${lang==='zh'?'搜索字段...':'Search fields...'}" oninput="filterFieldChecklist(this.value)"></div>`;
  html+=`<div class="fc-list">`;
  html+=numFields.map(([k,v])=>{
    const checked=selectedFields.includes(k)?'checked':'';
    return `<label class="fc-item fc-field"><input type="checkbox" value="${esc(k)}" ${checked}><span>${esc(k)}</span><span class="fc-val">${v}</span></label>`;
  }).join('');
  html+=`</div>`;
  el.innerHTML=html;
}
function filterFieldChecklist(q){
  q=q.toLowerCase();
  document.querySelectorAll('#field-checklist .fc-field').forEach(item=>{
    const name=item.querySelector('span').textContent.toLowerCase();
    item.style.display=name.includes(q)?'':'none';
  });
}
function closeModal(){$('modal-overlay').classList.add('hidden');S.editId=null;}
function saveChart(){
  const src=$('chart-source').value;
  let topic='',subKey='',checkedFields=[];
  if(src==='mqtt'){
    checkedFields=[...document.querySelectorAll('#field-checklist input[type=checkbox]:checked')].map(cb=>cb.value).filter(Boolean);
    topic=$('chart-topic').value.trim();subKey=$('chart-subkey').value;
  }else if(src==='opcua'){
    const nodeId=$('chart-opcua-node').value;
    if(!nodeId){toast(lang==='zh'?'请先订阅 OPC UA 节点':'Subscribe an OPC UA node first','warn');return;}
    topic='opcua:'+nodeId;checkedFields=['value'];
  }else{
    const label=$('chart-modbus-reg').value;
    if(!label){toast(lang==='zh'?'请先添加 Modbus 寄存器':'Add a Modbus register first','warn');return;}
    topic='modbus:'+label;checkedFields=['value'];
  }
  const cfg={title:$('chart-title').value.trim()||'Untitled',topic,source:src,mode:src==='mqtt'?$('chart-mode').value:'auto',expression:$('chart-expression').value.trim()||'data.value',maxPoints:+$('chart-maxpoints').value||10000,color:$('chart-color').value,yLabel:$('chart-ylabel').value.trim(),fieldsFilter:checkedFields,timeRange:$('chart-timerange').value,subKey};
  if(!cfg.topic){toast(t('mqttTopic')+' required','error');return;}
  if(cfg.mode==='auto'&&!checkedFields.length){toast(lang==='zh'?'请至少选择一个字段':'Select at least one field','warn');return;}
  if(S.editId){const i=S.charts.findIndex(c=>c.id===S.editId);if(i!==-1){const oldTopic=S.charts[i].topic,oldSub=S.charts[i].subKey,oldFF=S.charts[i].fieldsFilter.join(',');Object.assign(S.charts[i],cfg);if(S.inst[S.editId]){S.inst[S.editId].destroy();delete S.inst[S.editId];}if(oldTopic!==cfg.topic||oldSub!==cfg.subKey||oldFF!==checkedFields.join(',')){recycleData(S.editId);S.data[S.editId]={fields:{}};}renderGrid();}}
  else addChart(cfg);
  closeModal();save();
}

/* ─── Utils ─── */
function $(id){return document.getElementById(id);}
function esc(s){const d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML;}
function fmt(n){if(n==null||n==='—')return'—';if(Number.isInteger(n))return n.toLocaleString();return(+n).toFixed(2);}
function togglePanel(el){el.classList.toggle('collapsed');}
window.removeChart=removeChart;window.togglePause=togglePause;window.openBI=openBI;window.togglePanel=togglePanel;window.toggleLine=toggleLine;window.setTimeRange=setTimeRange;window.toggleField=toggleField;window.selectChart=selectChart;window.renameChart=renameChart;window.selectJsonTopic=selectJsonTopic;window.toggleLimits=toggleLimits;window.setLimit=setLimit;window.toggleFieldByPath=toggleFieldByPath;window.filterFieldChecklist=filterFieldChecklist;window.browseInto=browseInto;window.unsubscribeOpcua=unsubscribeOpcua;window.removeModbusRegister=removeModbusRegister;

/* Quick-add chart for a single field from JSON preview */
function quickAddField(topic,fieldPath,suggestedSubKey){
  if(!S.connected){toast(lang==='zh'?'请先连接 MQTT':'Connect first','warn');return;}
  // If path has a dot, split into subKey + fieldName
  let subKey='',fieldName=fieldPath;
  const dotIdx=fieldPath.indexOf('.');
  if(dotIdx>0){
    subKey=fieldPath.substring(0,dotIdx);
    fieldName=fieldPath.substring(dotIdx+1);
  }
  if(suggestedSubKey&&!subKey)subKey=suggestedSubKey;
  addChart({title:fieldName,topic,mode:'auto',fieldsFilter:fieldName,subKey});
}

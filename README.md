# MQTT Charts

实时 MQTT JSON 数据可视化仪表盘 — 基于 Electron + Chart.js 的桌面图表工具。

Real-time MQTT JSON data visualization dashboard — a desktop charting tool built with Electron + Chart.js.

![](screenshot.png)

## Features

- **MQTT 连接** — 支持用户名/密码认证，可自定义 Client ID
- **OPC UA 数据源（v1.1.0，鉴权 v1.2.0）** — 连接 `opc.tcp://` 端点，浏览节点、订阅数值（可设采样间隔），断线自动重连；支持匿名、用户名密码、X.509 证书三种鉴权与安全策略/模式；数值进入同一图表引擎，与 MQTT 字段并列显示并标明来源
- **Modbus TCP 数据源（v1.1.0）** — 读保持寄存器 / 输入寄存器，可设轮询间隔，寄存器映射到图表字段（含倍率 scale 与单位 unit）
- **MQTT 主题树（v1.2.0）** — 实时层级树：展开/折叠、每主题消息计数、搜索过滤、点主题进 JSON 预览 / 一键建图 / 查看最近 10 条 payload 历史；订阅 `#` 后树随消息自动生长
- **实时图表** — 自动多线模式（所有数字字段）或自定义 JS 表达式
- **BI 看板模式** — 点击卡片最大化，展示 KPI、大图、明细表
- **内存安全** — 对象池复用数据点、消息批处理、时间范围自动裁剪
- **暗色主题** — #111827 色系，圆角面板，Recordly 风格
- **i18n 中英文** — 一键切换语言
- **响应式布局** — 侧边栏可折叠、面板可拖拽调整高度、图表可拖拽排序
- **交互式字段管理** — 选中图表后通过字段工具栏切换显示/隐藏，JSON 预览区支持快速添加
- **导出 CSV** — BI 视图中一键导出时序数据
- **持久化** — 图表配置、面板布局、Broker 地址自动保存到 localStorage

## Quick Start

```bash
# 安装依赖
npm install

# 启动（开发模式，有 cmd 窗口）
npm start

# 启动（无 cmd 窗口，推荐）
powershell -File start.ps1

# 打包 Windows exe
npm run build
```

## Usage

1. 启动后点击 **⚡ Test Connection & Demo** 一键连接公共 Broker + 启动演示数据
2. 或手动填入 Broker 地址，点击 **Connect**
3. 点击 **+** 添加图表，选择 MQTT Topic
4. 图表支持 **Auto Multi-Line**（显示所有数字字段）和 **Custom Expression** 模式
5. 点击图表卡片选中，通过底部字段栏切换线条显示
6. 双击标题可重命名，拖拽排序
7. 点击 **⛶** 进入 BI 看板模式

## OPC UA 用法（v1.1.0，鉴权 v1.2.0）

1. 侧边栏展开 **OPC UA** 面板，填 Endpoint（如 `opc.tcp://192.168.1.10:4840`），点 **连接**
2. 点 **浏览** 展开节点树（ObjectsFolder 起），勾选要订阅的数值节点，或直接填 NodeId（如 `ns=2;s=Temperature`）
3. 设采样间隔（默认 500 ms），点 **订阅**；数值以 `opcua:<NodeId>` 为虚拟主题进入图表引擎
4. 添加图表时把 **Source** 选成 OPC UA，再选节点；图表标题会标明来源
5. 断线后自动重连（最多 5 次，间隔递增），状态栏会显示错误原因

### OPC UA 鉴权（v1.2.0）

- **鉴权方式**：匿名 / 用户名密码 / X.509 证书。用户名密码保存在本地配置（localStorage），密码不会写进日志。
- **安全策略 / 安全模式**：None / Basic128Rsa15 / Basic256 / Basic256Sha256 / Aes128_Sha256_RsaOaep / Aes256_Sha256_RsaPss；None / Sign / SignAndEncrypt。选 Sign 或 SignAndEncrypt 时若未提供应用证书，node-opcua 会自动生成自签应用证书。
- **应用证书（可选）**：仅在 Sign / SignAndEncrypt 时出现，可用文件选择器指定已有的应用证书与私钥；留空则自动生成。
- **X.509 用户证书**：在服务器侧须先把用户证书放进受信列表（UserPKI `trusted/certs`），否则连接会被拒（`BadIdentityTokenRejected`）。自签一个带 clientAuth 用途的用户证书：

```bash
openssl req -x509 -newkey rsa:2048 -keyout user-key.pem -out user-cert.pem \
  -days 365 -nodes -subj "/CN=ops" \
  -addext "extendedKeyUsage=clientAuth" \
  -addext "subjectAltName=URI:urn:opcua:user:ops"
```

然后把 `user-cert.pem` 拷到服务器 UserPKI 的受信目录，在本工具里选证书与私钥文件即可。证书支持 `.pem` 与 `.der`，私钥用 PEM。

## MQTT 主题树（v1.2.0）

1. 连接 MQTT 后，展开侧边栏 **Topic Tree** 面板，点 **Subscribe #**（订阅 `#`），树会随消息到达自动生长：层级按 `/` 展开，分支可折叠，每主题显示消息计数与最新值
2. 在搜索框输入关键字过滤主题；点某个主题可进 JSON 预览，点 📈 直接打开新建图表（主题已预填），点 🕘 查看该主题最近 10 条 payload 历史
3. 点 **Clear** 清空主题树；断开 MQTT 后 `#` 订阅自动取消（重连后需再点一次）。主题上限 2000 个，超出后新主题不再加入

## Modbus TCP 用法（v1.1.0）

1. 侧边栏展开 **Modbus** 面板，填 IP / 端口（默认 502）/ Unit ID，点 **连接**
2. 添加寄存器映射：地址、类型（Holding / Input）、数据类型（uint16 / int16 / uint32 / int32 / float32 / float32-swapped）、倍率 scale、单位 unit、标签
3. 设轮询间隔（默认 1000 ms），点 **开始轮询**；数值以 `modbus:<标签>` 为虚拟主题进入图表引擎
4. 添加图表时把 **Source** 选成 Modbus，再选寄存器标签

### 常见坑（必读）

| 坑 | 说明 |
|---|---|
| **0 基 / 1 基地址** | 本工具用 Modbus 协议地址（0 基）：手册上的 `40001` 对应协议地址 `0`，`40002` 对应 `1`，以此类推；`30001` 同理对应输入寄存器地址 `0` |
| **大小端 / 字序** | 32 位值（uint32 / int32 / float32）默认大端（AB CD）；若读数明显不对（如 3.14 变成一个巨大数），改选 `float32-swapped`（CD AB）或检查设备字序设置 |
| **倍率 scale** | 很多仪表把温度存为整数再除以 10：寄存器值 `250` × scale `0.1` = `25.0`；单位填 `°C` 即可在图例中显示 |
| **轮询间隔** | 太短（<200 ms）会给 PLC 造成压力；建议 ≥500 ms；批量读时连续地址会合并为一次请求 |

## 离线说明

- Chart.js 4.4.4 已内置在 `renderer/lib/`，无需联网加载 CDN，断网也能画图
- OPC UA 客户端（node-opcua）经 esbuild 打包为 `vendor/node-opcua.cjs`（`npm install` 时由 `postinstall` 自动生成），无需额外安装

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+N` | 新建图表 |
| `Ctrl+W` | 删除选中图表 |
| `Space` | 暂停/继续选中图表 |
| `Esc` | 关闭模态框 / BI 看板 |

## Tech Stack

- **Electron 33** — 跨平台桌面框架
- **Chart.js 4.4** — 图表渲染（bezier 曲线、渐变填充、时间轴），已本地内置
- **MQTT.js 5** — MQTT 客户端
- **node-opcua 2.192** — OPC UA 客户端（esbuild 打包为 CJS，见 `scripts/bundle-opcua.mjs`）
- **jsmodbus 5** — Modbus TCP 客户端
- **electron-builder 25** — Windows 打包

## Project Structure

```
mqtt_charts/
├── main.js              # Electron 主进程 + MQTT 客户端 + 演示发布器 + OPC UA/Modbus IPC
├── preload.js           # IPC 桥接（含 opcuaAPI / modbusAPI）
├── opcua-client.js      # OPC UA 客户端封装（连接/浏览/订阅/重连）
├── modbus-client.js     # Modbus TCP 客户端封装（轮询/寄存器映射/数据类型）
├── scripts/
│   └── bundle-opcua.mjs # esbuild：node-opcua ESM → vendor/node-opcua.cjs
├── vendor/
│   └── node-opcua.cjs   # postinstall 自动生成（不进 git）
├── renderer/
│   ├── index.html       # UI 结构（含 OPC UA / Modbus 面板）
│   ├── styles.css       # 暗色主题样式
│   ├── app.js           # 全部应用逻辑
│   └── lib/             # 本地内置 Chart.js + date-fns 适配器
├── test-opcua.js        # OPC UA 本地演示服务器测试
├── test-opcua-auth.js   # OPC UA 鉴权测试（匿名/用户名/证书/加密通道/负向用例）
├── test-modbus.js       # Modbus 本地 mock 服务器测试
├── THIRD-PARTY-NOTICES.md # 借鉴来源与许可证（MQTT Explorer / MonsterMQ / FUXA 等）
└── package.json
```

## Changelog

### v1.2.0

- OPC UA 鉴权：匿名 / 用户名密码 / X.509 用户证书，安全策略与安全模式可选，应用证书可选（留空自动生成）；密码不写日志，配置保存在本地
- MQTT 主题树：实时层级树、展开/折叠、消息计数、搜索过滤、点主题进 JSON 预览 / 一键建图 / 最近 10 条 payload 历史；订阅 `#` 后自动生长
- 新增 `test-opcua-auth.js`（7 个用例：匿名回归、用户名密码、加密通道、证书、错密码、未受信证书、未知鉴权类型）与 `THIRD-PARTY-NOTICES.md`
- OPC UA 证书会话已在本地演示服务器验证通过；仍未验证真实 PLC、真实 OPC UA 服务器、真实 Windows 运行

### v1.1.0

- 新增 OPC UA 数据源：浏览节点、订阅数值、断线重连
- 新增 Modbus TCP 数据源：保持/输入寄存器轮询、scale 与单位、大小端选项
- Chart.js 改为本地内置，断网可用
- 修复 `build` 脚本（之前是无值的 `--config` 参数）

## License

MIT

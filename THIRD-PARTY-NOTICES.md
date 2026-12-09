# Third-Party Notices

This project is MIT-licensed. The v1.2.0 integrations below were built
from scratch in this repository; no third-party code was copied. The
references listed here shaped the interaction model / API usage, and
their licenses were verified before use.

## Interaction / architecture references (ideas only, no code copied)

| Project | Link | License | What was learned |
|---|---|---|---|
| MQTT Explorer | https://github.com/thomasnordquist/MQTT-Explorer | **CC-BY-4.0** (verified in repo LICENSE) | MQTT topic-tree interaction model: hierarchical tree, expand/collapse, per-topic message counts, search/filter, click a topic to inspect payloads. Our tree panel is a fresh implementation. |
| MonsterMQ Explorer | https://github.com/vogler75/monster-mq-explorer | **MIT** (verified in repo LICENSE) | Topic-tree UX for high message rates: virtual scrolling + Web Worker MQTT handling. We adopted the throttled re-render idea (400 ms) instead of per-message DOM updates. |
| FUXA | https://github.com/frangoteam/FUXA | **MIT** (verified in repo LICENSE) | OPC UA driver architecture: session/subscription handling and how drivers are registered. Only the structure was studied; no driver code was copied. FUXA Pro (paid tier) was not used. |

## API usage references

| Reference | Link | License / terms | What was used |
|---|---|---|---|
| node-opcua issue #668 | https://github.com/node-opcua/node-opcua/issues/668 | GitHub issue discussion (public) | Username/password session (`UserTokenType.UserName`) and X.509 user-certificate session (`UserTokenType.Certificate`) patterns, implemented with the already-bundled node-opcua 2.192 API. |

## Deliberately excluded (license-incompatible or paid)

- Serial Studio — GPL; its MQTT/Modbus/OPC UA features are Pro (paid). Not used.
- FreeOpcUa opcua-client — GPLv3. Not used.
- dscsystems/mqtt-console — GPLv3. Not used.
- FUXA Pro — paid tier. Not used.
- No paid industrial symbols or paid code of any kind were copied.

## Bundled dependencies (see package.json)

- mqtt 5 (MIT), node-opcua 2.192 (MIT), jsmodbus 5 (MIT), proper-lockfile 4 (MIT)
- Electron 33 (MIT), electron-builder 25 (MIT), esbuild 0.28 (MIT), Chart.js 4.4 (MIT, vendored in `renderer/lib/`)

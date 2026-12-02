# IoTCloud 前端

[English](README.en.md)

TC1 智能排插、M1 空气检测仪、A1 空气净化器、DAIKIN 大金空气检测仪和 ORVIBO S30M-V1B 单路插座的共享 WebUI 源码。设备本地网页、IoTCloud 管理平台、本地直连、中枢界面和交互演示复用同一套设备页面，支持中英文、手机与桌面浏览器。

**[打开 IoTCloud](https://phicomm-io.github.io/iotcloud/) · [本地直连](https://phicomm-io.github.io/local/) · [模拟演示](https://phicomm-io.github.io/#demos) · [使用指南](https://phicomm-io.github.io/#install)**

## 本分支增强：大金 G3 WebUI

本仓库基于 [phicomm-io/iotcloud-community-frontend](https://github.com/phicomm-io/iotcloud-community-frontend)。本分支主要针对大金 G3（BRY88BBA15G）增强设备本地界面，与 ESP32、SWM34S MCU 同步开发。以下按本次开发上游基线（`128b64a`）概括改动，上游后续版本可能包含类似功能。

| 方向 | 本分支主要改动 |
| --- | --- |
| Sense 首页预览 | 按 MCU 首页几何布局预览小时、分钟、叠放的小秒、天气和底部三列传感器；首页保持固定布局，仅允许调整三项本地传感器绑定。其他支持的场景仍按原布局编辑机制。 |
| 天气与资源 | 支持 Sense HD 资源管理、天气预览及资源传输状态；上传支持显式替换及有效会话的确认偏移续传，默认 512 字节，校验大小、CRC、会话与确认结果。 |
| 独立相册设置 | 提供相册优先级、亮度、外部电源/电池超时、单击/双击/手动退出等持久化设置，配合 HA 全屏相册工作。 |
| 页面重组 | 屏幕设置聚焦布局与外观；资源页集中启动控制、字体及 Sense HD；固件升级集中 ESP32/MCU；G3 运行日志归入诊断；通用设置支持菜单隐藏。修正文案、文件选择和重复数字显示。 |
| 配置与维护 | 完整配置备份/恢复入口及范围说明、屏幕重启入口、真实设备能力和状态驱动控件。 |
| 固件升级 | 官方源复用 `ota.check`、`ota.install` 等已有接口；ESP32/MCU 本地升级，明确勾选才允许未签名 RAW；自建 G3 Dev 源提供摘要校验及直接安装入口。在线安装的端到端可靠性及具体失败反馈仍需验证。 |

**实机验收配套（2026-12-02）：** WebUI [f6a1762](https://github.com/doa2011/iotcloud-community-frontend/commit/f6a1762058d17730d9f4023b1e33d8223f9616f5)，ESP32 [99391ab](https://github.com/doa2011/iotcloud-community-firmware/commit/99391ab70829b100f9ccd5dbf508b92608bd6a2f)，MCU [fe513a5](https://github.com/doa2011/iotcloud-bry88bba15g-screenmcu/commit/fe513a5c765b515e05b8dfb576c9b4651281f22e)。[验收前端完整 CI](https://github.com/doa2011/iotcloud-community-frontend/actions/runs/46693528990) · [主线归档 CI](https://github.com/doa2011/iotcloud-community-frontend/actions/runs/46801810642)。

前端由 ESP32 的 `frontend.lock.json` 固定完整提交与归档 SHA-256，不能只更新网页而不重建固件。上述基线的 `frontend.tar.gz` 校验值为 `56fa7ce03278c688e7d4e08db608055876a45dcd5c318821dd9a88781c0d3c90`；发布状态以对应 CI/Release 为准。

配套：[ESP32 固件](https://github.com/doa2011/iotcloud-community-firmware) · [屏幕 MCU](https://github.com/doa2011/iotcloud-bry88bba15g-screenmcu) · [Home Assistant 集成](https://github.com/doa2011/daikin-g3-ha) · [G3 Dev 升级源](https://doa2011.github.io/g3-ota/g3/dev/manifest.json)。资源原始素材遵循各自许可，不公开再分发 HTC 专有资源包。

## 功能与源码

- **设备页面**：TC1 插口、功率与定时；M1 / DAIKIN 空气读数、显示与联动；A1 风机、滤芯、灯环与自动模式；S30M-V1B 单路开关、计量、童锁和上电策略。控件按固件能力显示。
- **平台与本地直连**：平台账号管理设备，也可连接自己的 MQTT Broker；局域网直连使用设备网页密码，无需平台账号。平台接入与设备配置见[使用指南](https://phicomm-io.github.io/guides/iotcloud-connect.html)。
- **DAIKIN 中枢**：独立构建在本地管理局域网设备、上游 MQTT、转发与 Apple 家庭桥接，使用设备网页密码登录。通过 mDNS 发现和配对 UDP 连接设备；MQTT 使用外部 Broker。安装与切换条件见[大金指南](https://phicomm-io.github.io/guides/daikin-guide.html)。
- **静态网页与演示**：IoTCloud 可单独托管、添加到桌面；演示使用模拟数据。

| 路径 | 内容 |
| --- | --- |
| `common/web/` | 设备共享样式、国际化、服务层和页面渲染 |
| `TC1/http_server/web/`、`M1/web/`、`A1/web/`、`DAIKIN/web/`、`S30/web/` | 五款设备页面 |
| `frontend/` | Vue 平台、本地直连与中枢界面 |
| `tools/build_release.py` | 设备页面、各模式及演示的统一打包 |

## 开发与构建

CI 使用 Node.js 22 和 Python 3.11。在仓库根目录执行：

```sh
python3 -m pip install -r requirements-build.txt
npm ci --prefix frontend
npm --prefix frontend run dev
```

开发服务器默认代理 `http://localhost:8080` 的 API 和 `ws://localhost:9001` 的 MQTT，可用 `API_TARGET`、`MQTT_TARGET` 覆盖。设备模拟器运行 `node scripts/device-simulator.mjs`。

```sh
npm test --prefix frontend
python3 tests/check_web.py
NODE_PATH=frontend/node_modules node tests/test_web.cjs
npm --prefix frontend run build
```

默认静态产物在 `frontend/dist/`。构建本地直连或中枢时，分别设置 `VITE_LOCAL_ONLY=1`、`VITE_HUB=1`；演示设置 `VITE_DEMO=1`。完整检查见 [CI 工作流](.github/workflows/release.yml)。

## 发布与消费

提交全部源码改动后，运行 `python3 tools/build_release.py`。通过 CI 的 `main` 提交发布不可变的 `frontend-<完整40位commit>` Release：

- `frontend.tar.gz`：`devices/<model>/` 的完整页面、离线引导页及确定性 gzip，`platform/`、`local/`、`hub/`、`demos/`、`source/` 和逐文件 SHA-256 `manifest.json`。
- `SHA256SUMS`：压缩包校验值。
- `frontend.lock.json`：仓库、完整提交、Release、文件名和压缩包 SHA-256。

[固件](https://github.com/phicomm-io/iotcloud-community-firmware)和[平台](https://github.com/phicomm-io/iotcloud-community-mqtt)提交指定 Release 的锁文件，通过各自的 `tools/frontend_release.py` / `scripts/frontend_release.py` 下载并校验；离线可传 `--archive /path/frontend.tar.gz`。禁止用 `latest`、分支或短提交替代锁定版本，也不替换同一 Release 下的已发布文件。

固件嵌入已校验的设备 gzip，不需要 Node；平台消费预构建 `platform/`，中枢消费 `hub/`，文档站消费同一 Release 的 `demos/`。修改源文件后重新发布、更新消费者锁文件并重建，不直接编辑生成页面。

## 静态部署

将 **`frontend/dist/` 内的全部文件**部署到 HTTPS 静态托管；使用发布包时部署完整 `platform/` 或 `local/` 目录。默认相对资源路径与 Hash 路由支持子路径，无需 SPA 重写。

登录页的“服务器设置”可填写后端 HTTPS 根地址和 MQTT WSS 地址，也可编辑部署产物的 `config.json`：

```json
{"apiOrigin":"https://api.example.com","mqttWS":"wss://mqtt.example.com/mqtt"}
```

后端地址不带 `/api`。浏览器保存的设置优先，留空使用同站点 API 和后端公布的 Broker。HTTPS 页面使用 WSS；配置文件不存账号、密码或令牌。

独立托管的前端来源须加入后端 `backend/config.yaml` 的 `allowed_origins`，例如 `https://your-account.github.io`，不含项目路径或末尾 `/`；`public_url` 保持为后端自己的 HTTPS 来源。部署、GitHub 登录与巴法云配置见[平台维护文档](https://github.com/phicomm-io/iotcloud-community-mqtt/blob/main/docs/OPERATIONS.md)、[GitHub 登录](https://github.com/phicomm-io/iotcloud-community-mqtt/blob/main/docs/GITHUB_LOGIN.md)与[巴法云转发](https://github.com/phicomm-io/iotcloud-community-mqtt/blob/main/docs/bemfa-cloud.md)。

本地直连需要支持对应 HTTP API 的固件和浏览器的本地网络访问许可。Web App 离线可打开应用界面，实时控制仍需连接设备或服务。

S30M-V1B 使用带设备身份、固件版本和二进制契约的发现包，云端 MQTT 仅接受 MessagePack，不回退 JSON。平台后端须同时支持 `s30-v1b` 与 schema 2 发现协议；仅发布静态页面不会升级后端。上传固件和其他未实现的能力不会出现在设备设置中，升级使用 URL 下载。

## 参与与许可

按[贡献指南](CONTRIBUTING.md)提交到 `dev`，共享接口见 [IoTCloud 开发文档](https://phicomm-io.github.io/iotcloud-community-protocols/)。接口变更同步规范与 `protocols.lock.json`，按 CI 运行相关检查。

引入源码与依赖保留原版权及许可；中枢 Paho 许可见 [frontend/licenses/paho-mqtt](frontend/licenses/paho-mqtt/NOTICE.md)，其他依赖见锁定版本包内声明。

# IoTCloud 前端 · G3 增强版

基于 [phicomm-io/iotcloud-community-frontend](https://github.com/phicomm-io/iotcloud-community-frontend)，主要针对大金 G3（BRY88BBA15G）进行功能扩展与界面优化。

## 相较于上游的主要改动

- **HTC Sense 首页**：新增翻页时钟与动态天气首页预览，支持自定义底部三个传感器。
- **天气与资源管理**：新增 Sense HD 资源管理及天气动画预览，支持资源上传与断点续传。
- **电子相册**：新增独立相册设置，支持显示优先级、亮度、供电模式、超时及退出方式设置。
- **界面优化**：重新组织屏幕设置、资源、固件升级及诊断页面，支持隐藏不常用菜单。
- **配置管理**：完善屏幕配置备份与恢复，新增屏幕重启入口。
- **固件升级**：统一 ESP32 与屏幕 MCU 的本地升级入口，支持签名及经确认的未签名 ESP32 固件，增加自定义 G3 升级源。
- **交互优化**：优化设备状态显示、操作提示及移动端使用体验。

在线 OTA 的可靠性仍在持续完善。

原有功能、开发文档及使用说明参见[上游项目](https://github.com/phicomm-io/iotcloud-community-frontend)。保留上游版权及第三方许可。


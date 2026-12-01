// Message identifiers are stable; update translations without renaming keys.
const messages = {
  "deviceOrder.label": ["Sort devices", "设备排序"],
  "deviceOrder.default": ["Default order", "默认顺序"],
  "deviceOrder.custom": ["Custom order", "自定义排序"],
  "deviceOrder.name": ["By name", "按名称排序"],
  "deviceOrder.type": ["By type", "按类型排序"],
  "deviceOrder.up": ["Move up", "上移"],
  "deviceOrder.down": ["Move down", "下移"],
  "deviceOrder.moveUp": ["Move {name} up", "上移 {name}"],
  "deviceOrder.moveDown": ["Move {name} down", "下移 {name}"],
  "p.6309a3bb5ba4": [
    "Save failed",
    "保存失败"
  ],
  "p.fdbefb8e29e6": [
    "No device selected",
    "未选择设备"
  ],
  "p.4d62b8d69d9d": [
    "Select a device first",
    "请先选择设备"
  ],
  "p.f807ec3022b9": [
    "The account or connection changed. Read the status again.",
    "账号或连接已变化，请重新读取状态"
  ],
  "p.2779217ebc7d": [
    "Connect to MQTT first",
    "请先连接 MQTT"
  ],
  "p.f9ce625a07fc": [
    "No receipt yet. Wait for a status update.",
    "暂未收到操作回执，请等待状态更新"
  ],
  "p.ac77953a1e06": [
    "Send failed",
    "发送失败"
  ],
  "p.d830845257a1": [
    "MQTT disconnected",
    "MQTT 已断开"
  ],
  "p.d5aa311ed18a": [
    "Subscription rejected. Check the account and device ownership.",
    "订阅被拒绝，请检查账号与设备归属"
  ],
  "p.22211d965247": [
    "HTTPS pages require a wss:// address",
    "HTTPS 页面需要 wss:// 地址"
  ],
  "p.5da207244bf4": [
    "Enter a ws:// or wss:// address",
    "请输入 ws:// 或 wss:// 地址"
  ],
  "p.cc9962611a5b": [
    "MQTT connection failed. Check the address, credentials and permissions.",
    "MQTT 连接失败，请检查地址、凭据和权限"
  ],
  "p.cf487f63716d": [
    "No device status received yet",
    "尚未收到设备状态"
  ],
  "p.b8e4960b36a2": [
    "Outlet {v0}",
    "插座 {v0}"
  ],
  "p.24fb06fbc210": [
    "No energy data received yet",
    "尚未收到电量数据"
  ],
  "p.4638fe11ee01": [
    "Invalid outlet number",
    "插座编号无效"
  ],
  "p.4fb191a59f15": [
    "This Legacy device does not support this operation",
    "此 Legacy 设备不支持该操作"
  ],
  "p.bf5557c8f16a": [
    "Device already exists",
    "设备已存在"
  ],
  "p.4c8411974d35": [
    "Remove {v0}?",
    "移除 {v0}？"
  ],
  "p.14c896de34db": [
    "MQTT password changed. Update the password on your devices.",
    "MQTT 密码已修改，请更新设备连接密码"
  ],
  "p.034b28c46590": [
    "GitHub linked. You can use it to sign in to this account.",
    "GitHub 已绑定，可用它登录当前账号"
  ],
  "p.dfcf6ba14455": [
    "Signed in with GitHub. Enter your MQTT password in Settings to connect devices.",
    "已使用 GitHub 登录；如需连接设备，请在设置中填写 MQTT 密码"
  ],
  "p.4ba8ad7e3075": [
    "Local device management · No backend required",
    "本地设备管理 · 无需后端"
  ],
  "p.c3fdeb90d7eb": [
    "MQTT management platform",
    "MQTT 管理平台"
  ],
  "p.91a6918c1b13": [
    "MQTT connected",
    "MQTT 已连接"
  ],
  "p.c3ba111be9cb": [
    "MQTT disconnected",
    "MQTT 未连接"
  ],
  "p.1ffea8d7039e": [
    "Platform administration",
    "平台管理"
  ],
  "p.498e1d59b4d7": [
    "Sign out",
    "退出"
  ],
  "p.1e2df9c3075a": [
    "Sign in",
    "登录"
  ],
  "p.9bae68040509": [
    "Main navigation",
    "主导航"
  ],
  "p.203c08e0d44a": [
    "Home",
    "首页"
  ],
  "p.df3d58c7d84b": [
    "Settings",
    "设置"
  ],
  "p.390bf998195f": [
    "Device broker address:",
    "设备接入地址："
  ],
  "p.af0f3d5d3468": [
    "In the device's local MQTT settings, enter the address above as Host and use the broker's device TCP port. Do not enter this website's domain or WebSocket URL.",
    "配置 IoT 设备时，请在设备本地网页的 MQTT 设置中将 Host 填为上述地址，端口按 Broker 的设备接入配置填写。不要填写当前网页域名或 WebSocket 地址。"
  ],
  "p.348f1cf1243e": [
    "Got it",
    "我知道了"
  ],
  "p.e1506406a5bd": [
    "Devices",
    "设备"
  ],
  "p.3aea0927d015": [
    "Add device",
    "添加设备"
  ],
  "p.0237e5999393": [
    "Rename {v0}",
    "修改 {v0} 的名称"
  ],
  "p.e28be7098db1": [
    "Refresh list",
    "刷新列表"
  ],
  "p.c31cc68bb6bb": [
    "No devices yet. Devices appear automatically when online, or you can add them in Settings.",
    "暂无设备。设备上线后将自动显示，也可在设置中添加。"
  ],
  "p.e7819c97f607": [
    "Switch device. Current: {v0}",
    "切换设备，当前：{v0}"
  ],
  "p.5e8b7d10afc5": [
    "Device disconnected",
    "设备未连接"
  ],
  "p.a2d6d3fd2463": [
    "LAN connected",
    "内网已连接"
  ],
  "p.be1b4f3c6c1c": [
    "Offline",
    "离线"
  ],
  "p.b9086662b1df": [
    "Online",
    "在线"
  ],
  "p.21a94004577c": [
    "Waiting for device status",
    "等待设备状态"
  ],
  "p.28465d512f3a": [
    "Switch device",
    "切换设备"
  ],
  "p.f51eeae36b84": [
    "Refresh current device status",
    "刷新当前设备状态"
  ],
  "p.802a407c7743": [
    "Refresh status",
    "刷新状态"
  ],
  "p.7549828062bc": [
    "Start with a device",
    "从一台设备开始"
  ],
  "p.48e36ea6f1e3": [
    "Open Local connection above to manage a device locally.",
    "点击上方“本地连接”，开始本地管理。"
  ],
  "p.17784e8330b1": [
    "Connect to a broker and add devices in Settings.",
    "在设置中连接 Broker 并添加设备。"
  ],
  "p.8ea335ab405f": [
    "MQTT platform repository",
    "MQTT 平台仓库"
  ],
  "p.3f2111a48779": [
    "Project website",
    "项目网站"
  ],
  "p.90343cedc288": [
    "Administrator permission required",
    "没有管理权限"
  ],
  "p.ba1f34a4de75": [
    "Request failed ({v0})",
    "请求失败 ({v0})"
  ],
  "p.352264074c46": [
    "Signed in",
    "成功登录"
  ],
  "p.b3ffbff70344": [
    "MQTT connection",
    "MQTT 连接"
  ],
  "p.8686a751eccd": [
    "View devices",
    "查看设备"
  ],
  "p.f48d334495f6": [
    "Desktop",
    "桌面"
  ],
  "p.2e48db143a3c": [
    "Tablet",
    "平板"
  ],
  "p.2e07333c8c74": [
    "Phone",
    "手机"
  ],
  "p.3676350d0e25": [
    "Device home",
    "设备首页"
  ],
  "p.c4fb62202bad": [
    "Register",
    "注册"
  ],
  "p.9d4203bc7896": [
    "Own broker",
    "自建 Broker"
  ],
  "p.87354adb1c31": [
    "Administration",
    "管理后台"
  ],
  "p.c49378a04488": [
    "Platform settings",
    "平台设置"
  ],
  "p.25b0f62671f7": [
    "Own broker settings",
    "自建 Broker 设置"
  ],
  "p.de347a31b792": [
    "Device model visits",
    "设备型号访问"
  ],
  "p.c26f46f29531": [
    "Number of device views",
    "查看设备的次数"
  ],
  "p.7410fee5c5fc": [
    "Registered devices",
    "已登记设备"
  ],
  "p.fd4916def959": [
    "Current active registrations, independent of the date range",
    "当前有效登记数量，不受日期范围影响"
  ],
  "p.25674bd5909c": [
    "Page views",
    "访问页面"
  ],
  "p.bcf9b9047232": [
    "Number of page views",
    "页面浏览次数"
  ],
  "p.c8f605887106": [
    "Referrers",
    "访问来源"
  ],
  "p.6f49b1f636dd": [
    "Referring domains only",
    "仅来源域名"
  ],
  "p.e19c3b9e266c": [
    "Browsers",
    "浏览器"
  ],
  "p.360480034cc3": [
    "Operating systems",
    "操作系统"
  ],
  "p.dc6c27920234": [
    "Screen types",
    "屏幕类型"
  ],
  "p.4e4944059d24": [
    "Usage events",
    "使用事件"
  ],
  "p.a3e07f07e76c": [
    "Control command contents are excluded",
    "不包含控制指令内容"
  ],
  "p.3943942fd1d2": [
    "Analytics",
    "访问统计"
  ],
  "p.3ff592a3e232": [
    "Platform overview",
    "平台概况"
  ],
  "p.09890ce5ab30": [
    "Platform visits and device usage",
    "了解平台访问和设备使用情况"
  ],
  "p.878000ecadf6": [
    "Date range",
    "统计范围"
  ],
  "p.d5f5a7a01073": [
    "Today",
    "今天"
  ],
  "p.2261b06712a3": [
    "Last 7 days",
    "近 7 天"
  ],
  "p.f729bb3d3f7e": [
    "Last 30 days",
    "近 30 天"
  ],
  "p.0909522d9092": [
    "Last 90 days",
    "近 90 天"
  ],
  "p.a0bacec44f47": [
    "Updating…",
    "更新中…"
  ],
  "p.bc87a4121a08": [
    "Refresh analytics",
    "刷新统计"
  ],
  "p.cdf0bd9bccd4": [
    "Views",
    "浏览量"
  ],
  "p.cb67b74b1249": [
    "Visitors",
    "访客数"
  ],
  "p.0339c61fb3dc": [
    "Visits",
    "访问次数"
  ],
  "p.2bcb6bda271a": [
    "Active in last 5 minutes",
    "近 5 分钟活跃"
  ],
  "p.4e64c7a5591a": [
    "Visit trend",
    "访问趋势"
  ],
  "p.2f77ed5a9390": [
    "Page views · UTC",
    "浏览量 · UTC"
  ],
  "p.5094e5c9cad4": [
    "Daily page views:",
    "每日浏览量："
  ],
  "p.c3e146894c67": [
    "View daily data",
    "查看每日数据"
  ],
  "p.88c60a44e2fc": [
    "Date (UTC)",
    "日期（UTC）"
  ],
  "p.d82eadffb8c6": [
    "No data for this range",
    "此范围暂无数据"
  ],
  "p.c1de5f5e31a8": [
    "Visitors are counted using an anonymous browser identifier. A new visit starts after 30 minutes of inactivity; clearing browser data creates a new visitor. Events are retained for 90 days and grouped by UTC date. Only administrators can view these statistics. Accounts, device MACs, IPs, passwords and commands are not stored. Collection started when this feature was enabled.",
    "访客按浏览器匿名标识去重，连续 30 分钟无活动后计为新访问；清除浏览器数据会计为新访客。事件保留 90 天，按 UTC 自然日统计。仅管理员可查看，不保存账号、设备 MAC、IP、密码或操作指令。统计从本功能启用后开始。"
  ],
  "p.76d0853695be": [
    "Loading analytics…",
    "正在加载统计…"
  ],
  "p.1b0dc321c3c8": [
    "Platform announcement saved",
    "平台公告已保存"
  ],
  "p.d29a8a2a1b33": [
    "Platform announcement",
    "平台公告"
  ],
  "p.1132e7886a51": [
    "Show before or after sign-in. Users can dismiss this announcement, postpone it for 24 hours or hide it permanently. Settings apply to this node; open pages update within a minute.",
    "选择在登录前或登录后展示。用户可忽略本次公告、延后 24 小时提醒，或不再显示此条公告。当前节点独立配置，已打开的页面会在一分钟内更新。"
  ],
  "p.c3d3f3e3daf6": [
    "Loading announcement…",
    "正在加载公告…"
  ],
  "p.39c4c70ab1c3": [
    "Reload announcement",
    "重新加载公告"
  ],
  "p.5719bc2720eb": [
    "Show platform announcement",
    "显示平台公告"
  ],
  "p.974a0e5bd97c": [
    "Audience",
    "展示时机"
  ],
  "p.8ac85e1ce1e6": [
    "Before sign-in",
    "登录前公告"
  ],
  "p.a1292d0cb26d": [
    "After sign-in",
    "登录后公告"
  ],
  "p.99dc3230f341": [
    "Announcement text",
    "公告正文"
  ],
  "p.c4ebfd5fe606": [
    "Enter an announcement or community information",
    "填写公告或交流群信息"
  ],
  "p.be237f8b811d": [
    "Link URL (optional)",
    "链接地址（可选）"
  ],
  "p.2b79301b1f55": [
    "Button text",
    "按钮文字"
  ],
  "p.6c5ce47372b0": [
    "For example: Join the QQ group",
    "例如：加入 QQ 群"
  ],
  "p.13d61fea9f17": [
    "Preview",
    "预览"
  ],
  "p.8709feac2cd9": [
    "Announcement disabled or empty.",
    "公告已关闭或尚未填写正文。"
  ],
  "p.ff509c9ba052": [
    "Saving…",
    "保存中…"
  ],
  "p.62df6a530355": [
    "Save announcement",
    "保存公告"
  ],
  "p.f86c7c62d672": [
    "Delivery result unknown",
    "发送结果未知"
  ],
  "p.3b37f021cdd5": [
    "Sending / awaiting confirmation",
    "发送中／结果待确认"
  ],
  "p.f265c8172a9a": [
    "Sent, not registered",
    "已发送，待注册"
  ],
  "p.1f4273cab151": [
    "Registered",
    "已注册"
  ],
  "p.2fe0e3339ac4": [
    "Expired",
    "已过期"
  ],
  "p.a33b54d252cb": [
    "Replaced by a new code",
    "重发后失效"
  ],
  "p.0a633af7fba1": [
    "Verified, registration incomplete",
    "验证通过，注册未完成"
  ],
  "p.c6bd7752642b": [
    "Verified, registration failed",
    "验证通过，注册失败"
  ],
  "p.e304b9a44157": [
    "Email addresses sent to",
    "已发送邮箱"
  ],
  "p.1aa7e450bd2c": [
    "Registered email addresses",
    "已注册邮箱"
  ],
  "p.05529fafb9d4": [
    "Sent but not registered",
    "已发送但未注册"
  ],
  "p.19d879534849": [
    "Expired without registration",
    "已过期未注册"
  ],
  "p.a31493d82034": [
    "Failed sends",
    "发送失败次数"
  ],
  "p.97134c70031b": [
    "Registration verification records",
    "注册验证码记录"
  ],
  "p.d5caebd2ccc0": [
    "Email verification enabled",
    "邮箱验证已开启"
  ],
  "p.62ea9dd51e1a": [
    "Email verification disabled. Historical records remain available.",
    "邮箱验证未开启，仍可查看历史记录"
  ],
  "p.0283206648a9": [
    "· Refreshes every 30 seconds",
    "· 每 30 秒刷新"
  ],
  "p.7f3c8312816f": [
    "Refreshing…",
    "刷新中…"
  ],
  "p.621e17c543bc": [
    "Refresh records",
    "刷新记录"
  ],
  "p.7f17e34788a0": [
    "“Sent” means the mail server accepted the message, not that it arrived in the inbox. Check unregistered counts when investigating delivery or spam issues. Records are retained for 90 days from when this feature was enabled.",
    "“已发送”表示邮件服务器已接受，不代表已送达收件箱。可结合未注册数量排查邮件或垃圾箱问题。记录保留 90 天，从功能启用后开始。"
  ],
  "p.3063640a272c": [
    "Record range",
    "记录范围"
  ],
  "p.79e81865effa": [
    "Last day",
    "近 1 天"
  ],
  "p.6320b4a8722a": [
    "Status",
    "状态"
  ],
  "p.0a379c1e7398": [
    "All statuses",
    "全部状态"
  ],
  "p.aa69adaa0edf": [
    "Search email",
    "搜索邮箱"
  ],
  "p.34e19e49a5f2": [
    "Enter a full or partial email address",
    "输入全部或部分邮箱"
  ],
  "p.bcd6771e08ec": [
    "Search",
    "查询"
  ],
  "p.af243cce3556": [
    "Overview counts use the selected date range, independently of email and status filters. Email addresses are deduplicated; resending does not increase the count. Unregistered means the address has no successful registration record.",
    "概况按所选时间范围统计，不受邮箱和状态筛选影响；邮箱去重，重发不会重复计入。未注册指尚无成功注册记录的邮箱。"
  ],
  "p.e9b5d944cc4b": [
    "Requested at",
    "申请时间"
  ],
  "p.4b474d377140": [
    "Sent at",
    "发送时间"
  ],
  "p.4874fa5d4b3a": [
    "Expires at",
    "有效期至"
  ],
  "p.679e917b16ef": [
    "Registered account",
    "注册账号"
  ],
  "p.4adc34616f3c": [
    "Registered at",
    "注册时间"
  ],
  "p.e1e891038eb3": [
    "Hide code",
    "隐藏验证码"
  ],
  "p.d880027c29d7": [
    "Show code",
    "查看验证码"
  ],
  "p.9d8b55031a5a": [
    "Valid verification code",
    "有效验证码"
  ],
  "p.6015908ec331": [
    "Administrators may provide this code to the applicant. It must still be used before expiry.",
    "仅管理员可见，可手动提供给申请人；仍须在有效期内使用。"
  ],
  "p.c20842d98460": [
    "No verification records match these filters.",
    "当前条件下暂无验证码记录。"
  ],
  "p.fd13f9c90d50": [
    "Verification record pagination",
    "验证码记录分页"
  ],
  "p.76e547a8fa54": [
    "Total",
    "共"
  ],
  "p.064f059f1a4f": [
    "records · Page",
    "条 · 第"
  ],
  "p.d24d3c99460c": [
    "page",
    "页"
  ],
  "p.c9b9ae7a6144": [
    "Previous",
    "上一页"
  ],
  "p.8a8542f69648": [
    "Next",
    "下一页"
  ],
  "p.d245a6096374": [
    "Loading verification records…",
    "正在加载验证码记录…"
  ],
  "p.9f910e660235": [
    "IoT device management",
    "IoT 设备管理"
  ],
  "p.458b7e1ac52e": [
    "Announcement reminder settings",
    "公告提醒设置"
  ],
  "p.b22084fa19fc": [
    "Remind me in 24 hours",
    "24 小时后再提醒"
  ],
  "p.879d8543c3f3": [
    "Remind later",
    "稍后提醒"
  ],
  "p.08b11114c448": [
    "Ignore this announcement in this tab",
    "在当前标签页中忽略此公告"
  ],
  "p.6e90ac940752": [
    "Ignore",
    "忽略"
  ],
  "p.2bf7a4cdd049": [
    "Never show this announcement again",
    "不再显示此条公告"
  ],
  "p.a2d3a4eeefd7": [
    "Do not show again",
    "不再显示"
  ],
  "p.a0b3216a77cb": [
    "Outlet {v0} · Switch (001)",
    "插孔 {v0} · 插座（001）"
  ],
  "p.8ee97098c6f6": [
    "Fan (003)",
    "风扇（003）"
  ],
  "p.f3b08532004f": [
    "Light ring (002)",
    "灯环（002）"
  ],
  "p.f95ea7f4c063": [
    "Disabled",
    "未启用"
  ],
  "p.1e44d1cf25a8": [
    "Configuration unavailable. Check the device mappings and save again.",
    "配置不可用，请检查设备映射并重新保存"
  ],
  "p.282cbc2cda20": [
    "Connecting to Bemfa",
    "正在连接巴法云"
  ],
  "p.8a60f395f483": [
    "Subscription failed. Check the Bemfa topics and save again.",
    "主题订阅失败，请检查巴法云主题后重新保存"
  ],
  "p.702b9b17e6cd": [
    "Bemfa connected",
    "巴法云已连接"
  ],
  "p.ec5ff725b789": [
    "Bemfa disconnected. Retrying.",
    "巴法云连接中断，正在重试"
  ],
  "p.d6aee18bff9d": [
    "Device not ready. Check the platform connection.",
    "设备尚未就绪，请检查平台连接"
  ],
  "p.24a88b22e1b1": [
    "Device rejected the command. Check its status.",
    "设备未接受指令，请检查设备状态"
  ],
  "p.a9ac1026881c": [
    "Device response timed out. Check its connection.",
    "设备响应超时，请检查设备连接"
  ],
  "p.b0ca770379de": [
    "Busy. Try again later.",
    "请求繁忙，请稍后重试"
  ],
  "p.005a25a303c2": [
    "Configuration pending",
    "配置待生效"
  ],
  "p.5fd2b31223cf": [
    "Outlet {v0}",
    "插孔 {v0}"
  ],
  "p.3e41bc3fa911": [
    "Fan",
    "风扇"
  ],
  "p.0d91f5aabd3c": [
    "Light ring",
    "灯环"
  ],
  "p.534789b9143b": [
    "Select a device",
    "请选择设备"
  ],
  "p.32b5c7b1aac4": [
    "Use letters, numbers or underscores for the topic, ending with {v0}",
    "主题需使用字母、数字或下划线，并以 {v0} 结尾"
  ],
  "p.cba6e923c026": [
    "Topic and device channel mappings must be unique",
    "主题及设备通道不能重复映射"
  ],
  "p.11f74b9c9966": [
    "At most 64 topic mappings are allowed",
    "最多添加 64 个主题映射"
  ],
  "p.5ab151cd4df8": [
    "Mapping added. Save to apply it.",
    "映射已添加，请保存使其生效"
  ],
  "p.d6082ea33870": [
    "Bemfa configuration saved",
    "巴法云配置已保存"
  ],
  "p.df1e3148b269": [
    "Clear the Bemfa key and all topic mappings, and stop cloud forwarding?",
    "清除巴法云密钥和所有主题映射，并停止云端转发？"
  ],
  "p.4208ff06f442": [
    "Bemfa configuration cleared",
    "巴法云配置已清除"
  ],
  "p.1565532c2b7e": [
    "Bemfa",
    "巴法云"
  ],
  "p.ba2711093460": [
    "Control devices with XiaoAI. Devices retain their MQTT connection; cloud forwarding continues after this page closes.",
    "通过小爱同学控制平台中的设备。设备保持原来的 MQTT 连接，关闭网页后云端转发仍会运行。"
  ],
  "p.86b6d0d63062": [
    "Reading…",
    "正在读取…"
  ],
  "p.5d3bf702b137": [
    "Read configuration again",
    "重新读取配置"
  ],
  "p.12f4c4927405": [
    "Bemfa connection settings",
    "巴法云连接设置"
  ],
  "p.f33beccc32ee": [
    "Enable Bemfa forwarding",
    "启用巴法云转发"
  ],
  "p.700b0ed14eb8": [
    "Bemfa private key",
    "巴法云私钥"
  ],
  "p.a49b8d3b397e": [
    "Already set; leave blank to keep the current key",
    "已设置；留空保留原密钥"
  ],
  "p.b7b2dba75319": [
    "Enter the private key (API Key) from the Bemfa console",
    "填写巴法云控制台的私钥（API Key）"
  ],
  "p.8b92631a20b9": [
    "Key set. Leave blank when saving to keep it.",
    "密钥已设置，保存时留空可保留。"
  ],
  "p.e74de673d8fa": [
    "Use the private key for your own Bemfa account.",
    "使用你自己的巴法云账号私钥。"
  ],
  "p.d11251c23c46": [
    "The key is stored on this platform node and hidden on read. Do not enter a login password.",
    "密钥保存在当前平台节点，读取时不显示。请勿填写登录密码。"
  ],
  "p.4c598c68c9fe": [
    "Enable a key on only one platform node. Stop other MQTT connections using this key as the client ID.",
    "同一私钥请只在一个平台节点启用，并停止其他使用此私钥作为客户端 ID 的 MQTT 连接。"
  ],
  "p.8032259682f9": [
    "Topic mappings",
    "主题映射"
  ],
  "p.e66d7a3821e3": [
    "Create matching topics in Bemfa: switches end with 001, fans with 003 and lights with 002. The A1 fan levels map to 20%, 50%, 75% and 100%; off is 0%.",
    "先在巴法云创建同名主题：插座以 001 结尾，风扇以 003 结尾，灯以 002 结尾。A1 风扇的四档对应 20%、50%、75%、100%，关闭为 0%。"
  ],
  "p.5c3f3559eb60": [
    "Remove mapping {v0}",
    "移除映射 {v0}"
  ],
  "p.0e34c21ee919": [
    "Save to apply changes",
    "请保存使修改生效"
  ],
  "p.6135d4159e89": [
    "Remove",
    "移除"
  ],
  "p.18f1017d9b6e": [
    "No mappings yet.",
    "尚未添加映射。"
  ],
  "p.869b1771e072": [
    "Target device",
    "映射设备"
  ],
  "p.8033585819c2": [
    "Select a TC1 or A1",
    "选择 TC1 或 A1"
  ],
  "p.80d13f0f3343": [
    "Device channel",
    "设备通道"
  ],
  "p.49c65b3b2e5e": [
    "Bemfa topic",
    "巴法云主题"
  ],
  "p.8494aef45dc9": [
    "For example: livingroom001",
    "例如 livingroom001"
  ],
  "p.99049e59a6e8": [
    "Add mapping",
    "添加映射"
  ],
  "p.40cc2400ae19": [
    "No eligible devices. Connect a TMCP TC1 or A1 to this platform account first. M1 and Legacy TC1 are not currently supported.",
    "当前没有可映射的设备。请先将 TMCP TC1 或 A1 连接到本平台账号；M1 和 Legacy TC1 暂不支持。"
  ],
  "p.ed89698c99f9": [
    "Save Bemfa configuration",
    "保存巴法云配置"
  ],
  "p.e2e2a866c456": [
    "Clear configuration",
    "清除配置"
  ],
  "p.2989693c15e9": [
    "Only new commands for online devices are forwarded. Commands issued while offline are not replayed after reconnection. Light ring controls retain the device's current effect and display rules.",
    "仅转发在线设备的新指令，离线期间的操作不会在恢复连接后补发。灯环的开关沿用设备当前的灯效与显示规则。"
  ],
  "p.b9b039a0e927": [
    "View XiaoAI pairing instructions",
    "查看小爱同学绑定说明"
  ],
  "p.396014745419": [
    "Air quality monitoring",
    "空气质量检测"
  ],
  "p.4ccda3dd41d9": [
    "Air purification and lighting",
    "空气净化与灯光"
  ],
  "p.93e474c68ed5": [
    "Status unknown",
    "状态未知"
  ],
  "p.55ff1e6806c1": [
    "Sensor data is invalid or stale",
    "传感器数据无效或已过期"
  ],
  "p.3732e264dfa9": [
    "Temperature",
    "温度"
  ],
  "p.82213712d6ae": [
    "Humidity",
    "湿度"
  ],
  "p.e3094ccafe04": [
    "Formaldehyde",
    "甲醛"
  ],
  "p.c810bdb7595a": [
    "Screen brightness (requested by device)",
    "屏幕亮度（设备请求值）"
  ],
  "p.a8616178eeee": [
    "Set brightness",
    "设置亮度"
  ],
  "p.d46048d26dfc": [
    "Fan:",
    "风扇："
  ],
  "p.4d8c1c5b4283": [
    "Unknown",
    "未知"
  ],
  "p.065fabb46741": [
    "· Speed:",
    "· 转速："
  ],
  "p.5fde98750404": [
    "Toggle fan",
    "切换风扇"
  ],
  "p.81a4001eda3b": [
    "Fan speed",
    "风扇转速"
  ],
  "p.4e7710cf0e43": [
    "Set speed",
    "设置转速"
  ],
  "p.72f339c4de35": [
    "RGB lighting",
    "RGB 灯光"
  ],
  "p.e49a3d49cbab": [
    "Light:",
    "灯光："
  ],
  "p.070a8016fcc3": [
    "Color",
    "颜色"
  ],
  "p.8e2f643ad160": [
    "Brightness",
    "亮度"
  ],
  "p.3cd9f8a67fcb": [
    "Turn lights on",
    "开启灯光"
  ],
  "p.02054ba5e3f9": [
    "Turn lights off",
    "关闭灯光"
  ],
  "p.0f68010bc429": [
    "Child lock",
    "童锁"
  ],
  "p.bbddcc027e0c": [
    "Always-on indicator",
    "指示灯常亮"
  ],
  "p.ca1ed60f09c5": [
    "Toggle {v0}",
    "切换{v0}"
  ],
  "p.a43615418478": [
    "Device connection",
    "设备连接"
  ],
  "p.485a26050ce5": [
    "Connection method",
    "连接方式"
  ],
  "p.cc85cb584b23": [
    "Automatic, prefer LAN",
    "自动，优先内网"
  ],
  "p.148579fd130e": [
    "Always use MQTT",
    "始终使用 MQTT"
  ],
  "p.731c637dd40e": [
    "Device address",
    "设备地址"
  ],
  "p.818e60f35bd5": [
    "Enter any reachable device IP or hostname. Use HTTPS on public or untrusted networks. Leave blank to try the device's last reported address; this preference is stored only in this browser.",
    "可填写当前浏览器能够访问的任意设备 IP 或主机名。在公网或不可信网络中请使用 HTTPS。留空时尝试设备最近上报的地址；偏好仅保存在当前浏览器。"
  ],
  "p.1c03f7a96fb2": [
    "Web management password",
    "网页管理密码"
  ],
  "p.fd0c3856def0": [
    "The entered password is retained for this session",
    "已填写的密码在本次会话内保留"
  ],
  "p.5bd4c31ec3cf": [
    "Independent of the MQTT password and sent only to the device. Enter an empty password to retry without authentication.",
    "与 MQTT 密码独立，仅发送给设备；填写空密码可重新尝试无密码连接。"
  ],
  "p.8978135fdb79": [
    "Probing LAN…",
    "正在探测内网…"
  ],
  "p.fed0dc5b0c2f": [
    "No LAN address configured",
    "未设置内网地址"
  ],
  "p.524304bb0d64": [
    "Save and probe",
    "保存并探测"
  ],
  "p.d736c7e45952": [
    "Once",
    "一次"
  ],
  "p.eea1694c235b": [
    "Every day",
    "每天"
  ],
  "p.51a75f4634df": [
    "Mon",
    "一"
  ],
  "p.084b42f6e95e": [
    "Tue",
    "二"
  ],
  "p.a4c3313deb18": [
    "Wed",
    "三"
  ],
  "p.754a9d5828d5": [
    "Thu",
    "四"
  ],
  "p.c9b87f516a38": [
    "Fri",
    "五"
  ],
  "p.de07b5383874": [
    "Sat",
    "六"
  ],
  "p.85217f7aff77": [
    "Sun",
    "日"
  ],
  "p.5c553ec3f6db": [
    "Week",
    "周"
  ],
  "p.8065066f47cc": [
    "Reboot the device?",
    "确定要重启设备吗？"
  ],
  "p.882d368a4b21": [
    "Soft reboot the device?",
    "确定要软重启设备吗？"
  ],
  "p.06e5bd727440": [
    "Outlet {v0}",
    "插口 {v0}"
  ],
  "p.3993e09bcbbe": [
    "Power",
    "功率"
  ],
  "p.9446ab9be656": [
    "kWh/month",
    "度/月"
  ],
  "p.5986e9d976e0": [
    "Uptime",
    "运行时间"
  ],
  "p.86f74f625256": [
    "Total energy",
    "总耗电量"
  ],
  "p.7fb9608d13ad": [
    "Energy today",
    "今日耗电"
  ],
  "p.2c6926fcc328": [
    "Energy yesterday",
    "昨日耗电"
  ],
  "p.5c39c59738ac": [
    "Outlet layout",
    "插口布局"
  ],
  "p.075737afad97": [
    "Automatic layout",
    "自动布局"
  ],
  "p.c90c4d7470a5": [
    "1 row (6 columns)",
    "1行 (6列)"
  ],
  "p.9701668e10bc": [
    "2 rows (3 columns)",
    "2行 (3列)"
  ],
  "p.9d89a5170d4b": [
    "3 rows (2 columns)",
    "3行 (2列)"
  ],
  "p.f211affe535c": [
    "Master switch",
    "总开关"
  ],
  "p.f836b418cd28": [
    "⚡ Master switch",
    "⚡ 总开关"
  ],
  "p.eac4629f0200": [
    "👶 Child lock",
    "👶 童锁"
  ],
  "p.39e74a45bc34": [
    "LED indicator",
    "LED指示灯"
  ],
  "p.ad340b2bea4d": [
    "Soft reboot device",
    "软重启设备"
  ],
  "p.5ddd1cfa72b6": [
    "🔃 Soft reboot",
    "🔃 软重启"
  ],
  "p.aa6c5b1ec576": [
    "Reboot device",
    "硬重启设备"
  ],
  "p.230c7a3f2486": [
    "🔄 Reboot",
    "🔄 重启"
  ],
  "p.21d53244825f": [
    "Child lock (button disabled)",
    "童锁 (按键失效)"
  ],
  "p.09148812bd7d": [
    "Night mode (LED off)",
    "夜间模式 (关闭LED)"
  ],
  "p.1c00917b4e2d": [
    "🌙 Night",
    "🌙 夜间"
  ],
  "p.ade80771a6d8": [
    "Local notes",
    "本地备注"
  ],
  "p.c6613ed29291": [
    "Outlet",
    "插口"
  ],
  "p.944fa22ceebd": [
    "(Unknown)",
    "(未知)"
  ],
  "p.6a2b5eb8d433": [
    "Schedule",
    "定时"
  ],
  "p.90a494e9e017": [
    "Advanced settings (device MQTT & OTA)",
    "高级设置 (设备 MQTT & OTA)"
  ],
  "p.7ee7b8b10c92": [
    "Device MQTT configuration",
    "设备 MQTT 配置"
  ],
  "p.2d785d603990": [
    "Read current settings",
    "查询当前"
  ],
  "p.81a3373e6926": [
    "Server:",
    "服务器:"
  ],
  "p.e78a09b2f2d3": [
    "Port:",
    "端口:"
  ],
  "p.0f29c8fea48e": [
    "User:",
    "用户:"
  ],
  "p.08b7e701ee4e": [
    "Password:",
    "密码:"
  ],
  "p.ecb0f19f9d79": [
    "Apply MQTT settings",
    "应用 MQTT 设置"
  ],
  "p.ac7045ab1b77": [
    "Firmware update (OTA)",
    "固件升级 (OTA)"
  ],
  "p.d107bae3c1bb": [
    "Start update",
    "开始升级"
  ],
  "p.82a2884d1cbe": [
    "{v0} home",
    "{v0} 首页"
  ],
  "p.c1d68c97940d": [
    "Name must not exceed 63 bytes.",
    "名称不能超过 63 字节。"
  ],
  "p.88eefc8e9773": [
    "Rename device",
    "修改设备名称"
  ],
  "p.05dd0f135ab3": [
    "Use a recognizable name, such as “Living room purifier”.",
    "使用容易辨认的名称，例如“客厅净化器”。"
  ],
  "p.65d8f92232ae": [
    "Device name",
    "设备名称"
  ],
  "p.08b792515519": [
    "Names for older devices are stored in this browser.",
    "旧版设备的名称保存在当前浏览器中。"
  ],
  "p.e7317522d3d1": [
    "Restore default name",
    "恢复默认名称"
  ],
  "p.2cd0f3be8738": [
    "Cancel",
    "取消"
  ],
  "p.a759dd2529f1": [
    "Save name",
    "保存名称"
  ],
  "p.991363a244f0": [
    "devices",
    "台"
  ],
  "p.29813d4b9d79": [
    "Close device list",
    "关闭设备列表"
  ],
  "p.a19be92ce7b8": [
    "No devices yet. Add one in Settings.",
    "暂无设备，可在设置中添加。"
  ],
  "p.9758635d2f5e": [
    "Refresh device list",
    "刷新设备列表"
  ],
  "p.c0b3fbff51cc": [
    "Done",
    "完成"
  ],
  "p.895dcef3f1bd": [
    "Poor",
    "较差"
  ],
  "p.91e25f4ddc6f": [
    "Fair",
    "一般"
  ],
  "p.cfea0dce5c5d": [
    "Good",
    "良好"
  ],
  "p.3d52574ce150": [
    "Disconnected",
    "未连接"
  ],
  "p.5d06446987af": [
    "Waiting for data",
    "等待数据"
  ],
  "p.adb6a3f989a5": [
    "Outlet {v0}: {v1}",
    "插座 {v0}：{v1}"
  ],
  "p.7eb336e42cb5": [
    "Auto",
    "自动"
  ],
  "p.962f41ef825b": [
    "Manual",
    "手动"
  ],
  "p.5acf2082d7fd": [
    "Off",
    "关机"
  ],
  "p.bed4c87f1838": [
    "Idle",
    "待机"
  ],
  "p.75b269496f69": [
    "Running",
    "运行"
  ],
  "p.5b1886225bb0": [
    "GitHub sign-in",
    "GitHub 登录"
  ],
  "p.b3989220ac0b": [
    "Once linked, use GitHub to sign in to this account. Device ownership and MQTT passwords stay the same.",
    "绑定后可使用 GitHub 登录当前账号，设备归属与 MQTT 密码保持不变。"
  ],
  "p.e53c52b38456": [
    "Linked @",
    "已绑定 @"
  ],
  "p.917bda0d5a63": [
    ". Unlinking requires the current website password. Sign in again afterward.",
    "。解除绑定需要网站当前密码，完成后请重新登录。"
  ],
  "p.138b9098032c": [
    "Current website password",
    "网站当前密码"
  ],
  "p.69b5666844a3": [
    "Unlinking…",
    "正在解除…"
  ],
  "p.20b48e218e46": [
    "Unlink GitHub and sign out",
    "解除 GitHub 绑定并退出"
  ],
  "p.2711c461abda": [
    "Opening GitHub…",
    "正在前往 GitHub…"
  ],
  "p.c78677e812af": [
    "Link GitHub",
    "绑定 GitHub"
  ],
  "p.9498a94fd1ea": [
    "Sign in with GitHub",
    "使用 GitHub 登录"
  ],
  "p.86ee28991b99": [
    "Copy failed. Try again.",
    "复制失败，请重试"
  ],
  "p.bc3a0e940636": [
    "Configuration imported! Reloading…",
    "配置导入成功！页面即将刷新..."
  ],
  "p.7390542a057b": [
    "Import failed: invalid format",
    "导入失败: 格式错误"
  ],
  "p.d05662b210d0": [
    "Import failed: invalid URL",
    "导入失败: URL 无效"
  ],
  "p.421932510971": [
    "✅ Copied",
    "✅ 复制成功"
  ],
  "p.5ff8357759dd": [
    "Configuration transfer",
    "配置迁移"
  ],
  "p.a1f824b0dcb4": [
    "Export QR code",
    "导出二维码"
  ],
  "p.8eb3038b8939": [
    "Scan to import",
    "扫码导入"
  ],
  "p.34a29f3a1302": [
    "Import text",
    "文本导入"
  ],
  "p.79ae0d01dc6c": [
    "Scan this QR code on another device to sync settings",
    "使用其他设备扫描此二维码同步配置"
  ],
  "p.befad318258f": [
    "Copy text",
    "复制文本"
  ],
  "p.4f0eea307472": [
    "Share link (URL encoded)",
    "分享链接 (URL 编码)"
  ],
  "p.8e86f9b1d54f": [
    "Copy link",
    "复制链接"
  ],
  "p.75c57a7e6753": [
    "Paste configuration JSON here…",
    "在此粘贴配置 JSON..."
  ],
  "p.a99e3cae56ae": [
    "Import",
    "执行导入"
  ],
  "p.d31bf8d2a5fa": [
    "Installation cancelled. Automatic reminders are paused for 7 days. You can reopen this in Settings.",
    "已取消安装，7 天内不再主动提示。也可以随时从设置打开。"
  ],
  "p.b540b819b3b4": [
    "Follow the instructions below to add this app through your browser menu.",
    "请按下方说明，通过浏览器菜单添加到桌面。"
  ],
  "p.d7b5e9596c72": [
    "Could not open the installation prompt. Follow the instructions below or try again later.",
    "未能打开安装窗口，请按下方说明操作，或稍后重试。"
  ],
  "p.528ad8cd9201": [
    "Add IotCloud to your home screen",
    "把 IotCloud 添加到桌面"
  ],
  "p.28b01aa990d1": [
    "Open device controls directly from the home screen icon next time.",
    "下次点桌面图标，就能直接打开设备控制。"
  ],
  "p.47ee0a9bee5b": [
    "Add to home screen",
    "添加到桌面"
  ],
  "p.3476d3a8f328": [
    "Already added",
    "已经添加"
  ],
  "p.8a3fd4b5a7be": [
    "Remind me later",
    "稍后提示"
  ],
  "p.a54a0add5447": [
    "Do not remind me",
    "不再提示"
  ],
  "p.c3b52c46c884": [
    "Open IotCloud quickly from its home screen icon.",
    "点桌面图标，快捷打开 IotCloud。"
  ],
  "p.8d08fdf5a7ad": [
    "Close installation instructions",
    "关闭安装说明"
  ],
  "p.3fd47edce45b": [
    "Close",
    "关闭"
  ],
  "p.425f1c11150a": [
    "Already open in a standalone window. No need to add it again.",
    "当前已在独立窗口中打开，无需重复添加。"
  ],
  "p.96316f46fa02": [
    "Added to home screen. Open IotCloud from your home screen or app list.",
    "已记录添加到桌面，可从桌面或应用列表打开 IotCloud。"
  ],
  "p.63de39f03604": [
    "Open in a system browser first",
    "先在系统浏览器中打开"
  ],
  "p.176ad515f48c": [
    "Open the menu in the top right",
    "打开右上角菜单"
  ],
  "p.afed60ccb624": [
    "In apps such as WeChat, tap the menu button in the top right.",
    "在微信等应用内，点击右上角的菜单按钮。"
  ],
  "p.129c8d5b408c": [
    "Choose Open in browser",
    "选择在浏览器中打开"
  ],
  "p.4c93bc98285e": [
    "Use Safari on iPhone, or a browser that supports installation on Android.",
    "iPhone 使用 Safari；Android 使用支持安装的浏览器。"
  ],
  "p.041d37877b6f": [
    "Then choose Add to home screen",
    "再选择添加到桌面"
  ],
  "p.88b721414d14": [
    "Open IotCloud Settings to view these instructions again.",
    "打开 IotCloud 的设置，即可再次查看安装说明。"
  ],
  "p.8f327633b6a7": [
    "Opening installation prompt…",
    "正在打开安装窗口…"
  ],
  "p.a298ba1f627c": [
    "Install app",
    "安装应用"
  ],
  "p.485a25ee2735": [
    "Add in Safari",
    "在 Safari 中添加"
  ],
  "p.16c1930ff7ee": [
    "Open this page in Safari",
    "用 Safari 打开当前页面"
  ],
  "p.ff7563aab76f": [
    "If using another browser, first open this address in Safari.",
    "如果正在其他浏览器中，请先用 Safari 打开此地址。"
  ],
  "p.4138e74e8fb6": [
    "Share icon",
    "分享图标"
  ],
  "p.b13c93dcab20": [
    "Tap Share",
    "点击分享按钮"
  ],
  "p.35d133764fee": [
    "Find the share icon in the browser toolbar or menu.",
    "在浏览器工具栏或菜单中找到分享图标。"
  ],
  "p.be48b8dab8d1": [
    "Choose Add to Home Screen",
    "选择“添加到主屏幕”"
  ],
  "p.44b2ededb94c": [
    "If Open as Web App is available, leave it enabled, then tap Add.",
    "如有“打开为网页 App”选项，请保持开启，再点“添加”。"
  ],
  "p.7cf0936559b8": [
    "You may need to sign in again when first opening from the home screen.",
    "首次从桌面打开时，可能需要重新登录一次。"
  ],
  "p.250d25095692": [
    "After adding, tap Already added so Safari will stop automatic reminders.",
    "添加后点击“已添加到桌面”，Safari 中将不再主动提示。"
  ],
  "p.cfeafa1a4316": [
    "You can also use the browser menu",
    "也可以使用浏览器菜单"
  ],
  "p.e2e677b6e57c": [
    "Add through the browser menu",
    "通过浏览器菜单添加"
  ],
  "p.26463eda207c": [
    "Open the browser menu",
    "打开浏览器菜单"
  ],
  "p.62b1811c177e": [
    "Tap the menu button next to the address bar.",
    "点击地址栏旁的菜单按钮。"
  ],
  "p.83f475a6ac89": [
    "Choose Install app or Add to home screen",
    "选择安装应用或添加到主屏幕"
  ],
  "p.e6360ce18b06": [
    "Confirm in the browser. The option name varies between browsers.",
    "按浏览器提示确认。不同浏览器的名称可能不同。"
  ],
  "p.d4fb6e342282": [
    "If unavailable, open this address in Chrome or Edge and try again.",
    "如果没有该选项，可用 Chrome 或 Edge 打开当前地址后重试。"
  ],
  "p.a0e407fb7820": [
    "Look for Install app in the address bar or menu. If unavailable, open this address in a supported browser such as Chrome or Edge.",
    "在浏览器地址栏或菜单中查找“安装应用”。如果没有该选项，可用支持安装的 Chrome 或 Edge 打开当前地址。"
  ],
  "p.1e787cef6d43": [
    "Automatic reminders disabled. Instructions remain available in Settings.",
    "已关闭主动提示，仍可随时从设置查看。"
  ],
  "p.9076f53bbc08": [
    "Remind later postpones reminders for 7 days. Settings always retains this entry.",
    "稍后提示将延后 7 天；设置中始终保留入口。"
  ],
  "p.c327bf46a222": [
    "Added to home screen",
    "已添加到桌面"
  ],
  "p.17cb97521322": [
    "Outlet",
    "插座"
  ],
  "p.39eae64cfc41": [
    "On",
    "开"
  ],
  "p.5d0ae622f61f": [
    "Off",
    "关"
  ],
  "p.a43c04a4937c": [
    "Total energy",
    "累计电量"
  ],
  "p.3d3b06d22814": [
    "Local connection",
    "本地连接"
  ],
  "p.17821a5cda93": [
    "No account · No backend",
    "无需账号 · 无需后端"
  ],
  "p.8cb925b229b0": [
    "Enter the device's LAN IP to control it and configure Wi-Fi and MQTT. Allow local network access in your browser.",
    "填写设备内网 IP，即可控制设备、配置 Wi-Fi 和 MQTT。请允许浏览器访问本地网络。"
  ],
  "p.3fd1c5c06889": [
    "Device IP",
    "设备 IP"
  ],
  "p.42b008274992": [
    "192.168.1.100 or 192.168.1.100:80",
    "192.168.1.100 或 192.168.1.100:80"
  ],
  "p.f07ec443fcb9": [
    "Device web management password",
    "设备网页管理密码"
  ],
  "p.44bb498d31cb": [
    "Leave blank if not set",
    "未设置则留空"
  ],
  "p.f26c1e607006": [
    "Probing…",
    "正在探测…"
  ],
  "p.8be0e6fe5dcd": [
    "Connect local device",
    "连接本地设备"
  ],
  "p.66556ccc5e16": [
    "Open local device management without signing in →",
    "打开本地设备管理，无需登录 →"
  ],
  "p.6ec5731ad8b8": [
    "MQTT settings",
    "MQTT 设置"
  ],
  "p.5be0323e8adc": [
    "Connected",
    "已连接"
  ],
  "p.6e5fb26bc7b2": [
    "Server address (",
    "服务器地址 ("
  ],
  "p.1a3f0617d6de": [
    "Username",
    "用户名"
  ],
  "p.a621ab606db2": [
    "Password",
    "密码"
  ],
  "p.a5574109f020": [
    "Connect",
    "连接"
  ],
  "p.f33ac04eece6": [
    "Disconnect",
    "断开"
  ],
  "p.1ab0e827e16e": [
    "Platform node",
    "平台节点"
  ],
  "p.2410d860f093": [
    "Node",
    "节点"
  ],
  "p.59f8094da88a": [
    "Select platform node",
    "选择平台节点"
  ],
  "p.1f409c80aae0": [
    "This site / Custom",
    "本站 / 自定义"
  ],
  "p.53a80b2ecfbe": [
    "China and US accounts, devices and data are independent. Register on each node separately.",
    "China 与 US 的账号、设备和数据独立，需分别注册。"
  ],
  "p.a32fe8826341": [
    "Server and credentials",
    "服务器与连接凭据"
  ],
  "p.7e708dd49f0a": [
    "Device management",
    "设备管理"
  ],
  "p.e9f1eed63fe4": [
    "Device list and enrollment",
    "设备列表与添加"
  ],
  "p.88d6cf2dba7f": [
    "XiaoAI and topic mappings",
    "小爱同学与主题映射"
  ],
  "p.2079bd640fc8": [
    "Account security",
    "账号安全"
  ],
  "p.0796282491b5": [
    "Account and passwords",
    "账号信息与密码"
  ],
  "p.a6813016eb40": [
    "Preferences and management",
    "偏好与管理"
  ],
  "p.3340b9accf9a": [
    "Manage connections, devices and accounts to keep your devices ready.",
    "管理连接、设备与账号，让每一台设备保持就绪。"
  ],
  "p.d66f4359dae3": [
    "Back to home",
    "返回首页"
  ],
  "p.dfb699c54378": [
    "Settings categories",
    "设置分类"
  ],
  "p.5da8b0a84d49": [
    "Connection ready",
    "连接已就绪"
  ],
  "p.93ae902da0d3": [
    "Not connected yet",
    "尚未连接"
  ],
  "p.00b03c907281": [
    "devices ·",
    "台设备 ·"
  ],
  "p.bbb71fc20d7d": [
    "online",
    "台在线"
  ],
  "p.61fb1c1f4436": [
    "Open IotCloud quickly from the home screen icon. View installation options anytime.",
    "点桌面图标，快捷打开 IotCloud。随时查看安装方式。"
  ],
  "p.bae1b66948bb": [
    "Changing nodes reloads this page and uses the target node's sign-in state.",
    "切换节点将重新加载页面，使用目标节点的登录状态。"
  ],
  "p.c809abbf77d9": [
    "Choose a server to connect your devices and the platform.",
    "选择服务器，建立设备与平台之间的连接。"
  ],
  "p.a898478be181": [
    "Connecting",
    "连接中"
  ],
  "p.10fb3bfa21c9": [
    "Use the platform service or connect your own MQTT server.",
    "使用平台服务，或连接自己的 MQTT 服务器。"
  ],
  "p.ebfdc49079d9": [
    "Connection mode",
    "连接模式"
  ],
  "p.32b4a5b1fe28": [
    "Platform broker",
    "平台 Broker"
  ],
  "p.95b4e6607d57": [
    "Connect with this account",
    "使用当前账号连接"
  ],
  "p.6e6805a01153": [
    "Third-party broker",
    "第三方 Broker"
  ],
  "p.6300a529d17f": [
    "Use your own server",
    "使用自己的服务器"
  ],
  "p.2388cbc6a486": [
    "Server",
    "服务器"
  ],
  "p.0d55792f6bc3": [
    "The server must support MQTT over WebSocket.",
    "服务器需要支持 MQTT over WebSocket。"
  ],
  "p.a1ad2a11514a": [
    "The platform configures the address and username from your account.",
    "平台地址与用户名由当前账号自动配置。"
  ],
  "p.6f040dc15364": [
    "WebSocket address",
    "WebSocket 地址"
  ],
  "p.46f93701e238": [
    "Supports ws:// and wss:// addresses",
    "支持 ws:// 和 wss:// 地址"
  ],
  "p.53e08c8e9f46": [
    "Credentials",
    "连接凭据"
  ],
  "p.2c37f6f8c250": [
    "Enter the username and password assigned by the server.",
    "填写服务器分配的用户名与密码。"
  ],
  "p.33794c8e3d1b": [
    "Defaults to your registration password. Change it independently in Account security.",
    "默认使用注册密码，可在账号安全中独立修改。"
  ],
  "p.7796b5552a47": [
    "MQTT username",
    "MQTT 用户名"
  ],
  "p.70161eae2aca": [
    "MQTT password",
    "MQTT 密码"
  ],
  "p.22fe4eecd9ca": [
    "Enter connection password",
    "输入连接密码"
  ],
  "p.1418d80deb31": [
    "Hide MQTT password",
    "隐藏 MQTT 密码"
  ],
  "p.11f050d13a99": [
    "Show MQTT password",
    "显示 MQTT 密码"
  ],
  "p.b8341f80bc6d": [
    "The MQTT password is stored in this browser for automatic connection and cleared on sign-out.",
    "MQTT 密码保存在当前浏览器，用于自动连接；退出登录即清除。"
  ],
  "p.0d6d4b394ccc": [
    "Connects automatically by default; manual disconnection is remembered",
    "默认自动连接；手动断开后将保持断开"
  ],
  "p.4024d3c0f467": [
    "Connecting to server…",
    "正在连接服务器…"
  ],
  "p.3a4af7106dfc": [
    "Complete the fields, then connect",
    "填写完成后连接服务器"
  ],
  "p.a33f3804768e": [
    "Disconnect",
    "断开连接"
  ],
  "p.ee9ebe523d42": [
    "Connecting…",
    "连接中…"
  ],
  "p.5a048351a77f": [
    "Connect to server",
    "连接服务器"
  ],
  "p.13fe29a0b1c6": [
    "After connecting",
    "连接之后"
  ],
  "p.bb8abc2cf66d": [
    "TMCP devices using the same MQTT account appear automatically. You can also add them manually in Device management.",
    "使用相同 MQTT 账号的 TMCP 设备会自动出现在设备列表中。也可以前往设备管理手动添加。"
  ],
  "p.0c5a1e1dc1af": [
    "View device management",
    "查看设备管理"
  ],
  "p.0e8998dfb050": [
    "View and manage devices for the current",
    "在这里查看和管理当前"
  ],
  "p.311bb313fdec": [
    "account",
    "账号"
  ],
  "p.cf792d1e8a8c": [
    "here.",
    "的设备。"
  ],
  "p.5ce54d0c5ef3": [
    "online ·",
    "台在线 ·"
  ],
  "p.7ae502bf53ad": [
    "devices",
    "台设备"
  ],
  "p.aee887434131": [
    "Refresh",
    "刷新"
  ],
  "p.cbe76a3a3aae": [
    "Cancel enrollment",
    "取消添加"
  ],
  "p.dd3fec00b934": [
    "MAC address",
    "MAC 地址"
  ],
  "p.5225f772f6ff": [
    "Enter the 12-digit device MAC. Colons and hyphens are also accepted.",
    "填写设备的 12 位 MAC 地址，也支持冒号或短横线分隔。"
  ],
  "p.322408c53bed": [
    "Model",
    "型号"
  ],
  "p.1d002acab84e": [
    "TC1 power strip",
    "TC1 智能插排"
  ],
  "p.5f519f80aa2f": [
    "M1 air quality monitor",
    "M1 空气质量检测器"
  ],
  "p.d1d553a7ed95": [
    "A1 air purifier",
    "A1 空气净化器"
  ],
  "p.ab2f31f30acf": [
    "Protocol",
    "协议"
  ],
  "p.72dde8dfef88": [
    "Confirm enrollment",
    "确认添加"
  ],
  "p.83c37e8a4a5f": [
    "Rename",
    "改名"
  ],
  "p.979a332955c8": [
    "Details",
    "详情"
  ],
  "p.a5fe4d51472e": [
    "Connection protocol",
    "连接协议"
  ],
  "p.ce5adf695f12": [
    "Remove {v0}",
    "移除 {v0}"
  ],
  "p.ebfef41c4e78": [
    "Remove this device",
    "移除此设备"
  ],
  "p.a14790539a9e": [
    "No devices yet",
    "还没有设备"
  ],
  "p.097bbd3d94a7": [
    "Enter the device IP above to add a local device.",
    "在上方填写设备 IP 添加本地设备。"
  ],
  "p.b01c0f7f8062": [
    "Wait for automatic discovery after connecting, or add a device with the button above.",
    "连接后等待设备自动上线，或点击上方按钮手动添加。"
  ],
  "p.be4817445188": [
    "Devices connect through the entered IP. Change the address and web password in Details.",
    "设备通过填写的 IP 连接；可在详情中修改地址与网页密码。"
  ],
  "p.7393ba889e8f": [
    "TMCP devices are discovered automatically. Legacy supports TC1 only.",
    "TMCP 设备可自动发现；Legacy 仅支持 TC1。"
  ],
  "p.61777b0a6264": [
    "Removal requires confirmation.",
    "移除设备前会再次确认。"
  ],
  "p.b6e95eae99fc": [
    "Change MQTT password",
    "修改 MQTT 密码"
  ],
  "p.092c1daa9ca9": [
    "Defaults to your registration password. After changing it, update every device's MQTT password. The website password stays the same.",
    "默认使用注册密码。修改后请更新所有设备的 MQTT 密码，网站登录密码保持不变。"
  ],
  "p.2805a9bacd8c": [
    "New MQTT password",
    "新 MQTT 密码"
  ],
  "p.8e001ca7fb1f": [
    "Save MQTT password",
    "保存 MQTT 密码"
  ],
  "p.f648558fbd8b": [
    "Manage sign-in details and protect device access.",
    "管理登录信息，保护你的设备访问权限。"
  ],
  "p.e19796712f1c": [
    "Administrator",
    "管理员"
  ],
  "p.92cde07d5a12": [
    "Standard account",
    "普通账号"
  ],
  "p.97cbf1e89af2": [
    "· Website and MQTT passwords are managed independently",
    "· 网站与 MQTT 密码独立管理"
  ],
  "p.0a01eee1cd37": [
    "Signed in",
    "已登录"
  ],
  "p.08d008062411": [
    "Change password",
    "修改密码"
  ],
  "p.0534cb2f85e4": [
    "Sign in again with the new password after saving. The MQTT password stays the same.",
    "修改成功后，使用新密码重新登录，MQTT 密码保持不变。"
  ],
  "p.a114cfb687e6": [
    "Current password",
    "当前密码"
  ],
  "p.515e9c7cf7b2": [
    "New password",
    "新密码"
  ],
  "p.0d7bf280fdbc": [
    "At least 6 characters",
    "至少 6 个字符"
  ],
  "p.ae3880e64eb8": [
    "Website and MQTT passwords are independent. Devices need no changes.",
    "网站密码与 MQTT 密码独立，设备无需修改。"
  ],
  "p.6ff36cd1d6e9": [
    "Change password and sign out",
    "修改密码并退出"
  ],
  "p.a740e9cbcab4": [
    "Manage accounts, device ownership and registration",
    "管理账号、设备归属和注册方式"
  ],
  "p.0a967b6950d7": [
    "Enter a valid LAN IP, broker hostname, port and credentials. The platform must use HTTPS.",
    "请填写有效的局域网设备 IP、Broker 主机名、端口和凭据。平台需使用 HTTPS。"
  ],
  "p.2488b2ff288b": [
    "Confirm the device address and that the LAN is trusted.",
    "请先确认设备地址和局域网可信。"
  ],
  "p.0b419cf5ae78": [
    "Your browser blocked the new window. Allow it and try again.",
    "浏览器阻止了新窗口，请允许后重试。"
  ],
  "p.c15d80fa76d6": [
    "Opened {v0}. Confirm the source and choose Receive and prefill in the device window. Valid for two minutes.",
    "已打开 {v0}。请在设备窗口确认来源并点击“接收并预填”。两分钟内有效。"
  ],
  "p.8db1b7ae8fa1": [
    "Transfer cancelled. Start again.",
    "传递已取消，请重新发起。"
  ],
  "p.0ea30c4e0b04": [
    "Sent to the selected device window. Waiting for its frontend to confirm receipt.",
    "已发送到指定设备窗口，等待设备前端确认接收。"
  ],
  "p.a22ceba27c52": [
    "Device frontend prefilled. Check and save in that window. This does not mean the device saved settings or connected.",
    "设备前端已预填。请在设备窗口检查并保存；此处不代表设备已保存或联网。"
  ],
  "p.59a57675ecf9": [
    "Configure local IoT device",
    "配置本地 IoT 设备"
  ],
  "p.96ec8aafd7f9": [
    "Enter the broker hostname and device TCP port in the device's local MQTT settings. Do not enter this website's domain or WebSocket URL.",
    "在设备本地网页的 MQTT 设置中填写 Broker 主机名和设备接入端口，不要填写本站域名或 WebSocket 地址。"
  ],
  "p.3ae9d76961b1": [
    "Device MQTT Host:",
    "设备 MQTT Host："
  ],
  "p.b150b246ee63": [
    "· TCP port:",
    "· TCP 端口："
  ],
  "p.afd4b783536b": [
    "Collapse",
    "收起"
  ],
  "p.d702657fe4b1": [
    "Prefill local device",
    "填写到本地设备"
  ],
  "p.aa7796113bac": [
    "Device IP or local URL",
    "设备 IP 或本地网址"
  ],
  "p.0397f8edf0ac": [
    "192.168.1.100 or http://192.168.1.100/",
    "192.168.1.100 或 http://192.168.1.100/"
  ],
  "p.400d86947612": [
    "Device MQTT Host",
    "设备 MQTT Host"
  ],
  "p.7cdd03fad7b3": [
    "Device MQTT port",
    "设备 MQTT 端口"
  ],
  "p.a78cac8b31e5": [
    "For example: 1883 (check first)",
    "例如 1883（请确认）"
  ],
  "p.4728f324bd36": [
    "Device MQTT username",
    "设备 MQTT 用户名"
  ],
  "p.e64c0f5fb1d9": [
    "Device MQTT password",
    "设备 MQTT 密码"
  ],
  "p.eec6ef9a61f0": [
    "Configures TMCP only. The device needs a recent WebUI supporting this feature, and may require its web password. Use the device's MQTT TCP port, not this website's WSS port.",
    "仅配置 TMCP。设备需要支持本功能的新版 WebUI，并可能要求设备网页密码。端口是设备使用的 MQTT TCP 端口，不是网页的 WSS 端口。"
  ],
  "p.edc6c15add1f": [
    "I checked the IP and am sending only on a trusted LAN. HTTP device pages cannot prevent network interception or tampering.",
    "我已核对设备 IP，仅在可信局域网内发送。HTTP 设备页面不能防止网络窃听或篡改。"
  ],
  "p.c7c635d758da": [
    "The link contains the broker address, port, username and a one-time handshake, without the password. The source is confirmed before receiving. Settings are only prefilled and take effect after review and saving.",
    "链接只含 Broker 地址、端口、用户名和一次性握手信息，不含密码。接收前会再次确认来源，配置只预填到设备前端，检查并保存后才生效。"
  ],
  "p.f8b047550169": [
    "Open device and prefill",
    "打开设备并填写"
  ],
  "p.ada8240a84e9": [
    "Transfer cancelled",
    "传递已取消"
  ],
  "p.f007a463b503": [
    "Cancel transfer",
    "取消传递"
  ],
  "p.31cd6f527973": [
    "Server settings",
    "服务器设置"
  ],
  "p.6e473aa96011": [
    "Platform backend address",
    "平台后端地址"
  ],
  "p.3d2f935b745f": [
    "https://api.example.com (blank for this site)",
    "https://api.example.com（留空使用本站）"
  ],
  "p.be3bb07c2ab8": [
    "Platform MQTT WebSocket address",
    "平台 MQTT WebSocket 地址"
  ],
  "p.47e7229961bc": [
    "wss://mqtt.example.com/mqtt (blank to use platform settings)",
    "wss://mqtt.example.com/mqtt（留空由平台提供）"
  ],
  "p.e1f756c917f5": [
    "In the device's local MQTT settings, enter the broker hostname and device TCP port. Do not enter this website's domain or WebSocket URL.",
    "配置 IoT 设备时，请在设备本地网页的 MQTT 设置中填写 Broker 主机名和设备接入端口，不要填写当前网页域名或 WebSocket 地址。"
  ],
  "p.a9dba097f41f": [
    "Platform accounts must use the broker paired with this backend. Use guest mode for your own broker.",
    "平台账号需使用该后端配套的 Broker。自建 Broker 请进入访客模式。"
  ],
  "p.b44c55c57cd1": [
    "Save and reload",
    "保存并重新加载"
  ],
  "p.5253040db864": [
    "Tasks",
    "任务"
  ],
  "p.4acc6ac6b26d": [
    "(Disabled)",
    "(未启用)"
  ],
  "p.598c3cebbd17": [
    "Action:",
    "动作:"
  ],
  "p.8da97ddda990": [
    "Enable",
    "开启"
  ],
  "p.c06be8e9e9c3": [
    "Enabled:",
    "启用:"
  ],
  "p.a3030bf8f16d": [
    "Save",
    "保存"
  ],
  "p.fb542174c933": [
    "Theme: {v0}. Click to toggle",
    "主题：{v0}，点击切换"
  ],
  "p.e918bce0bd42": [
    "Theme: {v0}",
    "主题：{v0}"
  ],
  "theme.auto": ["Automatic", "自动"],
  "theme.dark": ["Dark", "深色"],
  "theme.light": ["Light", "浅色"],
  "p.85dade959621": [
    "Unsupported operation",
    "不支持的操作"
  ],
  "p.bcce0d150ca6": [
    "Unsupported upload",
    "不支持的上传"
  ],
  "p.8c1e3096f2fd": [
    "Enter a LAN IPv4 address, optionally with a port",
    "请输入内网 IPv4 地址，可附加端口"
  ],
  "p.67be4629a923": [
    "Enter a valid LAN IPv4 address",
    "请输入有效的内网 IPv4 地址"
  ],
  "p.aca4ebdbc19f": [
    "Web management password is missing or incorrect",
    "网页管理密码错误或未填写"
  ],
  "p.23a84a23f636": [
    "Device HTTP ",
    "设备 HTTP "
  ],
  "p.3a811788f296": [
    "Waiting to probe",
    "等待探测"
  ],
  "p.cac654d5880c": [
    "The device identity does not match this address, or its firmware lacks LAN support",
    "地址对应的设备身份不匹配或固件不支持内网连接"
  ],
  "p.6966db4cb1c5": [
    "Device status validation failed",
    "设备状态校验失败"
  ],
  "p.dc4ace469fac": [
    "LAN probe timed out",
    "内网探测超时"
  ],
  "p.f09b3b04b23a": [
    "The browser denied LAN access. You can continue using MQTT.",
    "浏览器未允许内网访问，可继续使用 MQTT"
  ],
  "p.ec7c88a78b95": [
    "Device connection changed. Try again.",
    "设备连接已变化，请重试"
  ],
  "p.9b8764282633": [
    "Device connection changed. Read status again.",
    "设备连接已变化，请重新读取状态"
  ],
  "p.b1d97389d90c": [
    "LAN connection interrupted",
    "内网连接中断"
  ],
  "p.f8277e40c9dd": [
    "No operation receipt confirmed. Read device status before deciding to retry.",
    "操作回执未确认，请读取设备状态后再决定是否重试"
  ],
  "p.6bc40dfa1f9f": [
    "File upload requires a working LAN connection. Check the address, web password and browser permissions.",
    "文件上传需要可用的内网连接，请检查地址、网页密码与浏览器权限"
  ],
  "p.404da89a85cb": [
    "Upload result unconfirmed. Read the device update status; uploads are not retried automatically.",
    "上传结果未确认，请读取设备升级状态；不会自动重传"
  ],
  "p.6e1e714df035": [
    "Device offline",
    "设备离线"
  ],
  "p.59b4aa3bd881": [
    "Waiting for device data",
    "等待设备数据"
  ],
  "p.0f583152f409": [
    "{v0} on · {v1} off",
    "{v0} 开 · {v1} 关"
  ],
  "p.47b36dd03059": [
    "Waiting for valid air readings",
    "等待有效空气数据"
  ],
  "p.16cedc124c56": [
    "Poor air quality",
    "空气较差"
  ],
  "p.e268425690f3": [
    "Fair air quality",
    "空气一般"
  ],
  "p.4e519d625485": [
    "Good air quality",
    "空气良好"
  ],
  "p.4bf67adc8978": [
    "Auto ",
    "自动 "
  ],
  "p.160f0db1672a": [
    "Manual ",
    "手动 "
  ],
  "p.a29348be5310": [
    "Running ",
    "运行 "
  ],
  "p.f006455e3baf": [
    "Stopped",
    "已停止"
  ],
  "p.2af8e1320bfc": [
    "Light status unknown",
    "灯光未知"
  ],
  "p.659da33989d5": [
    "Light on",
    "灯光开启"
  ],
  "p.bbb57d0f248f": [
    "Light off",
    "灯光关闭"
  ],
  "p.d87efef93be5": [
    "Invalid MAC address",
    "MAC 地址格式不正确"
  ],
  "p.4baaf7d5f598": [
    "Invalid model or protocol",
    "型号或协议不正确"
  ],
  "p.c384a9d1db4f": [
    "Account topic has no owner",
    "账号主题缺少归属"
  ],
  "p.048d76aaefef": [
    "Invalid device list format",
    "设备列表格式不正确"
  ],
  "p.6a9c930be875": [
    "Unsupported command",
    "不支持的命令"
  ],
  "p.2a576928014b": [
    "This Legacy device does not support this operation",
    "该 Legacy 设备不支持此操作"
  ],
  "p.492f51daef7a": [
    "Invalid GitHub authorization URL",
    "GitHub 授权地址无效"
  ],
  "p.681c784266e7": [
    "Sign-in request expired or belongs to another node. Return and sign in with GitHub again.",
    "登录请求已失效或不属于当前节点，请返回后重新使用 GitHub 登录。"
  ],
  "p.ef2b49c5fe84": [
    "Enter the device LAN IP",
    "请填写设备内网 IP"
  ],
  "p.87794d0c839a": [
    "Check the device web management password",
    "请检查设备网页管理密码"
  ],
  "p.937d246a8029": [
    "Device firmware does not support local connection yet. Update it first.",
    "设备固件尚不支持本地直连，请先升级固件"
  ],
  "p.873e919e4fcd": [
    "Could not connect. Check the IP, web password and browser permissions for local network access.",
    "未能连接设备，请检查 IP、网页密码及浏览器的本地网络访问权限"
  ],
  "p.fefdd0fd8715": [
    "China",
    "China · 中国"
  ],
  "p.74b94f25d109": [
    "US",
    "US · 美国"
  ],
  "p.89e2c78b36ce": [
    "Enter a valid server address",
    "请输入有效的服务器地址"
  ],
  "p.aca57fcee314": [
    "HTTPS pages require HTTPS / WSS servers",
    "HTTPS 页面需要 HTTPS / WSS 服务器"
  ],
  "p.8fe353017507": [
    "Unknown node",
    "未知节点"
  ],
  "p.87303fb5810c": [
    "{v0} administrator permission for {v1}?",
    "{v0} {v1} 的管理权限？"
  ],
  "p.3c290672e11f": [
    "Enter a new password (at least 6 bytes)",
    "输入新密码（至少 6 字节）"
  ],
  "p.e00f7c6fdcd3": [
    "Delete the account and all device permissions:",
    "删除账号及其所有设备权限："
  ],
  "p.df80031b5299": [
    "Unbind and revoke permissions:",
    "解绑并撤销权限："
  ],
  "p.89c84e4a0f2b": [
    "Account and device management",
    "账号与设备管理"
  ],
  "p.e0e6dc51f626": [
    "Back to console",
    "返回控制台"
  ],
  "p.0f2ffdeb0496": [
    "Current account:",
    "当前账号："
  ],
  "p.16e86040b992": [
    "· Administrator. The device console and MQTT use the same account.",
    "· 管理员。与设备控制台、MQTT 使用同一登录账号。"
  ],
  "p.193b4ce1d76c": [
    "Refresh accounts and devices",
    "刷新账号与设备"
  ],
  "p.df387080f986": [
    "Initial password",
    "初始密码"
  ],
  "p.f48d12cf530a": [
    "Create account",
    "创建账号"
  ],
  "p.dfb802238b38": [
    "Enabled",
    "已启用"
  ],
  "p.f6a2faaac200": [
    "Standard user",
    "普通用户"
  ],
  "p.dca50b99ea7d": [
    "Revoke administrator permission",
    "撤销管理权限"
  ],
  "p.ab8dd9cf52bd": [
    "Make administrator",
    "设为管理员"
  ],
  "p.d70928debc2e": [
    "Reset password",
    "重置密码"
  ],
  "p.2f9daa828907": [
    "Delete",
    "删除"
  ],
  "p.956897464b95": [
    "Device ownership",
    "设备归属"
  ],
  "p.3dd97f4d2766": [
    "Bind",
    "绑定"
  ],
  "p.7acaf1da03d4": [
    "Account topic",
    "账号主题"
  ],
  "p.970b826edb13": [
    "Old topic",
    "旧主题"
  ],
  "p.3ba0a291df80": [
    "Unbind",
    "解绑"
  ],
  "p.b416252d2209": [
    "Registration settings",
    "注册配置"
  ],
  "p.ac5ec1acb8e3": [
    "Registration mode",
    "注册方式"
  ],
  "p.198a9a535718": [
    "Disable registration",
    "关闭注册"
  ],
  "p.04f83ab519b2": [
    "Open registration",
    "开放注册"
  ],
  "p.72e5f9137420": [
    "Email verification",
    "邮箱验证"
  ],
  "p.2c1223c6e95a": [
    "Contact information",
    "联系信息"
  ],
  "p.4a8dc8bf79fc": [
    "Completing GitHub sign-in…",
    "正在完成 GitHub 登录…"
  ],
  "p.5d805e2679d3": [
    "Finish creating your account",
    "完成账号创建"
  ],
  "p.5a73caed627a": [
    "Connect your account",
    "连接你的账号"
  ],
  "p.d7872ca58142": [
    "Choose a platform username and initial password. This password also connects devices to MQTT and can be changed independently later. Next time, sign in directly with GitHub.",
    "选择平台用户名和初始密码。此密码也用于设备连接 MQTT，之后可在设置中独立修改；下次可直接用 GitHub 登录。"
  ],
  "p.b421c0b078ca": [
    "Platform username",
    "平台用户名"
  ],
  "p.7c0305bc0ce6": [
    "Creating…",
    "正在创建…"
  ],
  "p.f6ebe2b96b3c": [
    "Create account and sign in",
    "创建账号并登录"
  ],
  "p.68303c415b24": [
    "Already have a platform account? Sign in with its password and link GitHub in Account security to keep your devices.",
    "已有平台账号？请使用密码登录，在设置的账号安全中绑定 GitHub，保留原有设备。"
  ],
  "p.747b0f9082e6": [
    "Back to sign-in",
    "返回登录"
  ],
  "p.cb1d97794707": [
    "Welcome back",
    "欢迎回来"
  ],
  "p.a8045f2881b0": [
    "Stay signed in in this browser for 30 days and connect devices automatically.",
    "登录后在此浏览器保持登录 30 天，并自动连接设备。"
  ],
  "p.88f0124588d7": [
    "Platform updated",
    "平台已更新"
  ],
  "p.0e05fbbc057e": [
    "Prefilled the MQTT account saved in this browser. Your first sign-in migrates it to the updated platform and retains account and device ownership.",
    "已填入此浏览器保存的 MQTT 账号。首次登录会自动迁移到新版平台，原账号和设备归属保持不变。"
  ],
  "p.a015f43027ac": [
    "Saved account:",
    "使用已保存账号："
  ],
  "p.9365bcd27d6c": [
    "Username, alias or verified email",
    "用户名、别名或验证邮箱"
  ],
  "p.2deb75f492ce": [
    "Enter account password",
    "输入账号密码"
  ],
  "p.dd1d07bd9ceb": [
    "Hide password",
    "隐藏密码"
  ],
  "p.ffe21a671190": [
    "Show password",
    "显示密码"
  ],
  "p.3f06ed8f8c38": [
    "Signing in…",
    "登录中…"
  ],
  "p.23e526538b99": [
    "No account yet?",
    "还没有账号？"
  ],
  "p.5b7bbecff860": [
    "or",
    "或者"
  ],
  "p.991156da0b0e": [
    "Own broker mode",
    "自建 Broker 模式"
  ],
  "p.69858466747e": [
    "Enter your MQTT server without registering",
    "填写自己的 MQTT 服务器，无需注册"
  ],
  "p.7503c26d8c45": [
    "The MQTT password defaults to your registration password and can be changed independently in Settings.",
    "MQTT 密码默认使用注册密码，可在设置中独立修改。"
  ],
  "p.2c1288e1d9f3": [
    "Verification code sent",
    "验证码已发送"
  ],
  "p.0bf253bee02b": [
    "Registered. Sign in to add devices.",
    "注册成功，请登录后添加设备"
  ],
  "p.66af5915cc75": [
    "Start connecting",
    "开始连接"
  ],
  "p.06bdce5081f8": [
    "Create an account to sync your device list automatically.",
    "创建账号，自动同步设备列表。"
  ],
  "p.c8ea90209208": [
    "3–32 letters, numbers, underscores, dots or hyphens",
    "3–32 个字母、数字、下划线、点或连字符"
  ],
  "p.7f98620a54e6": [
    "Verification email",
    "验证邮箱"
  ],
  "p.4656fed515ae": [
    "Send code",
    "发送验证码"
  ],
  "p.bb015c60bafc": [
    "Verification code",
    "验证码"
  ],
  "p.3885d9589040": [
    "Registration closed",
    "注册已关闭"
  ],
  "p.b1c58c605cc1": [
    "Enter guest mode",
    "进入访客模式"
  ],
  "p.547a7d12b3ab": [
    "A new IotCloud version is available. Update now? MQTT will reconnect.",
    "IotCloud 有新版本，是否现在更新？更新会重新连接 MQTT。"
  ],
  "e.d2909f1647e7": [
    "Other",
    "其他"
  ],
  "e.9be2505cb51c": [
    "Too many requests",
    "请求过于频繁"
  ],
  "e.2ea3a69ca256": [
    "Invalid analytics event",
    "统计事件格式错误"
  ],
  "e.657f8459718b": [
    "Unsupported device model",
    "设备型号不支持"
  ],
  "e.d11c6512f82b": [
    "Analytics model does not match the event",
    "统计型号与事件不匹配"
  ],
  "e.baf9b4ab24e3": [
    "Unsupported screen type",
    "屏幕类型不支持"
  ],
  "e.762cd9c2de69": [
    "Direct",
    "直接访问"
  ],
  "e.885f47a0d4e2": [
    "Invalid referrer",
    "来源格式错误"
  ],
  "e.1d9d8f93ea27": [
    "Unsupported analytics range",
    "统计范围不支持"
  ],
  "e.d87efef93be5": [
    "Invalid MAC address",
    "MAC 地址格式不正确"
  ],
  "e.150d651d5679": [
    "TC1 protocol must be v1 or v2",
    "TC1 协议必须为 v1/v2"
  ],
  "e.5c1e0d5e1217": [
    "Sensors and purifiers support TMCP only",
    "传感器与净化器仅支持 TMCP"
  ],
  "e.8f87e412bb4f": [
    "Account topics can only be discovered from MQTT declarations",
    "账号主题只能通过 MQTT 声明自动发现"
  ],
  "e.a8d0239a72c3": [
    "Device is being unbound. Try again later.",
    "设备正在解绑，请稍后重试"
  ],
  "e.4c193cda5dd8": [
    "This MAC or account is already bound",
    "该 MAC 或账号已被绑定"
  ],
  "e.7709ac19da8a": [
    "Enter the Bemfa private key",
    "请填写巴法云私钥"
  ],
  "e.0ce87282dfbb": [
    "Invalid Bemfa private key format",
    "巴法云私钥格式不正确"
  ],
  "e.11f74b9c9966": [
    "At most 64 topic mappings are allowed",
    "最多添加 64 个主题映射"
  ],
  "e.769090dbbb54": [
    "Only ready TMCP TC1/A1 devices owned by this account can be mapped",
    "只能映射当前账号下已就绪的 TMCP TC1/A1 设备"
  ],
  "e.d2ed1e828e67": [
    "Invalid channel or topic: switches use 001, fans 003 and lights 002",
    "通道或主题格式不正确：插座 001、风扇 003、灯 002"
  ],
  "e.cba6e923c026": [
    "Topic and device channel mappings must be unique",
    "主题及设备通道不能重复映射"
  ],
  "e.fc5807a70e5d": [
    "Add at least one topic mapping",
    "请至少添加一个主题映射"
  ],
  "e.f513aea04248": [
    "This Bemfa key is already used by another account",
    "该巴法云私钥已被其他账号使用"
  ],
  "e.449a12016770": [
    "Bemfa integration is disabled on this node",
    "当前节点未启用巴法云接入"
  ],
  "e.2952f4853185": [
    "Clear failed",
    "清除失败"
  ],
  "e.4f34574afee4": [
    "Method not allowed",
    "方法不允许"
  ],
  "e.9a8c13083c68": [
    "Could not read Bemfa configuration. Check the node key.",
    "读取巴法云配置失败，请检查节点密钥"
  ],
  "e.06b2307f3506": [
    "Could not save Bemfa configuration",
    "保存巴法云配置失败"
  ],
  "e.916c788017f9": [
    "Username or alias already in use",
    "用户名或别名已被使用"
  ],
  "e.1ef6a7c0d805": [
    "Username must contain 3–32 letters, numbers, underscores, dots or hyphens, and must not be reserved",
    "用户名须为 3–32 个字母、数字、下划线、点或连字符，且不能为保留账号"
  ],
  "e.83fae2be3f27": [
    "Each account supports one MQTT alias. Use the existing alias.",
    "每个账号只支持一个 MQTT 别名，请使用已有别名"
  ],
  "e.e7cd8a7a0397": [
    "Choose an announcement before or after sign-in",
    "请选择登录前或登录后公告"
  ],
  "e.0eb14a5fe05f": [
    "Enter announcement text (up to 300 characters) and button text (up to 40 characters)",
    "请填写公告正文（最多 300 字），按钮文字最多 40 字"
  ],
  "e.bc91627d3b31": [
    "Enter both the link and button text, or leave both empty",
    "链接地址和按钮文字需要同时填写，或同时留空"
  ],
  "e.2acf49559231": [
    "Use a complete HTTP or HTTPS link",
    "链接需要使用完整的 HTTP 或 HTTPS 地址"
  ],
  "e.447af662b999": [
    "Password must contain 6–256 bytes",
    "密码长度须为 6–256 字节"
  ],
  "e.14c896de34db": [
    "MQTT password changed. Update the password on your devices.",
    "MQTT 密码已修改，请更新设备连接密码"
  ],
  "e.d4f7d0bf6262": [
    "User created",
    "用户已创建"
  ],
  "e.d3d0c2c1c246": [
    "Reserved accounts cannot be modified",
    "不能操作保留账号"
  ],
  "e.6d97c2d92199": [
    "Select a valid account",
    "请选择有效账号"
  ],
  "e.ff5b91812add": [
    "Invalid device identifier",
    "设备标识不正确"
  ],
  "e.478b671121de": [
    "Invalid configuration format",
    "配置格式错误"
  ],
  "e.74bb6ba74027": [
    "Broker unavailable; synchronization is pending. Try again later.",
    "Broker 不可用，操作待同步，请稍后重试"
  ],
  "e.a9a6a83a7d22": [
    "Incorrect username or password",
    "用户名或密码错误"
  ],
  "e.8f1fa2479432": [
    "Invalid return address",
    "返回地址无效"
  ],
  "e.a860e18970a9": [
    "Return address is not a trusted frontend",
    "返回地址不在可信前端中"
  ],
  "e.caf05a2ad17d": [
    "GitHub sign-in is disabled",
    "GitHub 登录尚未启用"
  ],
  "e.0c5a83d0e3bc": [
    "Invalid return address or browser verification",
    "返回地址或浏览器验证信息无效"
  ],
  "e.b44953a2b3c9": [
    "Sign in to the account you want to link first",
    "请先登录要绑定的账号"
  ],
  "e.2650498d5197": [
    "GitHub sign-in request expired. Start again.",
    "GitHub 登录请求已失效，请重新开始"
  ],
  "e.af4854ffbbbf": [
    "GitHub sign-in request already used",
    "GitHub 登录请求已使用"
  ],
  "e.9334077996f7": [
    "GitHub authorization incomplete. Try again.",
    "GitHub 授权未完成，请重新尝试"
  ],
  "e.6a978bf88a03": [
    "Could not complete GitHub verification. Try again.",
    "无法完成 GitHub 验证，请重新尝试"
  ],
  "e.c8b7463c89de": [
    "GitHub sign-in request expired or belongs to another browser. Start again.",
    "GitHub 登录请求已失效或不属于此浏览器，请重新开始"
  ],
  "e.026effbde3cd": [
    "Request origin does not match",
    "请求来源不匹配"
  ],
  "e.495c0e57a489": [
    "Create the account using the platform username selected earlier",
    "请使用此前选择的平台用户名完成账号创建"
  ],
  "e.a8eac6146daf": [
    "The linked account's sign-in state changed. Start again.",
    "绑定账号的登录状态已变化，请重新开始"
  ],
  "e.ed7faac67984": [
    "The account session expired. Sign in again before linking.",
    "绑定账号的登录已失效，请重新登录"
  ],
  "e.5119665361dd": [
    "This GitHub account is linked to another platform account",
    "此 GitHub 已绑定其他平台账号"
  ],
  "e.c47314603a76": [
    "A GitHub account is already linked. Unlink it first.",
    "账号已绑定其他 GitHub，请先解除绑定"
  ],
  "e.12a6d18e21bf": [
    "Registration is closed. Sign in to an existing account with its password before linking GitHub.",
    "注册已关闭；已有账号请使用密码登录后绑定 GitHub"
  ],
  "e.9fe5e5854355": [
    "This node requires a verified email. Verify your primary email on GitHub, or register by email before linking.",
    "此节点要求验证邮箱，请先在 GitHub 验证主邮箱，或使用邮箱注册后绑定"
  ],
  "e.ff56818dd391": [
    "Username already in use. Sign in to the existing account with its password before linking GitHub.",
    "用户名已被使用；已有账号请使用密码登录后绑定 GitHub"
  ],
  "e.850ca422df35": [
    "This GitHub account is already linked. Sign in with GitHub again.",
    "此 GitHub 已绑定账号，请重新使用 GitHub 登录"
  ],
  "e.c54193e580e8": [
    "Account unavailable. Contact an administrator or sign in with a password to finish initialization.",
    "账号不可用，请联系管理员或使用密码登录完成初始化"
  ],
  "e.15d0e272cae1": [
    "The last administrator cannot be deleted or demoted",
    "不能删除或降级最后一个管理员"
  ],
  "e.3dc876c8ff1e": [
    "Role must be admin or user",
    "角色必须为 admin 或 user"
  ],
  "e.a2a9d4e096e5": [
    "Active account not found",
    "有效账号不存在"
  ],
  "e.2529b19bc41c": [
    "Invalid request format",
    "请求格式错误"
  ],
  "e.2f31aac81862": [
    "Request origin is not allowed",
    "请求来源不允许"
  ],
  "e.48144f96c150": [
    "Sign in first",
    "请先登录"
  ],
  "e.48c14e645b3b": [
    "Session expired. Sign in again.",
    "会话已失效，请重新登录"
  ],
  "e.9c0b05f1e23d": [
    "Website password changed. Sign in again. Your MQTT password stays the same.",
    "网站密码已修改，请重新登录；MQTT 密码保持不变"
  ],
  "e.90343cedc288": [
    "Administrator permission required",
    "没有管理权限"
  ],
  "e.e4ba03868d92": [
    "Record not found",
    "记录不存在"
  ],
  "e.f0a422fd901c": [
    "Broker permission synchronization is incomplete. Try again later.",
    "Broker 权限同步未完成，请稍后重试"
  ],
  "e.5b81b37e66d1": [
    "Operation incomplete. Check the service logs.",
    "操作未完成，请检查服务日志"
  ],
  "e.cb5ee4993128": [
    "Replaced by structured device permission management",
    "已改为结构化设备权限管理"
  ],
  "e.c49d8684e46f": [
    "Endpoint not found",
    "接口不存在"
  ],
  "e.1e06fa3ced5f": [
    "Administrator initialization incomplete: %v",
    "管理员账号初始化未完成: %v"
  ],
  "e.74b6d213d243": [
    "Permission synchronization incomplete: %v",
    "权限同步未完成: %v"
  ],
  "e.6c2899d8f501": [
    "Device ownership and status cannot be specified",
    "不能指定设备归属或状态"
  ],
  "e.f7bb1748ec1e": [
    "Device added",
    "设备已添加"
  ],
  "e.449ee80d2263": [
    "MAC, ownership and status cannot be changed",
    "不能修改 MAC、归属或状态"
  ],
  "e.0a7684920170": [
    "Device updated",
    "设备已更新"
  ],
  "e.507b4da76f2f": [
    "Device unbound",
    "设备已解绑"
  ],
  "e.69ffa0add155": [
    "Discovered device models are declared by firmware and cannot be changed manually",
    "自动发现设备型号由固件声明，不能手动修改"
  ],
  "e.9613d5708c95": [
    "Invalid or reserved username",
    "用户名格式不正确或为保留账号"
  ],
  "e.dc994e342a79": [
    "Username must contain 3–32 characters",
    "用户名长度须为 3–32 个字符"
  ],
  "e.fb3a60f71b0b": [
    "Registration is closed",
    "注册功能已关闭"
  ],
  "e.132431225954": [
    "Email verification code is incorrect or expired",
    "邮箱验证码错误或已过期"
  ],
  "e.0bf253bee02b": [
    "Registered. Sign in to add devices.",
    "注册成功，请登录后添加设备"
  ],
  "e.815349ee7216": [
    "This registration mode does not require email verification",
    "当前注册模式不需要邮箱验证"
  ],
  "e.4e992d96f947": [
    "Invalid email address",
    "邮箱格式不正确"
  ],
  "e.a2bec2867f2e": [
    "Could not send email. Try again later.",
    "邮件发送失败，请稍后重试"
  ],
  "e.aa3f3413dfdd": [
    "Verification code sent. Valid for 5 minutes.",
    "验证码已发送，5 分钟内有效"
  ],
  "e.66ba1c71fe55": [
    "Verification succeeded but registration failed. Request a new code.",
    "验证码已通过，但注册失败；请重新获取验证码"
  ],
  "e.2c5882fc7b7b": [
    "Page number is out of range",
    "页码超出范围"
  ],
  "e.e8cbd0e96486": [
    "Email query is too long",
    "邮箱查询过长"
  ],
  "e.3bb42a1e90f0": [
    "Invalid status",
    "状态不正确"
  ],
  "e.69499cf86fc1": [
    "MQTT account verification code",
    "MQTT 用户注册验证码"
  ],
  "e.ab00888baac7": [
    "Your verification code is: %s\n\nValid for 5 minutes. Do not share this code.",
    "您的验证码为：%s\n\n有效期 5 分钟，请勿泄露。"
  ]
};

Object.assign(messages,{
 'backup.invalid_path':['Unsupported configuration endpoint','不支持的配置接口'],
 'backup.lan_required':['A device web management password is required; routed and VPN network paths are supported.','需要设备网页管理密码；支持路由网络和 VPN 访问。'],
 'backup.device_changed':['Device changed; reconnect and retry.','设备已切换，请重新连接后重试。'],
"hub.setupHelp":["The hub uses the device WebUI password and sign-in session.", "中枢使用设备 WebUI 管理密码和登录会话。"],
"hub.securityHelp":["Set or change the management password in Device settings. It also protects hub management.", "在设备设置中设置或修改管理密码，该密码同时保护中枢管理页面。"],
"hub.remoteFiles":["Open the device's own page to transfer firmware or configuration files.", "请打开设备自身的页面传输固件或配置文件。"],
"hub.manage":["Hub management", "中枢管理"],
"hub.connected":["Hub connected", "中枢已连接"],
"hub.disconnected":["Hub disconnected", "中枢未连接"],
"hub.thisDevice":["This hub", "本机中枢"],
"hub.passwordLength":["8–63 characters", "8–63 个字符"],
"hub.localHelp":["Open this DAIKIN hub to configure devices, forwarding, Bemfa and HomeKit. It uses the device WebUI password and sign-in session.", "打开此大金中枢管理设备、转发、巴法和 HomeKit，使用设备 WebUI 管理密码和登录会话。"],
"hub.provision.host":["Device MQTT Host", "设备 MQTT Host"],
"hub.provision.help":["Open the target device’s MQTT settings and enter the local broker details below using TMCP (v2). Save there, then add its MAC in Device management.", "打开目标设备的 MQTT 设置，按以下信息填写本地 Broker，协议选择 TMCP（v2）。在设备上保存后，再到设备管理添加其 MAC。"],
"hub.provision.passwordHelp":["Enter this hub account’s MQTT password on the target device. It starts as the local account password; a separate MQTT password can be set in Account security.", "在目标设备上填写此中枢账户的 MQTT 密码。默认与本地账户密码相同，也可在账号安全中独立修改 MQTT 密码。"],
"hub.lan.title":["LAN devices", "局域网设备"],
"hub.lan.help":["Local devices are discovered with mDNS and communicate over UDP. Home Assistant MQTT access requires an external broker. Discovered devices are not registered or paired until you choose an action.", "本地设备通过 mDNS 发现并经 UDP 通信。Home Assistant 的 MQTT 接入需要配置外部 Broker。发现的设备不会自动登记或配对，需由你明确操作。"],
"hub.lan.unavailable":["LAN discovery is not ready. Check that the hub and devices are on the same network.", "局域网发现尚未就绪，请检查中枢与设备是否在同一网络。"],
"hub.lan.empty":["No compatible devices were found.", "未发现兼容设备。"],
"hub.lan.discoveryOnly":["Discovery only reports devices on the local network. It does not grant access.", "发现结果仅显示局域网设备，不会授予访问权限。"],
"hub.lan.discovered":["Discovered", "已发现"],
"hub.lan.registered":["Registered, not paired", "已登记，未配对"],
"hub.lan.paired":["Paired", "已配对"],
"hub.lan.offline":["Offline", "离线"],
"hub.lan.incompatible":["Incompatible", "不兼容"],
"hub.lan.pair":["Pair device", "配对设备"],
"hub.lan.unpair":["Unpair", "取消配对"],
"hub.lan.remove":["Remove registration", "移除登记"],
"hub.lan.pairTitle":["Pair this device", "配对此设备"],
"hub.lan.pairConfirm":["Pair {peer} with this hub using its device WebUI password?", "使用设备 WebUI 密码将 {peer} 与此中枢配对？"],
"hub.lan.devicePassword":["Device WebUI password", "设备 WebUI 密码"],
"hub.lan.passwordHelp":["Leave blank if the device has no WebUI password.", "设备未设置 WebUI 密码时留空。"],
"hub.lan.pairing":["Pairing request accepted. Waiting for the device…", "配对请求已接受，正在等待设备响应……"],
"hub.lan.pairSuccess":["Device paired.", "设备已配对。"],
"hub.lan.pairTimeout":["No pairing result arrived. Refresh the device status before retrying.", "未收到配对结果，请刷新设备状态后再重试。"],
"hub.lan.confirmUnpair":["Unpair {peer} from this hub?", "取消 {peer} 与此中枢的配对？"],
"hub.lan.confirmRemove":["Remove the registration for {peer}?", "移除 {peer} 的登记？"],
"hub.lan.unpaired":["Device unpaired.", "设备已取消配对。"],
"hub.lan.removed":["Device registration removed.", "设备登记已移除。"],
"hub.lan.code.offline":["The device is currently offline.", "设备当前离线。"],
"hub.lan.code.not_registered":["Pairing will register this device first.", "配对前会先登记此设备。"],
"hub.lan.code.auth_required":["Device authentication is required.", "需要设备认证。"],
"hub.lan.code.route_changed":["The network route changed. Refresh discovery and retry.", "网络路由已变化，请刷新发现结果后重试。"],
"hub.lan.code.ready":["Ready", "就绪"],
"hub.deviceSettings":["Device settings", "设备设置"],
"hub.username":["Username", "用户名"],
"hub.password":["Local account password", "本地账户密码"],
"hub.devicePassword":["Device WebUI password", "设备 WebUI 密码"],
"hub.devicePasswordHelp":["If a device WebUI password is already set, enter it to verify setup. Otherwise leave blank.", "若设备已设置 WebUI 密码，请输入以验证；尚未设置则留空。"],
"hub.create":["Create local account", "创建本地账户"],
"language.label":["Language", "语言"],
"auth.copyright":["Copyright © Phicomm Community", "版权所有 © Phicomm Community"],
"language.auto":["Automatic", "跟随浏览器"],
"language.chinese":["简体中文", "简体中文"],
"language.english":["English", "English"],
"state.unknown":["Unknown", "未知"],
"state.on":["On", "开启"],
"state.off":["Off", "关闭"],
"task.empty":["Task {number} (disabled)", "任务 {number}（未启用）"],
"device.led":["💡 LED", "💡 指示灯"],
"admin.grantConfirm":["Grant administrator permission to {username}?", "授予 {username} 管理权限？"],
"admin.revokeConfirm":["Revoke administrator permission from {username}?", "撤销 {username} 的管理权限？"],
"admin.removeUserConfirm":["Delete account {username} and revoke all its device permissions?", "删除账号 {username} 及其所有设备权限？"],
"admin.removeDeviceConfirm":["Unbind device {mac} and revoke its permissions?", "解绑设备 {mac} 并撤销权限？"],
"demo.banner":["Platform demo · Simulated data · No MQTT connection · Refresh to reset", "管理平台交互演示 · 模拟数据 · 不连接 MQTT · 刷新重置"],
"demo.openPlatform":["Open the management platform ↗", "打开正式管理平台 ↗"],
"demo.networkBlocked":["Real network requests are disabled in the demo", "演示禁止真实网络请求"],
"hub.saving":["Saving…", "保存中…"],
"hub.services":["Hub services", "中枢服务"],
"hub.servicesHelp":["HomeKit and upstream forwarding", "HomeKit 与上游转发"],
"hub.home.help":["Add devices on this hub to Apple Home.", "将中枢内的设备添加到 Apple 家庭。"],
"hub.home.refresh":["Refresh status", "刷新状态"],
"hub.home.status.loading":["Loading…", "加载中…"],
"hub.home.status.disabled":["Disabled", "已停用"],
"hub.home.status.ready":["Ready to pair", "已就绪，等待配对"],
"hub.home.status.paired":["Paired", "已配对"],
"hub.home.status.unavailable":["Unavailable", "暂不可用"],
"hub.home.status.restarting":["Restarting", "重启中"],
"hub.home.devices":["Devices shared: {count}", "共享设备：{count} 台"],
"hub.home.enabled":["Enable HomeKit", "启用 HomeKit"],
"hub.home.restartHelp":["Changing this setting restarts the hub and briefly disconnects its devices.", "修改此设置会重启中枢，设备会短暂断线。"],
"hub.home.apply":["Apply and restart", "应用并重启"],
"hub.home.restartingHelp":["Accepted. The hub is restarting and will disconnect briefly. Its status will refresh automatically; sign in again if requested.", "操作已接受，中枢正在重启并将短暂断线。状态会自动刷新；如登录失效，请重新登录。"],
"hub.home.sessionExpired":["The hub session has expired. Sign in again to check HomeKit.", "中枢登录已失效，请重新登录查看 HomeKit。"],
"hub.home.signIn":["Sign in again", "重新登录"],
"hub.home.pair":["Add to Apple Home", "添加到 Apple 家庭"],
"hub.home.pairHelp":["Connect your iPhone or iPad to the same local network as this hub. In Home, choose Add Accessory and scan this QR code, or enter the pairing code.", "将 iPhone 或 iPad 与中枢连接到同一局域网。在“家庭”中选择“添加配件”，扫描二维码或手动输入配对码。"],
"hub.home.pairCode":["Pairing code", "配对码"],
"hub.home.qrAlt":["HomeKit pairing QR code", "HomeKit 配对二维码"],
"hub.home.qrFailed":["The QR code could not be displayed. Enter the pairing code manually.", "二维码显示失败，请手动输入配对码。"],
"hub.home.noDevices":["Add devices in Devices to share them with Apple Home.", "在“设备管理”中添加设备，即可共享给 Apple 家庭。"],
"hub.home.pairedTitle":["Connected to Apple Home", "已连接 Apple 家庭"],
"hub.home.pairedHelp":["Use the Home app to view and control this hub’s devices.", "可在“家庭”App 中查看和控制中枢内的设备。"],
"hub.home.reset":["Reset pairing", "重置配对"],
"hub.home.resetHelp":["Use this when moving the hub to another home or pairing it again.", "更换家庭或需要重新配对时使用。"],
"hub.home.resetTitle":["Reset HomeKit pairing?", "重置 HomeKit 配对？"],
"hub.home.resetConfirm":["This removes all Apple Home pairings from this hub and restarts it. Remove IoTCloud Hub from the Home app before adding it again.", "此操作将移除中枢的所有 Apple 家庭配对并重启。重新添加前，请先在“家庭”App 中移除 IoTCloud Hub。"],
"hub.home.resetApply":["Reset pairing and restart", "重置配对并重启"],
"hub.home.cancel":["Cancel", "取消"],
"hub.home.notReady":["HomeKit is not ready. Refresh the status shortly.", "HomeKit 尚未就绪，请稍后刷新状态。"],
"hub.home.connectionFailed":["Could not reach the hub. Check the connection and refresh the status.", "无法连接中枢，请检查连接后刷新状态。"],
"hub.home.changeUnconfirmed":["The change could not be confirmed. If the hub restarted, wait for it to reconnect and sign in again to check.", "暂未确认操作结果。如中枢已重启，请等待恢复连接后重新登录确认。"],
"hub.home.error.storage_error":["HomeKit could not read or save its settings. Restart the hub and try again.", "HomeKit 无法读取或保存配置，请重启中枢后重试。"],
"hub.home.error.identity_changed":["Reset pairing to add this hub to Apple Home again.", "请重置配对后，重新将中枢添加到 Apple 家庭。"],
"hub.home.error.invalid_params":["Check the devices configured on this hub, then restart it.", "请检查中枢内的设备配置，然后重启中枢。"],
"hub.bridge":["Upstream forwarding", "上游转发"],
"hub.bridgeHelp":["Forward selected hub data to an upstream MQTT service.", "将选定的中枢数据转发到上游 MQTT 服务。"],
"hub.reload":["Reload", "重新加载"],
"hub.saved":["Upstream forwarding settings saved.", "上游转发设置已保存。"],
"hub.forwardEnabled":["Enable forwarding", "启用转发"],
"hub.upstreamHost":["Upstream MQTT host", "上游 MQTT 地址"],
"hub.port":["Port", "端口"],
"hub.upstreamPassword":["Upstream MQTT password", "上游 MQTT 密码"],
"hub.keepPassword":["Leave blank to keep the saved password", "留空保留已保存的密码"],
"hub.routesHelp":["Up to 8 exact topic routes. Commands cannot be retained; retained input is disabled by default.", "最多 8 条精确主题映射。命令不能保留，默认不接收保留消息。"],
"hub.direction":["Direction", "方向"],
"hub.out":["Local → upstream", "本地 → 上游"],
"hub.in":["Upstream → local", "上游 → 本地"],
"hub.localTopic":["Local topic", "本地主题"],
"hub.remoteTopic":["Upstream topic", "上游主题"],
"hub.retain":["Forward as retained when applicable", "按映射保留消息"],
"hub.allowRetained":["Allow retained input", "接收上游保留消息"],
"hub.remove":["Remove", "删除"],
"hub.addRoute":["Add route", "添加映射"],
"hub.save":["Save", "保存"],
"hub.loginHelp":["Sign in with this device's management password.", "使用此设备的管理密码登录。"],
"hub.error.unauthorized":["Enter the device management password.", "请输入设备管理密码。"],
"hub.error.invalid_params":["Check the fields, limits and topic mappings.", "请检查字段、数量限制和主题映射。"],
"hub.error.set_web_password_first":["Could not verify setup. Enter the device WebUI password if one is already set.", "无法验证初始化操作。若设备已设置 WebUI 密码，请输入验证。"],
"hub.error.hub_capacity":["The hub has reached its device limit.", "已达到中枢设备数量限制。"],
"hub.error.hub_already_configured":["The local account already exists. Sign in instead.", "本地账户已存在，请登录。"],
"hub.error.hub_rate_limited":["Too many attempts. Try again in 30 seconds.", "尝试次数过多，请在 30 秒后重试。"],
"hub.error.storage_error":["Settings could not be saved. Please retry.", "配置保存失败，请重试。"],
"hub.error.busy":["The hub is busy. Try again shortly.", "中枢繁忙，请稍后重试。"],
"hub.error.conflict":["This device already exists. Refresh the list.", "设备已存在，请刷新列表。"],
"verification.interrupted":["Email delivery may have been interrupted. Request a new verification code.", "发送过程可能被中断，无法确认邮件服务器是否接受；请重新获取验证码"],
"verification.delivery_failed":["The mail server could not send the message. Check the SMTP logs.", "邮件服务器发送失败，请检查 SMTP 日志"],
});

export default messages;

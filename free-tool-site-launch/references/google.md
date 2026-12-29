# Google 搜索、统计和广告操作手册

[主流程](workflow.md) · [发布执行单](../assets/release-template.md) · [隐私与协议](privacy-and-terms.md)

每次进入后台先核对登录身份、产品、站点、资源和操作授权。菜单名称可能因语言与账号状态变化，按下方目标和官方说明定位。不要为新站直接复制旧项目的 G-、ca-pub-、DNS 验证值或广告位 ID。

|系统|主要问题|完成证据|不能据此断言|
|---|---|---|---|
|Search Console|Google 能否读取并索引页面|资源已验证、地图已读取、抽查 URL 索引状态|提交就会收录或获得排名|
|GA4|哪些获准统计的访问完成核心操作|事件载荷、DebugView、实时报告与关键事件|所有访问都被统计或下载已写入磁盘|
|AdSense|站点是否获准并实际展示广告|站点状态、授权卖方状态、同意测试和展示报告|域名已验证就可展示广告，或展示必有收入|

## A　Search Console

### A1 建站时验证所有权

1. 打开 [Search Console](https://search.google.com/search-console/welcome)，先查是否已有资源。能管理 DNS 时选网域资源，输入根域如 `example.com`，不带 https、路径或通配符。没有 DNS 权限可选完整网址前缀如 `https://example.com/`，记录其覆盖范围。
2. 网域方式复制 Google 给出的 TXT。到实际权威 DNS 的区域新增记录，Cloudflare 根域通常填 @。保留已有 TXT 和邮件配置。用 `dig +short TXT example.com` 对照值，回后台点验证。验证通过后保留记录。网址前缀方式可按后台提示将 meta 放入静态首页 head，检查实际源代码和重定向。
3. 记录资源、负责人、验证方式和时间。失败先查域名拼写、权威 DNS、TTL、缓存、资源前缀与标签是否被构建覆盖。不要靠删除其他记录排错。[验证所有权](https://support.google.com/webmasters/answer/9008080?hl=en)

### A2 正式站放行和提交

在全新浏览器、无登录状态查看真实响应和页面。命令中的域名只作示例，替换后再运行。

```sh
ORIGIN=https://example.com
curl -fsS "$ORIGIN/robots.txt"
curl -fsS "$ORIGIN/sitemap.xml" | head -c 1000
curl -sS -D - "$ORIGIN/" -o /dev/null
curl -sS -D - "$ORIGIN/not-a-real-page-sop-check/" -o /dev/null
curl -sS -L -o /dev/null -w '%{http_code} %{url_effective}\n' https://www.example.com/
```

- 确认地图返回 XML 而非 SPA 首页或挑战页。页面 200，源代码和响应头均无意外 noindex。核对抓取许可、可见正文、绝对 canonical、语言回链、404 和备用域跳转。完整地图用 XML 解析器比较 loc 集合与审批表，不能只对数量。
- 选择正确资源 → 站点地图 → 添加新站点地图 → 按输入框提示填完整地址或剩余路径 → 提交。记录完整 URL、提交时间、最后读取日期、状态和已发现网页数。**Success 只表示地图已被处理**。同一地址内容更新通常无需反复提交，迁址、读取异常或重大变更时复核。[站点地图报告](https://support.google.com/webmasters/answer/7451001?hl=en)
- 在“网址检查”粘贴规范 URL。首次覆盖首页、主工具、每种语言至少一页和一条预期 noindex 的反例。看已索引版本、Google 选择的规范页，再做实时测试。仅对需要优先发现的合格页点击“请求编入索引”。大量页面依靠内链与地图。记录结果，未出现确认就标未知。[抓取请求](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
- 后续到“网页编入索引”和“效果”按国家、语言路径、设备、查询及品牌词查看。已收录数以对应报告或 URL 检查为准。实时测试通过、site 查询和 GA4 访问量都不能替代它。

|异常|排查顺序|
|---|---|
|地图无法读取或发现 0 页|资源范围 → 实际 GET → CDN/WAF 挑战 → XML 和命名空间 → 是否误发预览构建|
|被 noindex 排除|先比对计划，预期排除的不用修。误排再检查 meta、X-Robots-Tag、缓存与构建白名单|
|已抓取但未收录|看渲染内容、重复模板、主要语言、规范网址、内部链接与工具是否真能用，修复后抽查|
|Google 选择另一规范页|对照重定向、站内链接、参数、canonical、hreflang、XML 和不同语言的主体内容|
|已收录低点击|按查询看排名、展示量与意图。优先修正标题、示例和用户能得到的结果，保留修改前基线|

## B　GA4

1. 在 [Analytics](https://analytics.google.com/) 的管理页选对组织和账号，新建或复用本站属性。确认时区、币种、行业、规模与业务目标。创建 Web 数据流，填正式 HTTPS 域。记录属性、流和衡量 ID。预览使用测试属性或拦截请求。[创建说明](https://support.google.com/analytics/answer/14183469)
2. 网站只装一套负责该流的标签。GTM 与直接 gtag 不重复初始化。工具站建议基础同意模式，未选择或拒绝时不加载分析标签。分析开启不自动批准广告。分别核实 analytics_storage、ad_storage、ad_user_data 和 ad_personalization。Consent Mode 传递选择，本身不替用户取得同意。[同意配置](https://developers.google.com/tag-platform/security/guides/consent)
3. 普通多页站可保留自动 PV。SPA 或混合站若手动上报，将 send_page_view 设为 false，核查数据流增强型衡量的历史变化、搜索、表单、下载和出站事件，关闭冲突或不需要的功能。先确认同流其他页面是否依赖它们。首个获准页面计一次，每次真实路由切换再计一次。输入、预览重绘和开弹窗不产生 PV。[SPA 衡量](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications)
4. 只允许低基数字段，使用规范路径、固定标题和已知来源枚举。禁止姓名、邮件、文件名、自由输入、搜索词、用户作品、完整来源路径和未知参数。检查 Google 自动添加字段和重定向是否泄露。推广 UTM 不得含个人信息。若先清掉参数，须验证来源实际被识别，否则记录未知。[Google PII 规则](https://support.google.com/analytics/answer/6366371?hl=en)
5. 注册确需分析的事件级维度，例如 page_id、ui_lang、entry。将代表有效使用的事件标为[关键事件](https://support.google.com/analytics/answer/13128484?hl=en)，不要把所有点击都标为转化。可在产品关联中关联对应 Search Console 资源。
6. 先在隔离环境捕获请求。再以获准的调试设备在 [DebugView](https://support.google.com/analytics/answer/7201382?hl=en) 和实时报告确认事件先后、来源、字段和去重。排查浏览器拦截、域名条件、CSP、错误数据流和权限。测试用户拒绝时没有数据是预期行为。

|事件示例|何时触发|不得混算|
|---|---|---|
|page_view / tool_view|页面可见、路由完成；后者限工具页|虚拟 PV 与广告展示|
|copy_success / copy_manual|自动复制成功 / 显示手动复制提示|手动提示不代表成功|
|artwork_download|图片编码成功并触发下载请求，发送前复核授权|生成失败、取消或是否保存到设备|
|自有来源统计|另行授权后，按已定义的来源和事件枚举计数|不能与 GA4 会话相加|

## C　AdSense

### C1 何时申请

[官方资格说明](https://support.google.com/adsense/answer/9724?hl=en)未给出适用于所有普通网站的统一最低日访客数、文章数或收录数。不要把内部流量目标写成 Google 的准入门槛。申请时看资格、站点可访问性、内容质量与政策。**网站接受审核和团队决定何时开始投广告，可以分开。**

- 核实申请人年龄、所在地区、收款主体、网站控制权和是否已有适用发布商账号。优先使用现有合规账号添加站点。实名、地址、税务和付款信息由有权人员在后台按提示处理，不抄入项目。
- 以陌生访客身份从首页走到结果。每个候选页有原创说明、可复现示例、限制和真实功能。移除占位、断链、无授权资源、误导按钮、堆词和仅有导航或空输出的广告位。审查覆盖全站，noindex 不豁免平台政策。[审核准备](https://support.google.com/adsense/answer/7299563?hl=en) · [发布商政策](https://support.google.com/adsense/answer/10502938?hl=en)
- 完成隐私披露、许可、有效联系、同意机制以及广告关闭方案。检查广告是否可能读取用户生成的敏感内容；含个人资料、私人作品或不受控输出的页面默认不投。确认托管、CSP 和地区规则。

### C2 加站、验证、提交

1. 登录 [AdSense](https://www.google.com/adsense/) → 网站或首页添加网站 → 填正确主域 → 保存。确认账号和域名，避免重复添加。GSC 验证不代替 AdSense 关联。
2. 按“关联网站”实际提供的方法选择代码片段、ads.txt 或 meta。希望审核时先不展示广告且可选 meta 时，优先用后台原文写入静态 head，发布后在源代码校验。若选择脚本，按要求部署到相应页面，核对同意和自动广告配置。审核器和用户看到相同的公开内容。[关联说明](https://support.google.com/adsense/answer/7584263?hl=en)
3. 从账号复制 ads.txt 授权卖方记录到主域根目录，保留其他有效卖方。核对 `https://example.com/ads.txt` 在未登录时返回 200 纯文本、正确的 pub- 编号，没有 HTML 回退、挑战或错误域。ads.txt 是推荐实践，选作验证方式时按该流程完成。不能用 G- 或广告单元编号替代发布商号。[ads.txt 指南](https://support.google.com/adsense/answer/12171612?hl=en)
4. 回到后台完成验证，按提示选择隐私消息设置、请求审核。记录提交时间与状态。只看到“已验证”时继续检查是否还有 Request review 或账号待办。审核中不重复送审。状态不明先查网站列表、政策中心和通知。
5. “需要处理”时保存原因，按全站检查 → 修复 → 正式域复验 → 申请复审执行。站点 Ready 后仍要检查账号限制、卖方授权、同意和广告位置。保存证据，不承诺审核时间。[未就绪排查](https://support.google.com/adsense/answer/12176698?hl=en)

### C3 广告启用与停用

- 先走隐私和消息设置。向欧洲经济区、英国、瑞士用户提供个性化广告时，按 [Google CMP 要求](https://support.google.com/adsense/answer/13554116?hl=en)使用经认证且集成 IAB TCF 的 CMP。非个性化广告不自动免除同意义务。按用户所在地和适用法规评估其余地区、退出机制与儿童限制，不能仅按界面语言判断。未验证地区先关闭广告。
- 初期建议只给少量有实质内容的页面开放一个手动响应式广告位。放在说明内容之间或结果操作区之外，留出尺寸与间距。小屏和软键盘出现时仍不能贴近复制、下载、语言、上传或下一步按钮。禁止诱导、伪装下载、自点、购买无效流量或用脚本反复刷新。[广告位置](https://support.google.com/adsense/answer/1346295?hl=en) · [计划政策](https://support.google.com/adsense/answer/48182?hl=en)
- 仅在满足“生产环境、站点获批、允许页面、地区与同意条件通过、广告开关打开”时发请求。平台自动广告另查排除设置。关闭开关后验证脚本、自动广告和 SPA 旧插槽都停止。检测无库存、拦截、CMP 故障、页面切换和下载时的体验。只用预览或测试桩验证，绝不点自己的广告。
- 获批后无展示时逐项查站点、账号、政策、ads.txt、CMP 信号、CSP、广告位宽度、脚本错误、拦截和库存。若误触、转化下降或布局偏移，先关涉事广告位再排查。不要调整用户隐私选择来提高填充率。

## D　复盘

|时间|负责人要回答的问题|记录|
|---|---|---|
|上线当天至 24 小时|主域、核心动作、错误率、地图、同意、GA4、广告状态各自正常吗|实际结果、异常 URL、回滚决定、负责人|
|第 7 天|哪些词有展现？入口是否带来有效使用？哪些页面未被抓取？|GSC 查询×页面，GA4 来源×落地页×语言×设备，分开看授权样本|
|第 28 天|是否扩语言、补内容或调整广告位？|索引覆盖、搜索点击、有效会话率、真实用户性能、广告报告和投诉，与同口径基线比较|

有效会话率可定义为“完成至少一次指定动作的获准统计会话数 ÷ 同范围获准统计工具会话数”。Page RPM 使用 AdSense 同一报表中的估算收入 ÷ 页面浏览量 × 1000。不要用 GA4 虚拟 PV 替换其分母。无数据标未知，分母为零时不报比率。推广先查渠道准入、历史重复和用户授权，再保留原帖、目标链接、费用及存活证据。

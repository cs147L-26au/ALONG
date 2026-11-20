# ALONG 临时修改记录

> 2026-11-20 已从 CS 147/A8 移入仓库 `docs/temp-app-modifications.md`，作为团队共同进度记录。Supabase 方案见 [supabase-setup-plan.md](supabase-setup-plan.md)。文中历史电脑绝对路径及 A8 验证材料用于追溯；这些本地截图/测试日志未随本文件搬入 repo，队友不能依赖这些本地路径打开材料。当前规则以每项最新记录为准。

## 修改总览

点击修改号码可跳转到详细记录。`in-progress` 也包括代码已实现、但仍待 iPhone 实机验收或修正的项目；后续状态变化时同步更新本表。

| 修改号码 | 问题 | 状态 |
| --- | --- | --- |
| [001](#change-001) | 随机推荐短诗、支持主动换诗 | `unresolved` · 尚未实现 |
| [002](#change-002) | 恢复 Home 布局与暂未实现入口 | `in-progress` · 已实现，待实机验收 |
| [003](#change-003) | Edit time 使用分钟／秒滚轮 | `in-progress` · 已实现，待实机验收 |
| [004](#change-004) | 场景放大、伙伴放置与背景控制 | `unresolved` · 尚未实现 |
| [005](#change-005) | Activity settings 与选项 | `in-progress` · 已按 015 更新，待实机验收 |
| [006](#change-006) | Mute 独立控制声音 | `in-progress` · 已按 015 更新，待实机验收 |
| [007](#change-007) | 伙伴字幕及提示推进 | `in-progress` · 已按 015 更新，待实机验收 |
| [008](#change-008) | Continue、提前离开及奖励去重 | `resolved` · 用户已验收 |
| [009](#change-009) | 字体 fine tune 与电脑实时调试 | `unresolved` · 按用户要求暂缓 |
| [010](#change-010) | 其他页面布局、图标与素材对齐 | `resolved` · 用户已验收 |
| [011](#change-011) | 推荐页导航同排、标题在下 | `resolved` · 用户已验收 |
| [012](#change-012) | Home 伙伴切换滑动动画 | `in-progress` · 已实现；017 遮挡问题待修 |
| [013](#change-013) | Edit time 改用 bottom sheet | `unresolved` · 已记录，尚未实现 |
| [014](#change-014) | 伙伴语音包与真实播放 | `in-progress` · 已接入，待 iPhone 试听验收 |
| [015](#change-015) | 四按钮控制栏，移除 Quiet／字幕 checkbox | `in-progress` · 已实现，待实机验收 |
| [016](#change-016) | Friends、9 位伙伴详情与熟悉度；解锁暂缓 | `in-progress` · 已实现，待实机验收 |
| [017](#change-017) | 修复伙伴滑动中的前后遮挡 | `unresolved` · 待复现与修复 |
| [018](#change-018) | paw 前景层级与拖动同步 | `in-progress` · 已修同步拖动，待实机验收 |
| [019](#change-019) | 统一能量描述高度，防止滑条上下跳动 | `resolved` · 用户已验收 |
| [020](#change-020) | Captions On / Off 新图标 | `in-progress` · 已批准并接入，待实机验收 |
| [021](#change-021) | Captions Off 时隐藏按需提示按钮 | `unresolved` · 待用户确认 |
| [022](#change-022) | 小幅减少完成／停止页中心留白 | `unresolved` · 已记录，未实施 |
| [023](#change-023) | 考虑全 app 背景音乐 BGM | `unresolved` · 待讨论方案 |
| [024](#change-024) | 按钮文案统一表达下一步动作或当前状态 | `unresolved` · 待确认 |
| [025](#change-025) | 关闭 Library／History 的侧滑返回 | `unresolved` · 后续修复 |
| [026](#change-026) | 熟悉度说明采用 bullets／弹窗 | `unresolved` · 待确认 |

创建日期 2026-11-19。

本文件供后续修改 app 时参考。修改项按首次提出日期升序排列，同日按提出顺序编号。仅将用户已确认的修改方案写入本文件。新增方案需要先在聊天中供用户审阅。

状态定义如下。

- `unresolved` 已确认需求，尚未开始实现或尚未验收通过。
- `in-progress` 正在实现或验证。
- `resolved` 实现完成并完成相应验证，记录验收结果。

## 已确认的整体约束

- 2026-11-20 最新授权：修正 018 连续跟手；实施 016 列表、9 位伙伴详情与熟悉度循环，解锁暂缓；008、010、011、019 经用户验收标记 resolved。020 仅生成预览待批准，021 待确认，022 仅记录。

- 2026-11-20，用户授权按 018 → 019 → 015 顺序实施；代码与浏览器验证现已完成，实机验收待确认。其他待办不因本次授权自动开始。
- 2026-11-19，用户确认 002–010 可以写入本文件，先后授权实现 002–003、005–007。本轮再授权实现 008、010–012；001、004、009 继续暂缓。013 bottom sheet 本轮先记录，014 本轮检查素材，等待用户补齐后再接入音频。
- 实际 app 仓库位于 `/Users/haorangao/Desktop/Stanford/CS 147L/ALONG`；本文件现位于 ALONG/docs，供团队后续实现参考；历史原位置为 CS 147/A8。
- 行为与视觉以当前运行的 Figma 原型为准。Slides 用于补充 task flow、设计意图与素材，发生冲突时不覆盖当前原型。
- Figma design：<https://www.figma.com/design/TMWUATmc7UnVC3Wdv5RoK1/ALONG?node-id=0-1>。
- Figma prototype：<https://www.figma.com/proto/TMWUATmc7UnVC3Wdv5RoK1/ALONG?node-id=2256-3&starting-point-node-id=2256%3A3>。
- 已审阅 slides：`/Users/haorangao/Desktop/Stanford/CS 147/A8/temp1-CS147 Assignment8.pdf`，共 79 页，包含 appendix task flows、颜色、字体、组件及素材页。
- 尽最大可能忠实复原原型，包括字体、字重、行高、icons、images、文案、留白、比例、层级和交互。不擅自改设计，不使用近似素材替代原始素材。
- Invite、My day 继续暂缓；Friends 已于 2026-11-19 批准将实施方案记入 016，本次未改 app。Friends 后续按 016 替换占位入口，保留熟悉度与本地数据；不加入 unlock demo，计分保持 Low +5 / Medium +8 / High +10。
- 2026-11-20 用户补充 `assets/voices/` 并授权实施 014。伙伴语音现已接入；此前“语音暂缓／缺素材”的实现记录保留为历史，当前范围以 014 最新记录为准。
- 009 字体集中调试与 fine tune 已按用户最新要求暂缓，待主要 feature 完成后再进行；届时采用电脑修改配置、浏览器预览、iPhone Fast Refresh，不建设 app 内字号滑块。保留系统字体缩放支持。
- 已完成浏览器查看设计、试玩主要活动流程、阅读代码及 390×844 Expo Web 页面比较。Figma 权限于本次实现时恢复，已成功取得当前 code layer 的源码资源列表及 Home 截图；实际尺寸再与运行原型的 DOM/CSS 核对。源码资源链接读取仍存在工具兼容问题，未取得的参数不假称已完整导出。
- 以下涉及文件为预计位置，不要求为实现新增特定文件。实现前重新检查仓库及原型，保留队友已有改动，不合并未获授权的 PR。

<a id="change-001"></a>

## 001 随机推荐适合短暂阅读的诗歌

- 提出日期 2026-11-19。
- 状态 `unresolved`。
- 用户已同意调整诗歌推荐机制，当前阶段仅记录方案。
- 适用仓库 `/Users/haorangao/Desktop/Stanford/CS 147L/ALONG`。
- 适用活动 `Read a little page`，活动 ID 为 `read`，属于 Medium energy。
- 入口为 Home → Library → Medium → Read a little page → Find something to read。也可从推荐列表进入该活动。

### 当前行为和问题

`src/services/poetry.ts` 固定请求 PoetryDB 中 William Wordsworth 的 `I Wandered Lonely As a Cloud`。用户每次点击 `Find something to read` 都会得到同一首诗。

`src/screens/SetupScreen.tsx` 在活动 ID 为 `read` 时展示 `src/components/ReadingCard.tsx`。该组件当前支持加载、成功、失败重试、取消和关闭阅读。

固定内容可以重复测试，但反复请求同一首诗无法提供用户期待的新阅读内容。

### 确认的修改方向

1. 用户主动点击 `Find something to read` 后，为用户随机推荐一首短诗。
2. 成功加载后展示诗名、作者、正文及来源，并提供 `Try another poem` 入口，让用户主动换诗。
3. 阅读过程中保持当前诗歌稳定，用户决定何时更换内容。
4. 避免连续两次推荐同一首诗。若候选内容不足，应有确定的回退行为。
5. 优先从团队挑选的小范围候选诗歌中随机推荐，篇幅适合短暂阅读，语气符合 ALONG 温和陪伴的定位。候选名单、题材和长度标准需要在实现前确定。
6. 继续通过真实外部 API 获取内容并更新 UI，满足 CS 147L 的外部 API 要求。候选清单可以记录诗名与作者，正文通过 API 加载。

### 实现时需要处理的状态

- 首次加载显示 loading 状态。
- 换诗时避免旧请求较晚返回而覆盖新选择。
- 连续点击时避免重复并发请求和无意义的重复抽选。
- 网络错误时提供重试。若用户正在换诗，保留已成功加载的诗歌，以便继续阅读。
- 离开页面或取消时停止未完成请求。
- 诗歌服务不可用时，用户仍能使用自己的阅读材料并开始活动。
- 现有诗歌加载逻辑测试应随新的选择机制调整，不能继续只接受固定的一首诗。

### 涉及文件

- `src/services/poetry.ts`，候选选择、API 请求与响应验证。
- `src/components/ReadingCard.tsx`，首次推荐、换诗、loading 和失败状态。
- `tests/poetry.test.ts`，候选诗歌、避免连续重复、有效响应、失败与取消等行为。
- 如需要候选名单，沿用项目的数据组织方式。具体位置在实现时决定。

### 验收方式

- 第一次点击能展示有效诗歌及其作者与来源。
- 有多个候选时，点击 `Try another poem` 能显示另一首，连续结果不重复。
- 诗歌不会在阅读过程中自动切换。
- 失败、重试、取消、离开页面、快速连续点击均保持状态一致。
- 不影响活动时长、开始活动、计时、收藏、熟悉度或历史记录。
- 在 iPhone Expo Go 中检查上述交互，并核对现有相关测试。

### 尚待具体确定

- 候选诗歌名单及长度标准。
- 是否跨页面或跨 app 重启记住上一首。当前用户仅确认避免连续重复，没有指定持久化范围。
- `Try another poem` 的精确位置和样式需跟随既有 Figma 设计，若原型没有该入口，先向用户展示方案再定稿。

### 实现与验收记录

尚未实现。

<a id="change-002"></a>

## 002 恢复 Home 原始布局及暂未实现入口

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `in-progress`。

### 当前差异

- 当前 Home 有原型中没有的可见大标题 `What would you like to do today?`。
- 场景固定约 300 高，伙伴沿一排分布，当前选中伙伴没有按原型居中放大到前景。
- 当前入口是宽大的 `Choose activities` 加 Library/History 两个按钮；原型为三个紧凑插画入口。
- 当前顶部显示数字熟悉度徽章，原型对应位置为 Friends 入口。

### 已确认方案

1. 恢复原型的 logo、Friends 入口、场景、伙伴选择器、三个入口及各自的比例和间距；移除额外大标题。
2. 三个入口为 `Activities`、`Invite [当前伙伴]`、`My day`。Activities 继续进入现有活动推荐流程。
3. 选择 Sleepy/Rabbit/Tabby 时，更新前景伙伴、伙伴名称、Invite 标签及对应入口插画；以原型为准处理其他两位伙伴的位置和大小。
4. Invite、My day、Friends 暂不进入完整流程，点击显示 `Function not implemented yet. Come back later!` 弹窗，并可正常关闭。
5. 保留现有熟悉度存储与累计，不因 Home 去除数字徽章而删除记录逻辑。
6. 复用已有伙伴、logo、Activities/Invite/My day 插画；不重新生成或重绘。

### 涉及文件

- `src/screens/HomeScreen.tsx`。
- `src/theme/assets.ts` 中现有 `companionAssets` 和 `navigationAssets`。
- 如需共用场景能力，与 004 协调，避免 Home 和活动场景互相覆盖状态。

### 验收

- 三个伙伴均可切换，文字、插画与选中状态一致。
- 三个入口及 Friends 在小屏幕中保持原型布局；Activities 正常进入推荐页。
- 三个暂未实现入口均给出可关闭反馈，不误跳转、不影响熟悉度。
- 同尺寸截图核对场景高度、前后景伙伴、标题和入口位置。

### 实现与验收记录

2026-11-19，本地代码实现完成，浏览器验收及三平台打包通过；状态保留 `in-progress`，等待实际 iPhone 布局确认后再标记 resolved。

- 修改 `src/screens/HomeScreen.tsx`，恢复紧凑 header、Friends、较高场景、前后景伙伴、选择器及三张入口卡片。移除额外提问标题与 Home 数字熟悉度徽章，未改动熟悉度数据逻辑。
- 伙伴的中心点、比例和触摸范围参考运行原型；修复前景透明图片区域遮挡后方伙伴的问题。直接点选及左右箭头均可切换，Invite 名称和三张入口插画同步更新。
- 修复背景在 React Native Web 中因图片原始宽度而错误裁切的问题，按原图 700×1244 元数据复原 cover 和 center 59% 定位。
- Invite、My day、Friends 使用可关闭的跨平台 Modal，显示已确认的暂未实现文案；不使用在 web 上无效的 Alert.alert。
- Home 相机及放大图标保留视觉位置，当前也显示暂未实现反馈。004 的实际放大、位置拖动、背景切换等行为没有提前实施。
- 为 Home 的 650/550 字重，从原始 Inter/Lora 导出 `Inter-HomeAction.ttf`、`Lora-HomeCompanion.ttf`，注册到现有字体加载流程。修改 `src/theme/assets.ts`、`src/app/_layout.tsx`，并在 `docs/assets.md` 记录来源与许可证；未调整其他页面字体角色。
- 浏览器通过 390×844 与 320×640 检查，修复小屏 header 溢出；三位伙伴直接点击、箭头切换、Activities 跳转和三个占位入口均通过。
- 最终浏览器页面无 error 日志；原始资源映射均存在且非空。TypeScript、现有 26 项测试、git diff --check，以及 iOS/Android Hermes 和 Web export 均通过。
- 预览截图：`A8/verification-002-003/home.jpg`。本次截图是浏览器预览，不是 iPhone 实机截图。
- 尚待 iPhone 检查安全区域、字体和点击体验；本地模拟器 GUI 不可用，未声称完成实机验收。
- 尚未 commit/push；改动保留在 ALONG 的 main 工作区，基准提交为 `11c55113d5dbb134a38ce8086a102b0599d2c736`。

<a id="change-003"></a>

## 003 所有 Edit time 使用统一时间滚轮

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `in-progress`。

### 当前差异

`src/components/DurationEditor.tsx` 使用分钟与秒的数字 TextInput，标题为 `Activity duration`，没有明确的 Cancel 按钮。用户要求把所有编辑时长的输入替换为滚轮。

### 已确认方案

1. 沿用共用时间编辑组件，使当前所有 Edit time 入口使用同一行为和校验。
2. 底部弹层标题、颜色、布局参考原型的 `Edit time`；分钟和秒改用滚轮。原型运行版目前是选择框，滚轮属于用户明确提出的改动。
3. 时长有效范围为 15 秒至 60 分钟；60 分钟只允许 00 秒，不得保存 0 秒或超范围值。
4. 保留 `No timer`、`Save time`、`Cancel`；滚动只修改草稿，Save 才更新活动时长，Cancel/关闭则丢弃草稿。
5. 再次打开时显示已保存值；切换 No timer 时保留最近有效时长，方便切回计时模式。
6. iPhone 使用适合触摸的滚轮，浏览器使用具有相同数值与约束的选择控件，方便电脑预览；不再需要弹出数字键盘。
7. 暂缓的 Invite 页面不提前建设；以后接入时复用此组件。

### 实现注意

- 滚轮选型在实现前核查 Expo Go 支持情况，不为此强制切换 development build。
- 校验沿用 domain 层时长约束。处理分钟变化后秒数失效、滚动尚未停止就点击 Save、重复打开以及无计时切换。
- 不引入允许用户看到无效时间却静默保存为另一时间的行为；通过可选范围或明确反馈保持数值一致。
- 滚轮可访问名称分别为 Minutes/Seconds；保留可读的当前值与禁用状态。

### 涉及文件与验收

- `src/components/DurationEditor.tsx`、`src/screens/SetupScreen.tsx` 及所有实际调用点；必要时复用 `src/domain/session.ts` 的校验。
- 检查 00:15、01:00、59:59、60:00、无计时、Save、Cancel、关闭再打开，以及实际 iPhone 滚动操作。
- 修改不会提前开始活动、重置其他设置或影响原有计时规则。

### 实现与验收记录

2026-11-19，本地代码实现完成；状态保留 `in-progress`，等待 iPhone 原生滚轮手势及 VoiceOver 验收。

- 重写 `src/components/DurationEditor.tsx`，新增 `src/components/DurationWheel.tsx` 和 `.web.tsx`。唯一的当前调用点仍为 SetupScreen，所有现有 Edit time 入口均使用该共用编辑器。
- 原生端采用 React Native ScrollView 五行吸附滚轮，44 点步长；支持分钟/秒、边界限制、adjustable 语义与增减操作，不增加原生依赖或变更 app.json/eas.json。
- Web 使用对应的原生 select 控件，选项和校验与原生滚轮相同；浏览器截图中的下拉控件不是 iPhone 的最终外观。
- 00 分钟只提供 15–59 秒；60 分钟只提供 00 秒；其他分钟提供 00–59 秒。分钟变化同步更新秒轮可选范围和可见值。
- 滚动只更新草稿，Save 才回传。Cancel、关闭按钮及系统关闭不保存；No timer 禁用两列并保留最近有效时长。使用函数式状态更新，避免两列同时产生事件时覆盖彼此的新值。
- 浏览器验证通过：00:15、59:59、60:00、Save、Cancel、关闭按钮、重复打开、无计时禁用与恢复旧时长。
- 已验证将 00:15 保存后 Start together，活动显示 0:15；暂停后仍为 0:15，提前 Finish 显示 No points added，熟悉度维持 0。
- TypeScript、现有 26 项测试、git diff --check，以及 iOS/Android Hermes 和 Web export 均通过。打包成功不等于已完成 iPhone 手势测试。
- 浏览器弹层截图：`A8/verification-002-003/edit-time-browser.jpg`。
- iPhone 待验收：慢拖/快速甩动吸附、滚动未结束时 Save、00/60 分钟边界、No timer 过程中停轮、Cancel 后重开，以及 VoiceOver 调整。
- 尚未 commit/push。001 的诗歌服务和 004–010 的其他功能均未修改。

<a id="change-004"></a>

## 004 恢复场景放大、伙伴位置交互及背景控制

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `unresolved`。

### 当前差异与基准

`src/components/ActivityScene.tsx` 为固定高度背景加静态伙伴，缺少放大、拖动/点击放置、字幕覆盖和背景控制。当前 Figma 的放大是页面内扩大场景，不是新的系统全屏页面。用户确认以运行原型为准，故本项默认恢复页面内放大。

### 已确认方案

1. 恢复原型场景右下角的放大/收起入口，放大后场景接近屏幕高度，其他控件按原型留在页面流程中。
2. 放大和收起不新建活动，不重置计时、暂停状态、字幕进度或伙伴位置。
3. 恢复伙伴拖动、点击场景放置和原型对应的操作提示。
4. 使用相对坐标保存伙伴位置，依据场景实际尺寸转换；约束在有效范围内，避免尺寸变化后伙伴消失或跳位。
5. 恢复原型已有照片背景与关闭背景的表现及入口，复用仓库 room/outside 素材。
6. 当前按原型的模拟场景实现，不额外建设真实 AR 或相机权限流程。
7. 若以后改为隐藏全部控件的系统全屏，应另行明确需求，不能将其视为已批准的原型复原。

### 涉及文件与验收

- `src/components/ActivityScene.tsx`、`src/screens/HomeScreen.tsx`、`src/screens/SetupScreen.tsx`、`src/screens/SessionScreen.tsx`，以及相应场景状态。
- 检查普通/放大尺寸、边缘拖动、点击放置、照片/无背景、字幕层和控制按钮的点击区域。
- 放大前后计时连续；暂停状态不变；位置能正确恢复。三个伙伴和不同活动素材均正确且保持比例。

### 实现与验收记录

尚未实现。

<a id="change-005"></a>

## 005 实现 Activity settings 及全部当前原型选项

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `in-progress`。

### 当前差异与用户裁定

当前活动页没有完整 Activity settings。Slides 的 Low/Medium/High speech frequency 与运行原型不同；用户明确选择运行原型的 `Occasional / On request / Quiet`。

### 已确认方案

| 设置 | 行为 |
| --- | --- |
| Time left | 显示剩余时间，不改变活动截止时间。 |
| Elapsed | 显示已经进行的时间，不重置活动。 |
| Hide | 隐藏时间显示，后台逻辑继续计时。 |
| Add 1 min | 增加当前活动一分钟，保留已进行时间和当前暂停/运行状态。 |
| Occasional | 按当前原型节奏自动给出伙伴提示。 |
| On request | 点击 Ask for a prompt 才显示下一条提示。 |
| Quiet | 关闭伙伴语音和字幕。 |
| Show captions | 在允许提示的模式下独立控制字幕可见性。 |
| Activity guide | 按原型展开/收起当前活动的说明。 |

### 状态与边界

- Hide 和 No timer 不同：前者仍有活动截止时间，后者没有倒计时终点。
- 已试玩验证：暂停状态下 Add 1 min 会增加剩余时间并继续保持暂停。
- 设置不能因展开/收起面板、放大场景或 React 重新渲染而重置。
- 语音暂缓，仍需正确建立设置与字幕、Mute 的状态关系，不假装已存在实际语音播放。
- 字段默认值、选项顺序、辅助文案、跨不同活动是否记忆偏好，以及无计时模式的控件可用性，在实现时再次核对运行原型；不凭旧 slides 推断。
- Add 1 min 的时长边界及与 003 校验的关系也应核对原型，不静默截断或意外结束活动。

### 涉及文件与验收

- `src/screens/SessionScreen.tsx`、`src/state/AlongProvider.tsx`、`src/domain/session.ts`，必要时拆出共用设置组件。
- 检查三种时间显示、运行/暂停时加一分钟、计时和无计时、三种提示模式、字幕开关、guide，以及展开场景后状态保持。
- 对真实的计时状态转换补充必要测试，不通过只改展示文本假实现加时。

### 实现与验收记录

2026-11-19 已实现，状态保留 `in-progress`，等待 iPhone 实机验收。

- 新增 `ActivitySettings.tsx`：可折叠设置面板、Time left / Elapsed / Hide、Add 1 min、Occasional / On request / Quiet、Show captions，以及可独立展开的 Activity guide（材料、步骤及已有外链）。选项符号使用从当前原型提取的原始 SVG 路径，未引入新图标风格。
- `session.ts` 保存真实计时和提示状态；切换时间显示不重置活动，加时保留已进行时间及暂停/运行状态。完整一分钟不能超过一小时上限：59:59 再加一分钟会提示上限，仍为 59:59；到期活动不会被加时意外恢复。
- 无计时活动显示 No timer，并不提供 Timer display / Add 1 min。Hide 显示 Timer hidden，活动本身仍继续计时。
- `AlongProvider.tsx` 使用单独的本地偏好键保存时间显示、提示模式、字幕和静音。刷新及下次新活动沿用选择；损坏或缺失的偏好回退到默认值（Time left、Occasional、字幕开启、未静音），保留既有个人资料存储。
- 浏览器已验证暂停加时、三种时间显示、三种提示模式、字幕开关、guide、59:59 上限、无计时和跨刷新/活动的偏好恢复。补充选中、展开、禁用等可访问状态。
- 相关计时/提示/偏好测试共 41 项通过（本次新增 15 项）；TypeScript 与 iOS / Android / Web 导出通过，`git diff --check` 通过。导出验证不等于已在 iPhone 上安装并实测。
- 截图：`A8/verification-005-007/activity-settings.jpg`（390×844 浏览器视口，页面滚动至设置位置）。004 场景全屏尚未实施，因此全屏组合验收留待后续。

<a id="change-006"></a>

## 006 增加 Mute 并与字幕独立控制

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `in-progress`。

### 已确认方案

1. 活动页恢复原型的 `Pause / Finish / Mute` 三个控制，暂停后 Pause 对应切换 Resume。
2. 使用仓库已有的 sound-on/sound-off 及其他原始按钮素材，匹配大小、位置和选中状态。
3. Mute 只控制声音，字幕保持可见；取消静音只影响后续语音，不重新播放先前提示。
4. Show captions 独立于 Mute；Quiet 关闭伙伴语音与字幕，不能将 Quiet 和 Mute 当成同一个开关。
5. 当前先实现按钮、可访问标签、图标、状态及设置之间的关系。音频包和真实播放暂缓，不生成音频、不显示不真实的播放成功反馈。
6. 暂停时保留绿色 `Activity paused` 提示，即使静音、关闭字幕或 Quiet 也不能将该活动状态提示隐藏。

### 涉及文件与验收

- `src/screens/SessionScreen.tsx`、相应活动设置状态、`src/theme/assets.ts`。
- 检查 Mute/Unmute 文案与图标、静音时字幕仍显示、关闭字幕后静音状态仍独立，以及暂停/恢复不改变用户设置。
- 不因点击 Mute 触发暂停、结束或改变剩余时间。

### 实现与验收记录

2026-11-19 已实现，状态保留 `in-progress`，等待 iPhone 实机验收。

- `SessionScreen.tsx` 恢复 Pause / Resume、Finish、Mute / Unmute 三个控制，使用仓库现有按钮 PNG 素材。静音状态和图标随点击更新，同时提供选中状态及可访问标签。
- 静音只更新独立的 muted 偏好，不暂停活动、不改时间、不关闭字幕。Show captions 关闭后再取消静音，也不会把字幕重新打开。Quiet 隐藏伙伴提示，但保留用户的静音及字幕偏好。
- 暂停时绿色 Activity paused 提示独立显示，即使 Quiet 或字幕关闭仍保留。
- 浏览器已验证静音时字幕仍显示、字幕关闭后取消静音仍不显示、暂停/恢复不重置偏好，以及刷新/新活动恢复静音状态；相关测试与三平台导出已通过（见 005）。
- 这里只实现声音控制的界面和状态。语音包、音频播放器及真实静音效果仍按用户要求暂缓，不能把当前按钮状态视为已完成声音播放。

<a id="change-007"></a>

## 007 恢复 companion captions 与提示推进机制

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `in-progress`。

### 当前差异

当前 SessionScreen 将一段静态 ready 文案放在场景下方。运行原型的伙伴提示位于场景内，并受提示模式、字幕开关和活动状态影响。

### 已确认方案

1. 在场景内部恢复字幕覆盖层，按原型对齐位置、宽度、背景、圆角、字体与层级。
2. 使用原型现有的活动提示文案与顺序，不自行改写、补写或用通用句子替换所有活动。
3. Occasional 按运行原型的节奏推进。试玩中原型说明为两条提示之间约一分钟，不采用旧 slides 的 High/Medium/Low 间隔。
4. 暂停时停止自动推进；恢复后延续正确进度，不在后台暂停期间批量跳过提示。
5. On request 显示 `Ask for a prompt`，点击后推进一条；暂停时禁用。全部提示显示后使用原型的 `All prompts shared` 状态，不擅自无限循环。
6. Quiet 隐藏伙伴字幕，Show captions 单独决定其他提示模式下的字幕可见性，Mute 不隐藏字幕。
7. 场景放大/收起后保留当前提示与进度；字幕不阻挡必要的场景或控制操作。
8. 活动暂停状态、操作提示、guide 与伙伴字幕分别处理，防止开关字幕时隐藏其他必要反馈。

### 涉及文件与验收

- `src/components/ActivityScene.tsx`、`src/screens/SessionScreen.tsx`、活动提示数据及相应状态。
- 实现前从当前原型取得完整文案；未取得的内容不能标记为已复原。
- 验证自动推进、按需推进、提示耗尽、暂停、Quiet、字幕关闭、静音及放大场景的组合。
- 字幕功能可独立于音频完成，不能以语音包尚未实现为由延后字幕。

### 实现与验收记录

2026-11-19 已实现，状态保留 `in-progress`，等待 iPhone 实机验收。

- 已读取当前 Figma 运行原型的代码，提取全部 18 个活动各 3 条、合计 54 条原始提示及其顺序，保存到 `src/data/companionPrompts.ts`；未改写或用通用文案替换。
- 新增 `SessionCaptions.tsx`，将伙伴提示放回 ActivityScene 场景内，恢复 “{Companion} says”、字幕卡片、原型字体角色及 Ask for a prompt / All prompts shared。ActivityScene 支持覆盖层及响应式高度。
- Occasional 首条可立即出现，之后按 60 秒实际活动时间推进；暂停不累计提示等待时间，恢复延续进度，提示耗尽不循环。On request 只由点击推进，暂停时禁用，全部提示共享后显示禁用的 All prompts shared。
- Quiet 隐藏伙伴字幕和按需按钮；Show captions 独立控制字幕可见性；Mute 不隐藏字幕。绿色暂停状态及活动说明独立于伙伴字幕。
- 浏览器已验证按需逐条推进、第三条后耗尽、暂停时禁用、Quiet、字幕与静音组合，以及新活动正确取得对应原始文案。自动推进及暂停/恢复时间边界另有领域测试覆盖。
- 41 项测试、TypeScript、iOS / Android / Web 导出及 diff 检查通过；测试活动提前结束后熟悉度保持 0。浏览器未发现应用自身错误；该验证不替代 iPhone 实机验收。
- 截图：`A8/verification-005-007/session-paused.jpg`（浏览器截图，页面有滚动，非原生设备截图）。语音仍暂缓；004 全屏尚未实现，对应组合验证留待后续。

<a id="change-008"></a>

## 008 实现 Continue a little longer 并对齐完成与提前结束流程

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `resolved`（2026-11-20 用户实机检查后确认良好）。

### 当前差异与已验证行为

- 当前 ResultScreen 只有回首页和再选活动，缺少 Continue；完成插画、熟悉度展示和提前结束文案也与原型不同。
- 试玩原型：15 秒活动完成后点击 Continue，回到相同活动，剩余时间 1:00，Elapsed 仍保留 0:15，即延长结束时间而不是清空进度。
- 现有 `src/domain/profile.ts` 的 `recordCompletion` 和 creditedSessionIds 已有按 session ID 防止重复奖励的基础。

### 已确认方案

1. 完成页恢复 `Back to home / Choose another / Continue a little longer` 三个入口，以及原型的通用完成插画和紧凑奖励提示。
2. Continue 延续同一次活动并增加一分钟，不新建会再次获得奖励的 session；保留伙伴、场景位置、设置及已进行时间。
3. 延长活动结束后不再次加熟悉度，不重复生成历史条目；完成页不能误导用户以为又获得一次奖励。
4. 在 domain/provider 层增加完成后继续的真实状态转换，复用已有去重逻辑；不能仅从 Result 跳回 Session 却留下 completed 状态。
5. 防止连续点击、重复导航或定时器结算与点击同时发生时创建多个继续活动或重复计分。
6. 提前结束页对齐 `Activity stopped`、`We can stop here.`、`0 points added`、对应通用休息插画及按钮布局。
7. Finish、Back、Home 在未完成活动中统一采用原型的提前离开确认，显示准确剩余时间、提前退出积分结果以及 `Back to activity / Leave early`。

### 边界与兼容性

- 已经获得奖励的活动在继续阶段提前离开，不能撤销原先奖励，也不能新增一次奖励。
- 保留旧 AsyncStorage 数据和已有历史/熟悉度，不通过清空存储来回避兼容性。
- 无计时活动完成后继续、连续多次延长、延长上限及继续后第二次结果页的精确呈现，应在实现时核对原型；未验证细节不能自行当作已确定规则。
- 使用当前活动原始计时逻辑，维持 app 进入后台时暂停的既有行为，除非有另行批准的原型差异。

### 涉及文件与验收

- `src/screens/ResultScreen.tsx`、`src/screens/SessionScreen.tsx`、`src/domain/session.ts`、`src/state/AlongProvider.tsx`、`src/domain/profile.ts`。
- 检查正常完成、继续一分钟、暂停后继续、再次完成、继续后提前离开、重复点击，以及奖励与历史均只记一次。
- 对延长状态、计时和奖励去重补充必要测试；在实际页面检查返回导航和已完成状态不会相互冲突。

### 实现与验收记录

2026-11-19 已实现并完成代码及浏览器验证；状态保留 `in-progress`，等待 iPhone 实机验收。

- `continueSession` 只允许完成状态继续，沿用同一 session ID、已进行时间、伙伴、当前提示进度及设置。计时活动延长原来的截止时间 60 秒；无计时活动继续保持无计时。重复点击正在进行的活动不再加时。一小时上限不能容纳完整一分钟时，保留完成状态并给出原型的上限说明。
- Provider 通过同一个会话引用串行转换状态，继续阶段再次完成仍使用现有 `recordCompletion` 去重，不新增奖励或历史。此前已保存的资料、收藏与熟悉度存储不清空、不迁移。
- Result 恢复 Back to home / Choose another activity / Continue a little longer。仅首次完成展示奖励；继续后再次完成不重复显示 +points。Sleepy 完成使用从当前原型保存的原始 `sleepy-cheer.png`，其他伙伴及提前结束使用原型的伙伴本体素材；read/collage 保留原型专用结束文案，其余不自行添加通用长句。
- Finish / Back / Home 共用提前离开确认，显示当前剩余时间；Hide 时使用“timer hasn’t ended yet”，无计时不虚构剩余时间。按钮为 Back to activity / Leave early（无计时为 Leave activity）。取消后恢复进入弹窗前的运行/暂停状态；确认后统一进入 Activity stopped、We can stop here.、0 points added。已获奖励的继续阶段提前结束不撤销原奖励。
- 浏览器验证：15 秒正常完成获得一次 +5；Continue 后剩余 1:00、Elapsed 仍为 0:15；再次完成不展示第二次奖励；再次继续后从 Back/Finish 离开，显示 0 points added；Home 弹窗取消后保持原先暂停。无计时 Finish 正常完成、Continue 后仍为 No timer，下一次 Finish 不重复展示奖励，无计时 Home 确认离开正确。
- 新增 8 项真实状态转换测试：时间/ID/设置/提示进度保留、重复点击、连续多次继续、序列化资料后去重、继续后提前结束、无计时、一小时边界、暂停恢复及非法状态。全套 49 项通过，TypeScript 和 iOS / Android / Web 导出通过。
- 截图：`A8/verification-008-012/complete.jpg`、`stopped.jpg`、`history-completed.jpg`。浏览器有完成流程的测试历史，未清空原有存储；这些测试数据不等同于 iPhone 本地资料。
- 当前场景没有实现 004 的拖动/全屏，因此位置保持及全屏组合的实机验收留待 004；本轮不假称已完成这些功能。

2026-11-20 用户验收：本项良好，标记 resolved。此前待实机验收说明保留为历史记录。

<a id="change-009"></a>

## 009 按文字角色复原字体并建立电脑实时调试方式

用户更新（2026-11-19）：已确认此前字体异常放大主要源于手机系统字体设置过大；恢复普通系统字号后显示正常。009 延后到主要功能完成后再 fine tune。本次不实施集中字体调试工具、不批量调整字号、不全局关闭系统字体缩放。此前 002 已完成的 Home 字体匹配保留。

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `unresolved`。

### 当前问题与参考值

显得过大同时涉及字号、行高、额外标题、padding 和布局高度，不对所有文字统一缩小。现有正文 16/24 和辅助文字 14/21 已较接近参考。

| 文字角色 | 当前代码或问题 | 当前原型测量/参考 |
| --- | --- | --- |
| 通用大标题 | Lora 32，行高 40 | 页面标题 Lora 28，行高约 34.16，weight 400 |
| 活动卡片标题 | 19，行高 26 | Lora 18，行高约 22.5，weight 500 |
| Suggestions | 当前角色与布局需要对齐 | Lora 20，行高 26，weight 400 |
| Home 伙伴名称 | 当前使用普通正文样式 | Lora 21，行高约 24.78，weight 550 |
| Home 伙伴选择说明 | 当前为 small | Inter 14，行高约 16.8，weight 500 |
| Home 入口文字 | 当前按钮结构不同 | Inter 15，行高 18，weight 650 |
| Your energy | 当前附加大标题 | Inter 14，行高约 19.6 |
| 能量描述 | 当前另置大块区域 | Inter 16，行高约 22.4，weight 600 |
| 正文 | Inter 16，行高 24 | 基本一致，按具体页面核对 |

以上为浏览器运行原型中的 CSS 角色值，不意味着已取得所有 Figma 图层数据，也不要求机械地将 CSS 单位当作所有手机的物理像素。Slides 的旧样式和设计文件中的 legacy text styles 不自动覆盖当前运行页面。

### 已确认方案

1. 保留原始 Inter/Lora 字体文件，集中定义各语义角色的 fontSize、lineHeight 和字重，包括页面标题、活动名称、伙伴名称、按钮、正文、字幕、辅助文字和计时器。
2. 各组件引用共同配置，避免继续分散写相同数字；允许确有设计依据的页面特例。
3. 用户在电脑编辑配置数字，Expo Web 立即预览同一套组件；iPhone Expo Go 连接同一 Metro，通过 Fast Refresh 同步查看。
4. 不建设 app 内字号滑块或开发者字体面板，不为了此需求迁移到 Expo Snack。
5. 连同导航高度、卡片 padding、区块间距、宽度和多余标题一起修复，避免靠缩字掩盖布局问题。
6. 保持文字可访问性和系统字体缩放支持，不为截图一致而全局关闭字体缩放。
7. 浏览器用于快速迭代，iPhone 作为最终主要设备验证；特别检查 Lora/Inter 字重、换行与行高在两种渲染器中的差异。

### 涉及文件与验收

- `src/components/ui.tsx`、`src/theme/theme.ts`，可按现有结构增加集中的 typography 配置；各页面和 ActivityCard 等实际调用点。
- 同尺寸对照 Home、推荐、Library、History、Setup、Session 和 Result；不只验证一个标题。
- 改动一个角色数值后，相关组件在浏览器与 iPhone 均更新；不应重置活动状态或丢失存储数据。
- 检查较长活动名称、字幕、多行按钮及系统较大字体下的截断/重叠。

### 实现与验收记录

尚未实现。

<a id="change-010"></a>

## 010 对齐其他页面布局、图标与素材细节

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `resolved`（2026-11-20 用户实机检查后确认良好）。

### 已确认方案

| 页面/组件 | 当前差异 | 修改方向 |
| --- | --- | --- |
| 活动推荐导航 | Header 与 History/Library 分成多行、空间过大 | 恢复紧凑 Back/Library/History/Home 导航，页面标题独立按原型放置。 |
| 能量区域 | 附加大号问题标题，描述与留白占据过多高度 | 恢复 Your energy、当前能量描述和三档标签的原始层级与间距。 |
| 能量滑条 | 有色轨道、paw thumb 尺寸与原型不同 | 对齐中性轨道、三档位置和原始 paw 素材及有效触摸区域。 |
| Suggestions 操作 | Refresh/Undo 为卡片之后的大按钮 | 恢复 Suggestions 旁的紧凑控件；保留已有刷新、撤销逻辑。 |
| Library | Low/Medium/High/All 四个 tab | 恢复 Show activities 下拉筛选，保留正确过滤和活动数据。 |
| History | Saved/Recently done 互斥 tab | 恢复同页 Saved 和 Recently done 两个区块，保留收藏和完成记录。 |
| 收藏图标 | 通用 paw | 使用原型带爪印的书签图标及对应选中/未选中状态。 |
| 通用 icons | ui.tsx 部分为自行绘制的 SVG 近似图案 | 逐个核对、复用或准确导出原始静态素材，不使用近似重绘替代。 |
| Setup/其他页面 | 时间行、按钮、scene、guide 的大小与排列存在差异 | 与 003/004/009 协调，恢复当前原型的层级和布局。 |
| 全局视觉 | 部分边框、圆角、色值、留白与插画占比不同 | 按页面对照修正，不采用统一缩放全部元素的方式。 |

### 素材与范围约束

- 仓库已包含三个伙伴、18 个活动及大部分导航素材、room/outside 图片和字体。先检查已有精确素材，再处理确实缺失的导出。
- 不将原型截图作为整个页面或组件的实现；使用真实布局与独立素材，保持交互可用。
- 核对资源文件、实际引用位置、比例、透明边距和渲染尺寸，避免同名但内容/角色不同的图片被误用。
- 当前 18 项默认活动不因试玩原型中的用户自定义记录而擅自增删；Invite/custom activities 当前暂缓。
- Slides 参考色为 Paper #F7F1E3、Card #FFFBF2、Forest #35452F、Action #405439、Muted #625947、Brown #634830、Sage #85936A、Light #E4E8D5、Danger #823D27；使用时仍逐项与运行原型核对，不按变量名称误判已有色值。

### 涉及文件与验收

- `src/screens/DiscoverScreen.tsx`、`LibraryScreen.tsx`、`HistoryScreen.tsx`、`SetupScreen.tsx`、`src/components/ActivityCard.tsx`、`src/components/ui.tsx`、主题与资源映射。
- 检查筛选、收藏/取消收藏、Saved/Recently done 同页展示、空状态、Refresh/Undo 和所有导航入口。
- 对三个伙伴及 18 个活动检查正确插画、文字、布局、比例和点击目标，不额外实施暂缓功能。

### 实现与验收记录

2026-11-19 已实施主要页面与组件对齐，状态保留 `in-progress`，等待 iPhone 实机与后续视觉精调。

- 推荐页使用独立的 DiscoveryNavigation：Back / Library / History / Home 同排，标题置于下面；Your energy 和当前描述恢复紧凑层级；Suggestions 的 Refresh / Undo 放回标题旁边，已有刷新和撤销算法保留。具体导航要求同时记入 011。
- 能量滑条使用中性轨道、48px 圆形底和仓库原始 paw 素材。Native 继续使用已安装的社区 Slider 承接手势，并用独立视觉层显示爪印；Web 使用真正的 range input，支持拖动和键盘，避免已安装 Slider Web 实现把 thumb 固定缩成 20px。没有新增依赖。
- Library 改为 Show activities 下拉筛选：默认沿用当前能量，Low/Medium/High 各 6 项，All activities 共 18 项；保留原活动集，未擅自添加原型里的 custom activity。
- History 同页展示 Saved 和 Recently done。每个区块先展示 2 项，更多项可展开/收起；分别保留原型空状态。收藏、取消收藏、最近完成排序及既有记录继续可用。
- ActivityCard 对齐卡片圆角、边框、间距、场景插画占比、时间图标和带爪印的书签状态；Library/History 使用紧凑卡片及混合能量信息。DiscoverySymbol 保留当前原型的完整原始 SVG 定义，不使用通用 paw 代替书签。
- Setup 调整 Duration / Edit time 行、原始 Start 素材、收藏图标、guide 图标及场景占比；继续使用 003 的时间滚轮，不实施 013 的 bottom sheet。通用 Page 只增加可选 header/contentStyle，其他页面标题布局不被统一搬动。
- 浏览器验证：刷新后 Undo 恢复原来 3 项；键盘选择能量会更新描述和建议；各档 Library 数量正确；3 项新收藏在 History 展开/收起正常，并已取消这些测试收藏；Saved 与 Recently done 同屏；Setup 开始流程可用。
- 320px 与 390px 视口检查通过，导航无重叠；390×844 截图：`A8/verification-008-012/discover.jpg`、`history.jpg`、`history-completed.jpg`。本地 121 处静态资源引用均存在且非空；三伙伴/18 活动资源映射保留。并非所有活动与伙伴组合都已逐项在 iPhone 上验收。
- Web 初次验证发现 `Image.resolveAssetSource` 在 Web 不可用，已改为直接用现有 Image 组件显示原始素材；修正、刷新后完成上述功能验证，后续没有新应用错误。
- 本轮未建设字体调试工具、未批量修改全局字号、未关闭系统文字缩放。页面内标题/卡片角色尺寸随 010 的布局对照实现；009 的集中字体 fine tune 继续暂缓。004 的全屏/拖动、真实相机、语音、Invite/My day/Friends 继续不在本轮范围内。

2026-11-20 用户验收：本项良好，标记 resolved。此前待实机验收说明保留为历史记录。

<a id="change-011"></a>

## 011 Choose an activity 的导航同排，标题置于下方

- 提出日期 2026-11-19。
- 状态 `resolved`（2026-11-20 用户实机检查后确认良好）。
- 2026-11-19 用户授权实现，本次开始修改。
- 用户再次明确当前推荐页的布局问题：标题出现在顶部，Library/History 被放到下一行，与 Figma 相反。
- 目标为顶部同一 header bar 内依次放置 Back、并排的 Library/History、Home；`Choose an activity` 标题单独放在这条导航下方，然后再显示能量选择和推荐内容。
- 本项是 010 中活动推荐导航要求的进一步确认，不另建设重复导航组件或重复入口；后续实施时同步更新 010 对应子项的记录。
- 预计涉及 `src/screens/DiscoverScreen.tsx`、`src/components/ui.tsx` 的 Page header 组合能力。不得为调整一个页面而移动其他页面标题。
- 验收：同排四个入口无重叠、遮挡或意外换行，Library/History 在 header 中均可使用；标题在下面；Back/Home 行为保持正确；小屏幕和正常 iPhone 字体设置下检查布局。

### 实现与验收记录

2026-11-19 已实现，状态保留 `in-progress`，等待 iPhone 实机验收。

- 已与 010 共用 `DiscoveryNavigation.tsx`，顶部只有一条导航：Back、Library、History、Home。Choose an activity 标题位于其下方，原来标题下的第二条工具栏已移除。
- Library / History 均可正常进入，返回保留能量与建议；Home 可回首页。Library / History 自己的顶部仅保留 Back / Home，标题同样在下面。
- 浏览器 320px 测量：Back 的横向范围 14–66，Library 71–156，History 162–249，Home 254–306，全部保持同排且无重叠；390px 也已验证。小屏使用 14px 导航侧边距，未移动其他页面的默认标题。

2026-11-20 用户验收：本项良好，标记 resolved。此前待实机验收说明保留为历史记录。

<a id="change-012"></a>

## 012 Home 切换伙伴时使用滑动位置过渡

- 提出日期 2026-11-19。
- 状态 `in-progress`。
- 2026-11-19 用户授权实现，本次开始修改。
- 当前 002 已恢复伙伴的位置、大小和选择，但切换时仍立即跳到新位置。用户要求复原 Figma 中的 sliding 动画。
- 点击伙伴或使用 Previous/Next 时，各伙伴应从当前位置平滑移动到新座位，同时平滑改变前后景大小，避免突然换图、跳位或将所有伙伴替换为淡入淡出。
- 沿用三个伙伴原始素材和 002 的相对座位坐标；伙伴名称、Invite 标签及入口插画应始终与选中伙伴一致。
- 运行原型先前测得位置和宽度过渡约 270ms、ease-in-out；实施前再次核对当前原型，使用 React Native 已有动画能力，不无故增加原生依赖。
- 连续快速切换时从当前动画位置接续到最新目标，不积累过期动画、不把最终选择回退成较早的一次点击。
- 保留选中伙伴的熟悉度和现有本地偏好存储。透明区域的触摸范围修复不能因动画失效；切换过程中不能长期挡住后方伙伴的点击。
- 尊重系统减少动态效果设置；该设置开启时可采用即时切换或更轻的过渡。正常模式下不应再直接跳切。
- 预计涉及 `src/screens/HomeScreen.tsx` 及必要的伙伴动画组件。
- 验收覆盖三个伙伴的直接点选、左右箭头、循环首尾、快速连点、小屏幕和动画结束后的点击区域；记录实际 iPhone 的平滑度。

### 实现与验收记录

2026-11-19 已实现，状态保留 `in-progress`，等待 iPhone 动画流畅度及减少动态效果设置实测。

- 新增 HomeCompanion，保留原始伙伴图片、002 的前后景座位坐标和透明区域触摸范围；每个伙伴维持稳定实例，位置和大小同时过渡。
- 使用已有 React Native Animated，270ms、ease-in-out；Native 使用 transform 的 native driver，Web 使用相同目标和节奏。切换中断时停止旧动画并从当前位置继续，不排队执行过期选择；名称、Invite 标签及入口素材跟随当前选中伙伴。
- 读取并监听系统 reduce motion：开启时直接到达目标位置，保留全部选择功能。未新增原生动画库。
- 浏览器观察到了动画中间态：Rabbit scale 从 0.59375 经 0.905841 继续到选中状态，位移同时变化，确认不是简单跳切。验证了直接选择、前后箭头、循环首尾、连续切换及最后选择一致；测试后恢复 Sleepy。
- 技术实现参考 React Native 官方 [Animated](https://reactnative.dev/docs/animated) 与 [AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)。实际 iPhone 的帧率、触摸及系统 Reduce Motion 组合尚待实测。

<a id="change-013"></a>

## 013 Edit time 改用 bottom sheet

- 提出日期 2026-11-19。
- 状态 `unresolved`（本次先记录）。
- TA 反馈：Edit time 打开时有暗绿色半透明背景随面板一起向上移动，视觉不美观。
- 后续尝试 React Native bottom sheet：遮罩固定覆盖屏幕，仅底部内容面板滑入；保留现有分钟/秒滚轮、No timer、校验和 Save/Cancel。
- 优先保证 iPhone 手势、底部安全区、滚轮与面板拖动不冲突；背景点击/下滑关闭不得意外保存。不要为了替换弹层重做时间选择逻辑。
- 实施前核对已有依赖和 Expo 兼容性，再决定使用已有 React Native 能力或适配当前项目的 bottom sheet 库；如需新增原生依赖，应明确 development build 是否需要重建。
- 验收：遮罩不随面板移动、打开关闭顺畅、滚轮正常、无计时/边界/取消不保存、较大系统字体与小屏不遮挡。

<a id="change-014"></a>

## 014 检查并补齐伙伴语音素材

- 提出日期 2026-11-19。
- 状态 `in-progress`（2026-11-20 素材核对与代码接入完成，待 iPhone 实机试听）。
- 检查范围：ALONG repo 内已追踪、未追踪及被忽略的常见音频文件，以及语音 manifest、资源映射与实际引用。
- 如未包含，明确告诉用户缺少哪些，由用户添加；不擅自生成替代音频或将 reference audio 当成正式语音包。
- 后续接入前应按 companion / activity / prompt 序号核对文案、文件完整性和格式，配合现有 Mute、Show captions、提示模式、暂停与后台状态。

### 2026-11-19 检查结果

- repo 内常见音频（mp3、wav、m4a、ogg、aac、flac、mp4、webm）共 0 个；也检查了未追踪和被忽略的文件（排除 node_modules / .git）。Git 已追踪清单中没有 voice/audio 文件，当前资源映射及代码也未接入音频播放器。
- 缺少 `assets/voices/manifest.json` 及整个 `assets/voices/` 语音目录。Figma 返回的源码资源清单明确包含 Rabbit、Sleepy 的 mp3，例如 `assets/voices/rabbit/water-0.mp3`、`water-1.mp3`、`water-2.mp3`（列表因工具数量上限不完整，不能据此假称已核对全部语音包，也未确认 Tabby 的完整音频）。
- Figma 还列出 `assets/gentle-tone.wav`，repo 中也没有。如果后续希望保留该提示音，可以一并添加。
- 用户可把 Figma 导出的整个 `assets/voices/` 原样放到 ALONG 的 `assets/voices/`；保留 manifest 和原始子目录、文件名、提示序号，避免只放几段 reference/sample。后续再核对 18 个活动各 3 条字幕与实际音频的对应关系、完成提示是否另有文件。
- CS 147 文件夹中的 `rabbit-reference.m4a` 在 app repo 外，而且是克隆参考音，不等同于可按活动播放的完整正式语音包。本轮没有复制该文件、生成替代语音或接入播放器。
- 状态保留 `in-progress`：素材检查已完成，等待用户添加正式语音资料；添加后再验收并实施音频播放。


### 2026-11-20 素材补齐与真实播放实现

- 用户在本次 side conversation 中确认已将下载素材放入 `assets/voices/`，授权检查后实施 014。本轮只处理音频接入，保留其他线程对页面、滑条与 Friends 的独立修改；未提交或推送 Git。
- Source of truth：当前 Figma 文件 `TMWUATmc7UnVC3Wdv5RoK1` 的 code node `2256:3` → Open code editor → Files → `assets/voices/`；根目录 `voice-player.js` 给出按 companion/activity/index 寻址的实际播放逻辑。下载后的 `assets/voices/manifest.json` 是逐文件文案、大小、SHA-256 与生成来源元数据的核对清单；来源信息为 manifest 自述，不据此推断是谁上传或在哪台电脑生成。
- 现有 Sleepy / Rabbit / Tabby 各 19 活动 × 3 段，共 **171 个 MP3**，全部文件大小、SHA-256 与 manifest 相符；逐一用系统解码器解码通过，均为单声道 24 kHz，时长与 manifest 在 0.15 秒容差内。没有重新生成、修改或替换用户音频。
- 当前 18 个活动对应 **162 段**，逐句与 `companionPrompts.ts` 核对一致，通过静态 `require()` 本地打包，不依赖运行时网络下载。额外 9 段 custom 素材保留在 repo，因自定义活动暂缓而不引用。缺语音的未来伙伴按字幕正常运行，不冒充已有声音。
- 新增 `expo-audio ~58.0.12`，接入当前 session 的 companion / activity / promptIndex；沿用原有提示推进：Occasional 首条及后续有效活动时间间隔、On request 手动下一条，不另设一套语音计时器。Figma 原播放脚本首条延迟约 4 秒，本轮未改已有 native 字幕推进来加入此延迟。
- Mute 立即停止当前声音；取消静音只影响后续提示，不补播。Captions On / Off 独立于音频；Pause 保留当前位置，Resume 继续当前片段。离开、完成、切换提示会释放播放器；回到前台保持暂停，用户主动 Resume 后继续。Continue 返回同一 session 时不会重播已处理的提示；异步旧播放器回调不会干扰新提示。
- 失败时保留计时／字幕，显示简短声音错误及 Retry voice；只在当前活动运行、未静音且前台时允许重试。正常播放不增加可见调试控件；Web 控制栏上有用于验证的 playback-state 数据属性。
- 播放配置支持 iOS 静音拨片下发声，不启用录音、麦克风授权或后台音频；配置导出确认没有新增麦克风／后台模式及 Android 音频前台服务权限。现有 development build 因新增原生库需要 rebuild；Expo Go 包含 expo-audio，可使用兼容 SDK 的 Expo Go 测试。本轮未触发 EAS／云端构建。

### 本轮改动文件（相对 ALONG repo）

- `package.json`、`package-lock.json`、`app.json`：SDK 匹配的音频依赖及仅播放配置。
- `src/data/voiceAssets.ts`：162 段本地素材的静态映射。
- `src/services/companionVoice.ts`：播放状态、提示去重及异步生命周期控制。
- `src/hooks/useCompanionVoice.ts`：Expo Audio、前后台与 session 联动。
- `src/state/AlongProvider.tsx`：当前 session 提示播放记录，不改变熟悉度或奖励。
- `src/screens/SessionScreen.tsx`：播放联动、失败提示和重试入口，保留其他线程已有四按钮布局。
- `tests/companion-voice.test.ts`、`tests/voice-assets.test.ts`：14 项新增行为与素材完整性检查。
- `docs/assets.md`：素材来源、目录、映射及 rebuild 说明。
- 用户提供的 `assets/voices/` 和 `assets/voices.zip` 保留原样，尚未 git add；zip 不作为应用音频引用。

### 验证与待验收

- 当次 TypeScript 检查和 **68 项测试全部通过**；iOS / Android Hermes 与 Web 导出通过。iOS、Android 导出元数据各包含 162 段 MP3。
- 浏览器真实播放器状态验证：Sleepy 首段播放、Captions Off 时继续有声音、Pause → paused、Resume → playing、Mute → skipped、取消静音及字幕切换不补播、请求下一段可播放，第三段后按钮耗尽。退出活动 0 分，不改变熟悉度。
- Rabbit／Tabby 的完整静态映射、SHA-256、解码和打包已检查；浏览器在切换 Rabbit 后连接中断，尚未完成两套声线逐个实际试听。不能把完整性检查当作听感验收。
- 待 iPhone：三个伙伴实际声线与音量、静音拨片／耳机、锁屏／切后台停止与主动 Resume、系统来电等音频中断、音频失败提示，以及计时结束与 Continue 去重。原生导出成功不等于完成这些物理设备检查。
- 验证材料：`A8/verification-014/`。状态保留 `in-progress`，待用户 iPhone 试听通过后标记 resolved。

<a id="change-015"></a>

## 015 活动控制栏独立控制声音和字幕，移除 Quiet 与字幕 checkbox

- 提出及确认日期：2026-11-19。
- 状态 `in-progress`（代码及浏览器验证完成，待 iPhone 实机验收）。
- 用户确认控制顺序为 **Pause / Mute / Captions / Finish**，并明确要求删除 Activity settings 里的 Show captions checkbox。
- 这是用户对当前 Figma 的主动设计调整。本项实施后覆盖 005–007 中涉及 Quiet、Show captions checkbox 及旧控制栏顺序的历史方案；原实现与验收记录保留，不应被误认为新设计已完成。

### 控制栏与布局

1. 同一行从左到右：`Pause / Resume`、`Mute / Unmute`、`Captions On / Captions Off`、`Finish`。Finish 位于该行最右侧，不因本项额外移到另一行。
2. 使用图标在上、文字在下的排列，四个按钮保持可点击面积；Finish 与前三个调整按钮留出适当间距，保持现有视觉风格，不随意改颜色、字体或其他原始素材。
3. Captions On / Off 表示当前字幕状态：开启时显示 Captions On，点击变为 Captions Off；关闭时相反。Mute / Unmute 延续现有操作标签与 sound-on / sound-off 素材。
4. 字幕图标先检查原型与仓库现有精确素材；没有可用素材时再确认图标方案，不随意引入另一套图标风格。
5. 正常 iPhone 字号及 390×844、小屏视口核对四个按钮、最长标签、可点击面积、安全区和滚动；不通过全局缩小字体或关闭系统文字缩放硬塞布局。

### Activity settings 删减

- **删除 Quiet 选项**，Companion prompts 只保留 `Occasional / On request`，负责决定提示何时推进。
- **彻底删除 Show captions checkbox 及该设置行**，不保留重复字幕入口，不用 toggle switch 替换该行。字幕唯一控制入口为外部 Captions 按钮。
- Timer display、Add 1 min、Activity guide 保留，不因本项改变其行为。

### 声音、字幕与提示进度

| 声音状态 | 字幕状态 | 用户可感知结果 |
| --- | --- | --- |
| 未静音 | Captions On | 有声音、有字幕。 |
| 静音 | Captions On | 没声音、有字幕。 |
| 未静音 | Captions Off | 有声音、没字幕。 |
| 静音 | Captions Off | 没声音、没字幕；代替原 Quiet 的输出效果。 |

- 声音与字幕两个状态完全独立，切换一个不偷偷修改另一个。
- 两者都关闭时，活动计时继续，Occasional 提示进度按实际活动时间继续；On request 仍只由主动请求推进。关闭/重开输出不重置当前活动、提示序号或等待时间，不补播关闭期间的内容；重新开启字幕显示当前提示（若已有）。
- Pause 仍暂停活动与自动提示调度；恢复后延续进度，不补发暂停期间的提示。绿色 Activity paused 状态独立于字幕，Captions Off 时也保留。
- 提示耗尽不循环；On request 的暂停禁用与 All prompts shared 保留。字幕关闭不应误删整个按需请求入口，因为仍可能需要仅声音提示。
- Finish 延续已经确认的完成/提前结束/继续流程与去重计分，不因按钮重排引入新的结束规则。
- 音频播放器尚未接入前，声音组合只完成状态逻辑，不宣称真实发声；实际声音效果在 014 音频接入后验证。

### 偏好持久化与旧数据迁移

- 继续保存独立的 `muted` 和 `showCaptions` 偏好；删除 UI checkbox 不等于删除字幕状态字段。提示模式仅保存 occasional / request。
- 普通旧偏好保留；对于旧 `quiet`，迁移为 `occasional + muted=true + showCaptions=false`，保持用户之前没有声音和字幕的可感知效果，不因升级突然恢复输出。之后可以独立重新开启任一种输出。
- 旧 Quiet 没有记录之前模式时，不凭空推断曾选择 On request；使用 Occasional 作为明确的迁移默认值。
- 不重置历史、收藏、熟悉度、当前伙伴或活动进度。

### 预计涉及文件与验收

- `src/screens/SessionScreen.tsx`：四按钮顺序、字幕控制、状态与可访问标签。
- `src/components/ActivitySettings.tsx`：删除 Quiet 与 Show captions checkbox。
- `src/components/SessionCaptions.tsx`：字幕显示与按需动作独立处理。
- `src/domain/session.ts`、`src/state/AlongProvider.tsx`：两种提示模式、偏好兼容、旧 Quiet 迁移及提示调度。
- 确有需要时调整符号/素材映射；不更改无关页面。
- 验证四种声音/字幕组合、两种提示模式、暂停/恢复、刷新/重启、跨活动偏好、旧 Quiet 迁移、提示耗尽、Finish 与计分，以及 iPhone 四按钮布局。只对有意义的状态与迁移边界增加测试。

### 实现与验收记录

2026-11-20 在 018、019 之后实施；代码、领域测试和浏览器验证完成，状态保留 `in-progress`，等待 iPhone 实机验收。

- 活动控制栏已调整为 Pause / Resume → Mute / Unmute → Captions On / Off → Finish。Finish 保留在最右并留出额外间隔；所有按钮使用图标在上、文字在下的结构。Caption 按钮复用原型现有文字气泡 SVG，其他三个继续使用原 PNG 素材，未引入新图标库或近似重绘。
- 390px、320px 均为同排四个按钮；320px 下四按钮宽约 57 / 57 / 75 / 57px，均超过 48px。Caption 文案可两行显示，统一文字预留区域让图标对齐；未统一缩小字体或关闭系统字体缩放。
- Activity settings 删除 Quiet 选项及整个 Show captions checkbox 行，Companion prompts 仅有 Occasional / On request。保留 Timer display、Add 1 min、Activity guide，辅助文案改为与两种模式一致的说明。
- `SessionSettings` 的提示模式类型收敛为 occasional / request；新增规范化读取，旧 quiet 偏好迁移为 occasional + muted=true + showCaptions=false，保留计时显示。复用 Provider 既有偏好写入路径保存规范化结果，不清空个人资料、历史、收藏或熟悉度。
- 同时兼容 Fast Refresh 前已打开的 Quiet 会话；开启任一种输出不会重置已进行时间、提示序号或下一条等待时间。声音与字幕字段仍然独立。
- 复用 `SessionCaptions` 已有的字幕/按需动作分离能力，移除页面外层 Quiet 隐藏条件。关闭字幕后 Ask for a prompt 仍保留；两种输出都关闭也不停止 Occasional 的进度。再次开字幕只显示当前提示，不补发过去内容。暂停仍禁用请求与自动推进，绿色暂停提示始终保留。
- 新增 5 项测试并把旧 Quiet 行为测试更新为迁移规则。全套 54 项通过，覆盖旧 Quiet 的全部输出组合、规范化持久化往返、已打开旧会话、四种输出组合下的调度、按需提示及暂停时切换设置。TypeScript、iOS / Android / Web 导出和 diff 检查通过。
- 浏览器验证四种声音/字幕组合、关闭输出时按需推进、重新开字幕显示正确当前行、All prompts shared 禁用、暂停不变、暂停加一分钟、设置只剩两种提示模式，以及旧 checkbox 完全不存在。
- 刷新后新活动恢复 muted=true、showCaptions=false、On request（页面 aria 状态分别 true / false / true）。测试结束已通过 UI 恢复 Time left / Occasional / 未静音 / 字幕开启；两次测试活动均提前结束，未新增熟悉度。
- 浏览器未发现应用错误。截图：`A8/verification-018-019-015/controls.jpg`、`settings.jpg`；实机的大系统字号、触摸和 VoiceOver 尚待验收。
- 实际音频包及播放器仍按 014 暂缓，Mute 当前实现的是独立控制状态；本次没有假称已完成真实声音播放。

<a id="change-016"></a>

## 016 实现 Friends、伙伴详情与熟悉度记录（解锁暂缓）

### 2026-11-20 本阶段范围（覆盖后面的旧解锁方案）

- 实现 Friends 完整页面 layout、9 位伙伴各自的详情页，以及现有 3 位初始伙伴的选择；其余 6 位继续锁定，不实现随机解锁或新伙伴切换。
- 熟悉度继续使用 Low +5 / Medium +8 / High +10，提前结束 0，同 session 的 Continue 不重复计分。
- 熟悉度达到或超过 100 时，显示弹窗 `New companion under construction. Come back later!`，本轮熟悉度重置为 0，不保留超出部分、不解锁伙伴。
- 历史、收藏、累计获得的分数记录及会话去重凭据继续保留；需要避免旧历史总分在重启时把已重置的本轮熟悉度恢复回来。
- 弹窗状态应可持久化，防止同一完成重复弹窗或重启后漏掉待确认提示。实际技术字段在实施记录中说明。
- 以下旧方案中的每 100 分随机解锁、解锁回执、新伙伴在所有页面可用及 Meet your new companion 暂不实施。本次不接入 Supabase，不添加 demo。


- 提出及确认日期：2026-11-19。
- 状态 `in-progress`（2026-11-20 用户授权实施本节开头的新阶段范围）。
- 用户修正优先于 Figma：这是给真实用户使用的 app，**不加入 unlock demo**；计分保留 **Low +5 / Medium +8 / High +10**，原型统一 +5 不适用。
- 本阶段继续本地存储；Supabase 设置与接入暂缓，另见 `supabase-setup-plan.md`。本项不以云端或邮箱账户建设为前置条件。
- 覆盖整体约束及 002 中“Friends 暂不实现”的旧范围；Invite / My day 仍暂缓。旧实现记录保留为历史记录，不代表 Friends 已完成。

### 页面与导航

1. Home 的 Friends 按钮打开真实 Friends 页面，替换该入口的未实现弹窗；保持入口素材、布局与其他 Home 行为。
2. 页面按原型展示导航、`Your companions`、已拥有数量（初始 3 of 9）、Total familiarity 卡片、下次伙伴进度、How familiarity works 及伙伴网格，不重做视觉风格。
3. 共 9 个伙伴：Sleepy、Rabbit、Tabby、Hamster、Squirrel、Snake、Fox、Piglet、Alpaca。初始开放 Sleepy / Rabbit / Tabby，其余锁定；已拥有优先排列，组内保留原型目录顺序。
4. 卡片分别显示 `With you`、`Available`、`Locked`，当前伙伴仅有一个。锁定卡片可打开说明，但不可直接选择。
5. 详情展示名字、原始插画、描述、Available / Locked 和返回入口。已拥有显示 Choose；锁定显示距离下次随机解锁还需的积分，不暗示该卡片必定是下一只。
6. Choose 更新当前伙伴并返回 Home，沿用现有偏好持久化。新解锁不自动选择；用户决定何时切换。
7. 全部伙伴拥有后显示 All companions are available，熟悉度继续累计，不继续重复解锁。

### 计分与解锁规则（用户已明确修正）

- Low 完成 +5、Medium 完成 +8、High 完成 +10。保留当前 session.ts 的规则，不统一为 +5。
- 提前结束 0 分；无计时使用 Finish 表示完成。Continue a little longer 延续同 session，不能再次加分；重复导航/回调/重启不得对相同 session 重复领奖。
- 每跨过一个 100 分里程碑，从尚未拥有集合中随机解锁一位。比较前后整百区间，不要求总分恰好是 100：95→103、99→109 均解锁一次。
- 解锁结果立即持久化，重试或重绘不重抽。保存已处理里程碑/会话凭据，全部拥有后不无限抽取。
- 熟悉度说明文字必须同步改为三种奖励，不复制原型错误的“5 points at any energy level”。其他原始文案尽量保留。
- 完成页有新解锁时提供 `Meet your new companion`，打开对应详情；无新解锁则不显示，不改变已选伙伴。

### 完全移除 demo

- 不实现 Try companion unlock demo、Try a 30-second activity 演示入口、Demo mode 标记、Exit demo、95 分起点或面向用户的假进度。
- 不为真实用户注入 sample progress、样例历史或假伙伴。边界验证使用自动化测试/独立开发测试数据，不在用户页面提供 demo。
- 未要求修改 Figma 源文件；这里只定义实际 app 应采用的实现范围。

### Figma 素材检查结果（2026-11-19）

- 已通过 Figma 连接器重新读取文件 `TMWUATmc7UnVC3Wdv5RoK1` 的 code layer `2256:3`。返回 296 个源文件中的前 200 个；以下 12 个资源都明确出现在本次清单中，因此这些具体文件的存在不依赖被省略部分的推断。
- **六个伙伴的身体图与头像均在 Figma 资源清单中存在**，当前缺在 ALONG repo，而不是已确认 Figma 没有。优先导出复用，不先生成替代图。

| 伙伴 | Figma 身体图 | Figma 头像 | 当前 app repo |
| --- | --- | --- | --- |
| Hamster | `assets/friend-hamster.png` | `assets/46-head-hamster.png` | 两者缺少。 |
| Squirrel | `assets/friend-squirrel.png` | `assets/47-head-squirrel.png` | 两者缺少。 |
| Snake | `assets/friend-snake.png` | `assets/48-head-snake.png` | 两者缺少。 |
| Fox | `assets/friend-fox.png` | `assets/49-head-fox.png` | 两者缺少。 |
| Piglet | `assets/friend-piglet.png` | `assets/50-head-pig.png` | 两者缺少；注意身体是 piglet、头像文件名是 pig。 |
| Alpaca | `assets/friend-alpaca.png` | `assets/51-head-alpaca.png` | 两者缺少。 |

- 本次完成的是 Figma 文件清单存在性检查，尚未把图片下载到 repo，也未完成逐张渲染、透明边距、分辨率及视觉验收。实施时必须检查真实导出与引用，不能仅凭文件名认定素材完全可用。
- 六个伙伴的每活动专用姿势、Home 入口插画和语音包的完整性尚未确认；身体/头像存在不意味着已拥有每个活动的所有素材。原型对部分非初始伙伴采用基础身体图配活动道具，先核对该真实行为，不自动要求生成 6×18 张。
- **后续素材 note：** 若具体导出文件损坏、确实缺失，或某个必要场景没有可复用的原始素材，列出缺失 companion / 页面 / pose / 尺寸与参考，暂记待补齐；按用户要求留待后续 generate。本次不生成、不用 Sleepy 图假装其他伙伴、不把整页截图当资产。

### 数据与跨页面联动

- 扩展现有本地 Profile，增加 unlocked companions、解锁里程碑及必要回执，保留 companion、savedIds、completed、familiarity、creditedSessionIds 和当前 settings。
- 旧资料迁移保持现有分数、历史与所选伙伴；初始三个伙伴始终拥有。首次新增解锁机制不自动重放全部过去里程碑，不为旧总分随机补发一批伙伴；只处理后续真实完成所跨的新里程碑，避免每次启动解锁一次。
- 当前 CompanionId 和资源映射只支持三位，不能只加 Friends 网格就让新伙伴被选中。需同时核对 Home 排列/切换、能量图、推荐/Library/History 卡片、Setup、活动场景和完成页的名字与插画，防止显示另一位伙伴或空白。
- Home 对更多已拥有伙伴的展示/循环沿用原型逻辑，并兼容既有 sliding 动画与 reduced motion；不把 9 个伙伴全部硬塞成当前三个座位。
- 缺少语音的伙伴不假装有声音，字幕原文可继续工作；真实语音另按 014 接入，本项不生成语音。
- 继续本地 AsyncStorage，不安装 Supabase、不创建云端表、不增加注册/用户主页。未来用适配层迁移数据，保留本地 ID 和去重能力。

### 预计涉及文件与验收

- 新增 Friends / Companion detail 页面与 Expo Router 路由、伙伴 catalog、必要的卡片/进度组件；实际命名遵循 repo 现有结构，不与 activity Library 路由混淆。
- 调整 HomeScreen、theme/assets.ts 与 CompanionId、domain/profile.ts、AlongProvider.tsx 和 ResultScreen；必要时更新其他页面的伙伴资源解析。现有计时及 5/8/10 规则保留。
- 验证初始 3/9、拥有优先排序、已选状态、锁定不可选、Choose 后所有页面一致、返回导航及重启保存。
- 验证 95→103、99→109、提前退出、重复完成、继续同一 session、伙伴不重复、全部拥有状态、迁移不丢历史和分数，以及没有任何 demo 入口或假数据。
- 对 9 个伙伴逐页核对原图、比例与选择行为；未接入素材不能宣称完整复原。iPhone 与浏览器均验收，避免只验证列表截图。

### 实现与验收记录

2026-11-19 历史：当时只完成素材清单检查及方案记录，尚未实现功能。上面的完整解锁方案继续暂缓，以本节开头的 2026-11-20 新范围为准。

2026-11-20 当前实现：

- Home Friends 现打开 `/friends`，保留原有 Home 布局及动画；新建 FriendsScreen 与 `/companion/[id]` 详情路由，9 位伙伴均可查看名字、原图、原始描述及状态。
- 初始 3 位可 Choose 并保存选择、返回 Home；其余 6 位锁定，详情不提供 Choose。没有随机解锁、假积分、unlock demo、Supabase 或对另外 6 位的声音/活动映射。
- 列表显示 3 of 9、当前伙伴 With you、Total familiarity 卡片、0–100 进度及可展开规则；390px 为 3 列，320px 为 2 列。计分说明同步 Low +5 / Medium +8 / High +10、提前结束 0、同 session 不重复。
- 已加入六张原始透明 512×512 身体图，组件 ID 与来源见 repo `docs/assets.md`。Piglet 在 Figma 连接器额度用完后从运行原型保存原图；其余五张直接取原始组件图片。未生成替代动物图；六张头像没有用于本阶段，未导入。
- Profile 保持 version 1 与原本地 key，新增 `familiarityTotal`（累计得分）、`familiarityResetCount`（归零次数）、`pendingCompanionNotice`（待确认弹窗）。`familiarity` 是当前本轮分数，达到或超过 100 立即归零，超出部分不带入下一轮。
- 全局 CompanionNotice 显示精确文字 `New companion under construction. Come back later!`；OK、系统返回或可访问关闭操作会确认提示。待确认状态与归零资料持久化；重启不会从历史重新加回本轮分数，也不会重新抽取伙伴。
- 旧存储分数已达 100 的资料在首次读取新规则时归零并显示一次待确认提示，旧累计分数、历史、收藏和去重 ID 保留，不批量补发伙伴。
- 自动化测试覆盖三档奖励、90/95/99 +10、提前结束、同一 session Continue 去重、归零/提示跨读取保存、旧资料迁移，以及超过 100 条历史后的去重。所有 75 项测试、类型检查与 iOS/Android/Web 导出通过。
- 浏览器逐个打开全部 9 位详情，验证锁定无选择、Tabby/Rabbit 选择和刷新后保留、帮助展开、390/320 宽度、无效伙伴 ID 回退。用 repo 外独立测试页验证 95 +10 → 本轮 0 / 累计 105 / 历史保留，弹窗原文、关闭、重读及重复完成；没有向真实 profile 注入 95 分，也未把测试页复制进 app。
- 验证材料在 `A8/verification-016-018/`。当前状态保持 `in-progress`：iPhone 实机布局、触摸和本地存储流程仍待用户验收。

<a id="change-017"></a>

## 017 检查 Home 伙伴滑动动画中的前后遮挡顺序

- 提出日期 2026-11-19。
- 状态 `unresolved`（本次仅记录，尚未修改 app 代码）。
- 用户反馈：主页三个小动物变换位置时，动画过程中的覆盖前后顺序似乎有问题。此项是 012 的后续验收反馈，不能因为最终位置正确就视为动画全过程正确。

### 后续修改方向

- 对照当前 Figma 原型检查伙伴交叉移动时的遮挡关系：移到前景的伙伴应在合适时机位于前面，退向后景的伙伴不应持续盖住前景伙伴；动画开始、中途、交叉点和结束都要核对。
- 检查动画期间的 zIndex / 原生层级、父容器的堆叠关系、元素绘制顺序，以及是否在位置尚未移动前就立刻切换前后层级。具体根因在复现后确定，不先把某一种层级策略当作已验证修复。
- 保留原始素材、座位坐标和滑动/缩放效果；根据实际运动位置或明确的过渡阶段协调前后层级，避免靠把伙伴永久置顶、隐藏伙伴或改成淡入淡出掩盖问题。
- 快速连续切换时，位置动画和层级应共同接续到最新选择，不能让旧动画回调覆盖新状态；透明区域的触摸范围和后方伙伴的可点击性继续保留。

### 涉及文件与验收

- 预计涉及 `src/components/HomeCompanion.tsx`、`src/screens/HomeScreen.tsx`。
- 验证三个伙伴之间的所有切换方向、直接点选、Previous/Next、首尾循环、动画中再次切换，以及 Reduce Motion。
- 浏览器和实际 iPhone 都检查移动交叉时的遮挡，必要时逐帧查看；不能只比较动画前后两张截图。

<a id="change-018"></a>

## 018 Choose an activity 的 paw 滑块应位于轨道前面

- 提出日期 2026-11-19。
- 状态 `in-progress`（代码及浏览器验证完成，待 iPhone 实机验收）。
- 用户反馈：Choose an activity 页面滑条的 paw 被 bar 覆盖，视觉上在轨道后面；正确效果应为 paw 和圆形滑块底座位于轨道前面。

### 后续修改方向与验收

- 检查 `EnergySlider.tsx` 与 `EnergySlider.web.tsx` 中轨道、系统滑块及原始 paw 视觉层的绘制顺序、zIndex / elevation、父节点层级及裁剪；分别核对 iPhone 原生 Slider 和 Web range，不能只以浏览器结果推断手机正常。
- 明确层级为轨道在下、圆形底座与 paw 在上，整枚滑块都应遮住经过其下的轨道；保留原始 paw 素材、尺寸和配色，不重绘爪印。
- 视觉层保持不拦截手势，拖动、点击轨道、三档标签和可访问操作仍能正确更新能量及建议。
- 验证 Low / Medium / High 三个位置、拖动中间位置和松手后状态；轨道不能从 paw 或圆形底座上方穿过，也不能出现第二个系统 thumb 或异常裁剪。
- 本项与 019 分别处理层级和垂直布局，修复其中一项不能自动关闭另一项。

### 实现与验收记录

2026-11-20 按用户指定顺序首先实施；代码与浏览器验证完成，状态保留 `in-progress`，等待 iPhone 原生层级实测。

- 新增 `EnergySliderArtwork.tsx`，把灰色轨道、圆形底座和原始 paw 放在同一个视觉层；轨道在下、paw 在上，并明确设置父/子层级及 Android elevation。
- Native Slider 和 Web range 继续负责真实拖动、点击与可访问操作，但其系统轨道和 thumb 均设为透明，避免系统绘制的轨道覆盖独立的 paw。覆盖层为 pointerEvents none，不拦截滑动；原始素材、48px 底座和 39px paw 保留。
- 浏览器已验证 Low / Medium / High 的位置、拖动到 High、Home/ArrowRight 键盘选择与能量更新，paw/底座遮住其下的轨道，未显示第二枚系统 thumb。
- 390px、320px 和额外的 260px 窄视口检查通过；截图见 `A8/verification-018-019-015/energy.jpg`。iOS / Android 编译导出通过，但并未在原生 iPhone 上直接复现/验收，因此不把 Web 结果称为原生层级已确认修好。

2026-11-20 用户追加反馈（授权直接修改）：拖动时 paw 没有同步跟随手指，只有透明圆环移动。需把连续拖动位置与三档能量选择分离，拖动中 paw 连续跟随，松手后再吸附到 Low / Medium / High；保留 018 的前景层级修复。本项继续 in-progress。

2026-11-20 跟手修复：Native 改为同一个 48px 容器处理连续触摸位置，不再叠加透明的系统 Slider。`energy.ts` 将连续位置（0–2）与三档选择分离，paw 随拖动连续移动，能量文案按最近一档更新，松手再吸附；Web range 使用 `step="any"` 并保留三档键盘操作。轨道/底座/paw 原图与层级保持不变，标签点击和原生可访问增减操作继续可用。新增位置映射/边界测试；浏览器拖动、松手和键盘检查通过，iPhone 真实手势跟手程度仍待实机验收。

### 2026-11-20 追加：侧滑返回与滑条冲突（合并到 018）

- 用户反馈：向右滑动屏幕边缘会返回上一页，且 Low → Medium 拖动被识别为返回，要求取消。
- 来源核查：不是用户、Figma 或课设的指令。Expo Router 使用的原生导航由 react-native-screens 提供；本地 `src/types.tsx` 明确记录 `gestureEnabled` 默认 true。此前根 Stack 没有覆盖默认值，只在 session/result 关闭手势，其他页面因此保留系统返回手势。这是实现遗漏，而不是设计要求；`animation: slide_from_right` 只是页面转场，不能代替关闭返回手势。
- 修复：在 `src/app/_layout.tsx` 根 Stack 的 screenOptions 全局设置 `gestureEnabled: false`，所有页面关闭侧滑返回；保留按钮导航及原有页面转场。
- 保留已有 018 连续拖动位置与三档选择分离的修复，不恢复透明原生 Slider；paw 应继续跟手。浏览器无法验证 iOS 原生返回识别器，需 iPhone 重载后复测 Low → Medium → High 与页面边缘右滑。本项保持 in-progress，待实机验收。

<a id="change-019"></a>

## 019 为能量描述预留一致高度，避免滑条上下移动

- 提出日期 2026-11-19。
- 状态 `resolved`（2026-11-20 用户实机检查后确认良好）。
- 用户反馈：Medium 的 `Gentle movement or focus` 和 High 的 `More active or involved` 比 Low 的描述长，换行后会把 sliding bar 挤到下面；拖动切换档位时滑条会发生垂直移动。
- 用户要求：Low 描述下方也留出一行空间，让三档切换时 sliding bar 的纵向位置保持稳定。

### 后续修改方向

- 在 `DiscoverScreen.tsx` 为三档描述使用相同的预留区域；正常手机字号下至少容纳两行，使 Low 的单行描述下保留一行空白，不随当前文本行数缩回。
- 保留原文、字体和字号，不通过缩小 Medium/High 文案、强制单行截断或改写内容来避免换行，也不为制造空白而加入会被屏幕阅读器朗读的占位文案。
- 按可用宽度、实际行高和系统字体缩放核对需要的高度；较小屏幕或较大系统字号需要更多行时，三档应统一预留足够空间，避免固定高度裁掉文字。该修复不启动 009 的全局字体 fine tune。
- 描述区域高度稳定后，轨道、paw 和底部 Low / Medium / High 标签的位置均应保持稳定；旁边的伙伴能量图片不能再把区域撑成不同高度。

### 验收

- 在正常 iPhone 字号下连续拖动 Low → Medium → High → Low，轨道中心线的纵坐标应一致，Low 描述底下有预期空白。
- 同时测试点击三档标签、快速拖动、320px / 390px 视口及较大系统字号；描述完整显示，不遮挡滑条或标签。
- 检查其他页面和已有计时/建议逻辑不因本项布局修改而变化。

### 实现与验收记录

2026-11-20 在 018 之后实施；代码与浏览器验证完成，状态保留 `in-progress`，等待 iPhone 实机验收。

- 新增 `EnergyDescription.tsx`。在同一实际宽度下测量三档完整文案，用最大高度作为共同的预留区域；正常字号最少保留 2×22px 的两行空间，Low 单行文案下方因此保留一行空白。
- 测量随可用宽度和 fontScale 更新，较长文案超过两行时统一增加三档的空间；测量副本不可见且从可访问树中隐藏，不增加可朗读的占位文字。
- 保留原文、16px/22px 的现有文字角色、旁边的原始能量图片和系统字体缩放；不实施 009 的全局字体 fine tune。
- 浏览器逐档测量：390px 和 320px 时三档描述均为 44px，滑条 top 均为 199px；额外 260px 窄视口下三档描述均为 66px，滑条 top 均为 256px。纵向位置在同一视口的三档切换中保持一致。
- 测量结果保存在 `A8/verification-018-019-015/layout-measurements.json`。浏览器窄视口检查不等同于已测试 iPhone 较大系统字体，后者仍待实机确认。

2026-11-20 用户验收：本项良好，标记 resolved。此前待实机验收说明保留为历史记录。

<a id="change-020"></a>

## 020 Captions On / Off 新图标预览与审批

- 提出日期 2026-11-20。
- 状态 `in-progress`（只制作图标预览，等待用户批准后再保存到 app 素材目录并替换）。
- 参考现有 Pause / Mute 图标的原始画风、颜色、轮廓及材质，画两个匹配的小图标；主体可以沿用文字气泡。
- On：正常文字气泡；Off：相同主体上增加一条红色 `/` 斜线表示关闭。两者应共用主体、比例与透明背景，在小尺寸下也可辨认。
- 允许使用图片生成工具。完成后先在聊天展示；未经本轮图标审批，不复制到 repo assets、不替换按钮引用。


### 2026-11-20 预览记录

- 使用内置 imagegen，先生成 On，再以同一张 On 编辑 Off，两个透明 PNG 预览均已在聊天展示；未复制到 app folder / repo assets，也未修改 SessionSymbol 或按钮引用。
- On 预览：`/Users/haorangao/.codex/generated_images/01a1e723-c985-7ab1-ae2b-d01f1d36975b/exec-7014d44d-897a-4395-a2a1-8bf68dc0b8c6.png`。
- Off 预览：`/Users/haorangao/.codex/generated_images/01a1e723-c985-7ab1-ae2b-d01f1d36975b/exec-623f2e07-6bfd-49ee-9038-35b5f4b0d4af.png`。
- 生成提示：以原有 `13-pause.png` / `16-sound-off.png` 为画风参考；绿色手绘质感的圆角文字气泡，深棕轮廓与两条短文字线、右下小棕色 paw、透明背景、不加文字或按钮底框；Off 保持同一主体/构图，仅增加与 Mute 匹配的红色 `/` 斜线。实际接入前仍须用户批准与小尺寸检查。

### 2026-11-20 用户批准与接入

- 用户确认两张图可直接替换，已将原始透明预览复制到 `assets/along/captions-on.png` 与 `captions-off.png`，在 `src/theme/assets.ts` 建立静态引用，SessionScreen 根据 showCaptions 显示对应图，沿用 25×25 尺寸、按钮文字与可访问状态。
- 替换旧 inline 气泡图标；没有改变字幕切换、提示推进、声音逻辑，也没有实施 021 的隐藏按钮提议。
- 状态为 in-progress：审批已完成、代码已接入，待 iPhone 实机显示验收。上面的“待批准／未复制”说明保留为本次审批之前的历史。

本轮验证：类型检查及 iOS/Android/Web 导出通过；浏览器实际进入活动并切换 On/Off，新图标正确显示，按钮文字/选中状态随之切换，暂停计时保持不变。截图保存在 `A8/verification-018-020/captions-on.jpg` 与 `captions-off.jpg`。018 的 Low→Medium 浏览器拖动正常；原生侧滑关闭需 iPhone 重载验收。没有 commit/push。

### 2026-11-20 控制按钮背景调整（用户授权直接修改）

- 用户要求：Mute、Captions、Finish 一直保持白色，只有 Pause / Resume 按钮保持绿色；Captions On 不应再以绿色底色表示开启。
- 已在 `src/screens/SessionScreen.tsx` 删除 Captions On 的条件背景与 `captionsOn` 样式。三个按钮统一沿用原有白色 `colors.card` 背景，Pause / Resume 沿用 `pauseControl` 绿色样式；保留新图标、文字、选中状态和全部开关逻辑。
- 本项是 020 接入后的视觉调整；不改变 021 待确认状态。类型检查通过，手机显示待用户验收。未 commit/push。

<a id="change-021"></a>

## 021 Captions Off 时同时隐藏按需提示按钮（待确认）

- 提出日期 2026-11-20。
- 状态 `unresolved`（用户明确标注待确认，本次不实施）。
- 提议：Captions Off 且模式为 On request 时，Ask for a prompt / All prompts shared 按钮也一起隐藏，不继续出现。
- 用户理由：看不到字幕时再主动 ask 很反直觉，即便未静音时仍可能听到新的 prompt。
- 本项若后续获准，将覆盖 015 中“字幕关闭仍保留按需按钮”的旧规则；确认前保留当前行为，不偷偷改变 On request 或声音调度。
- 实施前确认：仅隐藏按钮是否足够，以及重新开启字幕后的当前提示/耗尽状态应如何保持。

<a id="change-022"></a>

## 022 小幅收紧 Activity complete / stopped 的中心内容留白

- 提出日期 2026-11-20。
- 状态 `unresolved`（本次仅记录，尚未实施）。
- 用户反馈：中心 image、结束文案与上方标题、下方按钮之间的间距略多，希望稍微减少。
- 后续只小幅调整结果页的 outcome 区域高度/上下留白，保留图片、文案、按钮顺序及原字体，不缩小全部页面。
- 同时核对完成、提前停止、带 read/collage 专用结束文案及小屏布局；保留 008 已验收的 Continue、计分及导航行为。

<a id="change-023"></a>

## 023 考虑给整个 app 添加背景音乐 BGM

- 提出日期 2026-11-20。
- 状态 `unresolved`（用户提出考虑添加，本次仅记录，不实施）。
- 用户需求：考虑给整个 app 添加 BGM，使音乐可跨页面播放。
- 后续讨论、尚未确定：音乐素材与授权、是否默认开启、独立的 BGM 开关／音量、与现有伙伴语音 Mute 的关系、语音播放时是否降低音乐音量，以及活动暂停／结束时的音乐行为。
- “全 app BGM”指应用内跨页面音乐，不自动等于切到后台或锁屏后继续播放。后者需另行确认；当前 014 的音频后台配置维持关闭。
- 可评估复用已安装的 `expo-audio`，避免重复创建播放器或页面切换时音乐重启；方案与素材确认后再实现，不改动已批准的原型布局。

<a id="change-024"></a>

## 024 控制按钮文案：动作与状态是否应统一

- 提出日期 2026-11-20。
- 状态 `unresolved`（用户尚未确定，待确认，本次不改代码）。
- Pause、Mute、Finish 表达点击后的下一步动作，Captions On / Off 表达当前状态，当前表达方式不一致。
- 后续先讨论是否统一为动作（例如 Show captions / Hide captions），或采用明确区分状态与动作的表达；没有批准任何具体新文案，不提前改字或图标。
- 保留 020 已批准图标与按钮底色要求：只有 Pause / Resume 为绿色，其余保持白色。

<a id="change-025"></a>

## 025 Library／History 仍可侧滑返回（018 的遗漏范围）

- 提出日期 2026-11-20。
- 状态 `unresolved`（用户允许后续修复，本轮只记录）。
- 用户实测 Library、History 似乎仍能侧滑返回，希望后续取消。
- 代码核查：它们位于 `src/app/discover/_layout.tsx` 的独立嵌套 Stack，这里的 screenOptions 尚未设置 `gestureEnabled: false`；根 Stack 的关闭不自动覆盖该子导航器。
- 后续在嵌套 Stack 禁用返回手势，保留显式返回／Home 按钮。作为 018 关闭侧滑的剩余验收范围记录，不能因根 Stack 已修改就宣称全 app 实机已关闭。
- iPhone 验收 Library／History 从边缘及内容区域右滑、返回按钮，以及 Choose an activity 的 Low → Medium 连续拖动。当前不新增手势、不改变导航顺序。

<a id="change-026"></a>

## 026 How familiarity works 的说明排版与展示方式

- 提出日期 2026-11-20。
- 状态 `unresolved`（用户提出考虑，待确认，本次不改代码）。
- 考虑将每条 tip 改为 bullet point，便于阅读；也考虑将当前展开式说明改为 pop-up window。
- 后续确认采用 bullets、popup 或两者结合，再对照原型规划样式、关闭方式、滚动与可访问焦点。
- 保留已批准计分规则 Low +5 / Medium +8 / High +10、提前结束 0、Continue 不重复加分、达到或超过 100 提示并归零。调整说明形式不改变计分或解锁范围。

## 建议实施顺序与共同验收要求

- 当前 008、010、011、019 已由用户确认 resolved；016 Friends 本阶段与 018 跟手修正已实现，待实机验收。017 动画遮挡、013 bottom sheet、004 场景交互暂未修改；014 已接入音频待试听；009 字体 fine tune 继续暂缓。
- 只有实际开始实施的项目才标记 in-progress，完成对应验证后才标记 resolved；不能因写入本文件而视为已实现。
- 实际开始实现某项后更新状态；验收完成后记录日期、具体检查、结果和剩余限制，再标记 resolved。
- 在匹配视口的浏览器和实际 iPhone Expo Go 上核对；主要截图对照尺寸为 390×844，同时覆盖实际设备可用区域。
- 验证三个伙伴、全部默认活动的素材与布局，以及计时/无计时、暂停/恢复、提前结束、字幕和静音组合、场景放大、加时及继续不重复计分。
- 保留历史、收藏、熟悉度及旧存储兼容。对计时、异步诗歌请求、延长和奖励去重进行有意义的测试；不为纯样式修改编写镜像实现的测试。
- 002–003、005–008、010–012、014–016、018–019 已有实现，具体范围及验收见各项；只有 008、010、011、019 在本次由用户确认 resolved。001、004、009、013、017、021–023 沿用未完成/暂缓/待确认状态；020 是待批准预览。
- 本轮没有提交或推送 Git。具体工作区统计见下方本轮改动记录；本文件已于 2026-11-20 移入 ALONG/docs，属于仓库待提交文件。


### 2026-11-19 本次 005–007 实际改动文件

以下路径相对于 `/Users/haorangao/Desktop/Stanford/CS 147L/ALONG`。未改动此前 002–003 的文件内容。

| 文件 | 本次作用 |
| --- | --- |
| `src/screens/SessionScreen.tsx` | 连接计时显示、设置、Mute、字幕及暂停提示。 |
| `src/components/ActivityScene.tsx` | 场景覆盖层、响应式高度与宽度。 |
| `src/components/ActivitySettings.tsx`（新增） | 设置面板、选项、guide、加时反馈。 |
| `src/components/SessionCaptions.tsx`（新增） | 原型字幕卡片、按需提示及耗尽状态。 |
| `src/components/SessionSymbol.tsx`（新增） | 原型中的 9 个 SVG 符号。 |
| `src/data/companionPrompts.ts`（新增） | 18 个活动的 54 条原始提示。 |
| `src/domain/session.ts` | 偏好校验、加时、提示调度与计时边界。 |
| `src/state/AlongProvider.tsx` | 偏好持久化与会话操作。 |
| `tests/session-controls.test.ts`（新增） | 15 项有意义的计时、偏好和提示测试。 |


### 2026-11-19 本轮 008、010–012 实际改动文件

- 本轮涉及 20 个 repo 文件（与此前改动有重叠）；main 工作区总计 32 个未提交变更文件：16 个已追踪修改、16 个新增未追踪文件。HEAD 仍为 `11c5511`，没有 commit、push 或分支操作。
- 没有新增 npm/原生依赖，没有修改 app.json、eas.json、package.json 或锁文件。本轮不修改 013 的 DurationEditor。

- `src/state/AlongProvider.tsx`
- `src/screens/LibraryScreen.tsx`
- `src/screens/HistoryScreen.tsx`
- `src/screens/SessionScreen.tsx`
- `src/screens/SetupScreen.tsx`
- `src/screens/DiscoverScreen.tsx`
- `src/screens/ResultScreen.tsx`
- `src/screens/HomeScreen.tsx`
- `src/components/DiscoveryNavigation.tsx`
- `src/components/DiscoverySymbol.tsx`
- `src/components/HomeCompanion.tsx`
- `src/components/ActivityCard.tsx`
- `src/components/ui.tsx`
- `src/theme/assets.ts`
- `src/domain/session.ts`
- `tests/session-continuation.test.ts`
- `assets/along/sleepy-cheer.png`
- `src/components/EnergySlider.tsx`
- `src/components/EnergySlider.web.tsx`
- `docs/assets.md`

- 测试日志保存在 `A8/verification-008-012/tests.txt`；导出日志保存在同目录 `export.txt`。浏览器截图为实现核对材料，不能视为 iPhone 实机截图。


### 2026-11-20 本轮 018 → 019 → 015 实际改动文件

- 基于干净的 main / `7ec0b58` 开始工作；本轮 app repo 共 9 个变更文件，7 个已追踪修改、2 个新增未追踪文件。没有 commit、push、切分支或修改其他待办的 app 代码。
- 未新增依赖，未修改 package.json、锁文件、app.json 或 eas.json；保留原始素材与全局字体设置。

- `src/screens/SessionScreen.tsx`
- `src/screens/DiscoverScreen.tsx`
- `src/components/ActivitySettings.tsx`
- `src/components/EnergySlider.web.tsx`
- `src/components/EnergySliderArtwork.tsx`
- `src/components/EnergySlider.tsx`
- `src/components/EnergyDescription.tsx`
- `src/domain/session.ts`
- `tests/session-controls.test.ts`

- 验证材料：`A8/verification-018-019-015/` 中的 tests.txt、export.txt、layout-measurements.json 及截图。此 Markdown 和验收材料位于 CS 147，不属于 ALONG app repo。

### 2026-11-20 本轮 016 与 018 跟手修正的实际文件

- 本轮涉及 23 个 repo 文件（16 个代码/测试/路由文件、6 张原图、`docs/assets.md`），另更新本 Markdown 与 repo 外验证材料。没有新增依赖、commit 或 push；保留此前 015/018/019 和并行语音工作。
- 路由/页面：`src/app/friends.tsx`、`src/app/companion/[id].tsx`、`src/app/_layout.tsx`、`src/screens/FriendsScreen.tsx`、`src/screens/CompanionScreen.tsx`、`src/screens/HomeScreen.tsx`。
- 数据/提示：`src/data/companions.ts`、`src/domain/profile.ts`、`src/state/AlongProvider.tsx`、`src/components/CompanionNotice.tsx`。
- 跟手：`src/components/EnergySlider.tsx`、`src/components/EnergySlider.web.tsx`、`src/domain/energy.ts`。
- 测试：`tests/domain.test.ts`、`tests/energy.test.ts`、`tests/familiarity.test.ts`。
- 素材：`assets/along/friend-{hamster,squirrel,snake,fox,piglet,alpaca}.png`；来源记录在 `docs/assets.md`。
- 020/021/022 的产品代码没有实现；020 只生成候选图。临时 verification 页面只位于 `/private/tmp/along-friends-016`，不属于 ALONG repo。

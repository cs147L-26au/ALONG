# ALONG 临时修改记录

> 2026-11-20 已从 CS 147/A8 移入仓库 `docs/temp-app-modifications.md`，作为团队共同进度记录。Supabase 方案见 [supabase-setup-plan.md](supabase-setup-plan.md)。文中历史电脑绝对路径及 A8 验证材料用于追溯；这些本地截图/测试日志未随本文件搬入 repo，队友不能依赖这些本地路径打开材料。当前规则以每项最新记录为准。

<a id="integration-2026-11-30"></a>

## 2026-11-30 main 合并与最终提示模式（覆盖此前 041 三档试行）

- **用户验收更新（2026-11-30）**：用户明确回复“我验收过了没有问题”，记录当前 `ef9cae1` 合并版的验收通过；001 和最终两模式／扩展内容的 041 标记 resolved。新提出的 Read my day 视觉微调单列 042／043，不改代码。用户另观察到点击 Edit moment 后出现 Retry cloud sync；该提示表示全局同步处于 offline 分类，点击 Edit 只打开本地编辑器，尚不能据此认定编辑导致同步失败。本轮未定位真实设备的网络／服务端根因，也不把这次反馈当作云同步／AR 的全面验收。

- 用户审阅 Lyra 的八个提交及两套 Figma 后明确决定：**保留 492 段扩展语音和对应字幕；Companion prompts 只保留 Occasional／On request；取消三档语音频率滑条、默认 Medium 和四秒延迟等新调度。** Mute／Unmute、Captions 开关独立；不采用 On request → 静音自动模式的迁移。
- 用户授权修改、合并并提交 main 上的 001。001 的 12 个文件已逐一核对并独立提交为 `026eb26`；原先误暂存的 `assets/voices.zip` 已移出暂存区，文件保留本地，不加入提交。随后整合 `origin/Lyra-changes`（`06825fa`），保留 Lyra 的真实作者及历史。
- 唯一文本冲突为 `docs/testing.md` 两边追加的验收记录，已同时保留。SessionScreen 与 AlongProvider 自动合并，保留 001 的共享阅读弹窗、session ID 返回和 Lyra 的其他功能。
- Occasional 恢复首句立即、每 60 秒有效活动时间推进；On request 初始为空，每次点击顺序推进一条扩展内容，暂停禁用、耗尽不循环。保持原来的即时请求行为，不新增等待上一段结束／按录音时长拒绝请求等限制。快速请求更换 cue 时先清理旧播放器。
- Captions Off 时按 021 隐藏 Ask for a prompt／All prompts shared；Mute 不影响文字推进。原有 mode、mute、captions 偏好各自保存；丢弃被否决的 speechFrequency 字段，保留既有 Quiet → 双输出关闭兼容。若旧试行代码已经把某个用户的 request 写成 occasional，存储中没有原选择可可靠推断，需用户自行重新选择 On request；不伪造偏好恢复。
- 保留扩展包的二十句内容、语音加载 gate、播放进度／启动超时及 Retry voice；移除播放结束回调对提示调度的控制，避免它改变原有交互。旧 Fast Refresh 会话的 Infinity deadline 不得导致自动提示永久卡住。
- 合并版验证：176 项测试、TypeScript、whitespace 及 iOS／Android／Web JS export 通过。独立 localhost:8093（不连接真实云端）验证仅两种提示选项、重载保留 On request 且不强制静音、初始空字幕、请求音频实际进入 playing、二十句耗尽／Off 隐藏／再开仍为耗尽、暂停禁用、第四条扩展字幕，以及 001 跨页面同诗／暂停状态不变。浏览器无 error 日志；截图位于 repo 外 `CS 147/A8/verification-integration-1130`。
- 合并保留 021／022／026／027／030／035／036、首页跟手和深度修复；不动 native dependency／lockfile、构建身份／配置、AR、权限或数据库 migration。最终验证和设备限制见 [testing.md](testing.md#integrated-main-original-prompt-modes-2026-11-30)。

<a id="delivery-2026-11-30"></a>

## 2026-11-30 Lyra 分支历史交付记录

> 此节描述 Lyra 原始交付；当前行为以本文件开头的 [main 最终合并记录](#integration-2026-11-30) 为准，尤其是 041 的原提示模式与扩展内容。

- 用户要求所有改动在 Markdown 留记录。后续每次改动同步本文件对应条目和顶部状态表，记录日期、问题／结果、涉及文件、验证方式、用户验收及未完成范围；提交后补充 commit／PR。测试细节集中在 [testing.md](testing.md)，素材来源集中在 [assets.md](assets.md)。历史记录保留，并明确后续覆盖关系。
- 本轮基准：`e5a9044dcbae1d9af7015da9bfc3fd7f199014b8`。实际编辑工作区为 Lyra 电脑的 `/Users/lyra/.codex/worktrees/along-peer-feedback/ALONG`；这不是 Haoran 另一台电脑上的目录。
- 交付分支为 **`Lyra-changes`**，署名与发布账号为 **`lyralin722`**。截至代码交付 `0620e28` 共七个提交：保留此前六个提交，仅把剩余源码、测试、文档和新增资源补成第七个提交，没有重复提交或改写原有历史。本次 Markdown 补记另作文档提交。
- 已推送并创建 [PR #1：Lyra-changes → main](https://github.com/cs147L-26au/ALONG/pull/1)，交由 Haoran review／merge。创建时远程与本地 `0620e28` 一致、工作区干净、PR 无冲突且未合并；后续合并状态以 PR 页面为准。以下早期“未 commit／push”只描述当时阶段，不再代表本次交付状态。

### 本轮全部功能与修复索引

| 范围 | 最终行为与修复 | 代码／记录入口 |
| --- | --- | --- |
| 021、030 字幕控制 | Captions 保持单行，图标与可访问状态表达开关；关闭字幕隐藏按需控件，不重置提示或改变 Mute。最终按用户修正保留 Occasional／On request，取消三档迁移。 | [SessionCaptions.tsx](../src/components/SessionCaptions.tsx)、[SessionScreen.tsx](../src/screens/SessionScreen.tsx)、[021](#change-021)、[030](#change-030) |
| 022 完成／停止页 | 小幅收紧中心留白，保留不同完成方式的文案、按钮、历史和奖励规则。 | [ResultScreen.tsx](../src/screens/ResultScreen.tsx)、[022](#change-022) |
| 026 熟悉度说明 | 改成 bullets，保留原位展开／收起，不增加弹窗。 | [FriendsScreen.tsx](../src/screens/FriendsScreen.tsx)、[026](#change-026) |
| 027 活动选择 | 从 Home／Choose another 新开始时为 Low；同一流程从 Library／History／Setup 返回时保留能量、建议及 Refresh／Undo 状态。 | [discovery.ts](../src/domain/discovery.ts)、[AlongProvider.tsx](../src/state/AlongProvider.tsx)、[027](#change-027) |
| 035 日记管理 | 日期归档、单条文字／心情编辑与确认删除、仅清空选中日期；保留条目身份／时间／伙伴和今天草稿。修复重连恢复较新云端文档与本地 edit／delete／clear 并发时覆盖修改的问题。 | [035](#change-035)、[testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30) |
| 036 完成提示音 | 使用用户批准的 0.85 秒短铃，仅自然到时播放一次，遵守 Mute；Continue 再到时可响但不重复奖励。先停伙伴语音；离开 Result／失焦时取消待加载与正在播放的铃声。 | [completionSound.ts](../src/services/completionSound.ts)、[036](#change-036)、[素材来源](assets.md) |
| 012、017 首页伙伴 | 新增跟手横向拖动、松手吸附／短拖回弹、首尾循环、取消与旧回调保护，保留点击、箭头及纵向滚动。修复 iPhone Fabric 下固定猫／兔／狗层级，按移动中的深度更新普通 React zIndex。 | [useCompanionCarousel.ts](../src/components/useCompanionCarousel.ts)、[companionCarousel.ts](../src/domain/companionCarousel.ts)、[HomeCompanion.tsx](../src/components/HomeCompanion.tsx)、[012](#change-012)、[017](#change-017) |
| 041 扩展语音与原有提示模式 | 保留 492 段扩展录音与每活动二十句字幕；最终只保留 Occasional／On request，取消三档滑条及其新调度；原有 171 段不变。 | [ActivitySettings.tsx](../src/components/ActivitySettings.tsx)、[voiceCatalog.ts](../src/data/voiceCatalog.ts)、[语音包说明](../assets/voices-expanded/SOURCE_README.md)、[041](#change-041) |
| 041 耳机后续静音 | 修复首句后原生播放器停顿却没有完成事件导致调度卡住的问题；等待加载就绪、启动／进度超时恢复、先停旧播放器再继续，保留 Retry voice，屏蔽暂停／卸载后的迟到回调，避免重叠或补播旧句。 | [companionVoice.ts](../src/services/companionVoice.ts)、[voiceStartGate.ts](../src/services/voiceStartGate.ts)、[useCompanionVoice.ts](../src/hooks/useCompanionVoice.ts)、[041](#change-041) |

### 本次验证与范围

- 提交前 **165／165 自动化测试通过**，TypeScript 与 whitespace 检查通过；492 段音频逐一通过字节数／SHA-256 核验，静态引用与 manifest 路径集合一致。完整验证记录见 [testing.md](testing.md)。
- **用户 iPhone 验收**：首页滑动“很流畅”，修正遮挡后确认“好了”；Reload、新开 High 活动并继续使用耳机后确认“后续语音都正常了”。这些确认覆盖对应流程，不能代替其他设备与组合的验收。
- Expo Go 从本次 checkout 读取已保存文件，包括当时未提交／未跟踪的源码和资源。实际 iOS 启动 bundle 包含新频率代码与语音资源，后续录音请求返回 HTTP 200；提交不会改变正在运行的本地文件内容。
- 日记真机持久化、完成短铃的完整真机矩阵、Android、音频输出切换、VoiceOver／Reduce Motion 等仍需按 [testing.md](testing.md) 验收；Viro AR 需要 ALONG development build，不能以 Expo Go 作为 AR 验收。
- 本轮未修改依赖／lockfile、SDK、app／EAS／插件／原生配置，未触发 EAS build。001 阅读弹窗、其他暂缓需求与未验收事项没有因本次 PR 自动完成。

### 保留的提交与新增提交

| Commit | 记录内容 |
| --- | --- |
| `2ca80ce` | 活动选择、字幕、熟悉度与结果页反馈 |
| `fa4a9c2` | 批准的自然到时提示音与事件去重 |
| `ab3c701` | 日期日记与单条／按日管理 |
| `294b302` | 日记修改与云端重连的竞态保护 |
| `608f430` | 离开 Result 时停止／取消短铃 |
| `56f3cfe` | 整合已批准反馈及验证记录 |
| `0620e28` | 首页手势／遮挡、三档频率、扩展语音、耳机播放恢复及相关测试／文档 |

本次补记只更新 Markdown，沿用上述分支与 PR，不增加产品行为或修改原有功能提交。

## 修改总览

点击修改号码可跳转到详细记录。`in-progress` 也包括代码已实现、但仍待 iPhone 实机验收或修正的项目；后续状态变化时同步更新本表。

| 修改号码 | 问题 | 状态 |
| --- | --- | --- |
| [001](#change-001) | 随机诗歌弹窗、Refresh、Setup／Session 共享 | `resolved` · 2026-11-30 用户验收通过 |
| [002](#change-002) | 恢复 Home 布局与暂未实现入口 | `in-progress` · 已实现，待实机验收 |
| [003](#change-003) | Edit time 使用分钟／秒滚轮 | `in-progress` · 已实现，待实机验收 |
| [004](#change-004) | 场景放大、伙伴放置与背景控制 | `in-progress` · Home 展开入口已移除；放大／全屏暂缓 |
| [005](#change-005) | Activity settings 与选项 | `in-progress` · 最终保留 Occasional／On request；扩展内容已接入，待合并版真机验收 |
| [006](#change-006) | Mute 独立控制声音 | `in-progress` · 按 015／041 更新，完整静音组合待实机验收 |
| [007](#change-007) | 伙伴字幕及提示推进 | `in-progress` · 二十句扩展字幕，恢复原提示调度，待合并版真机验收 |
| [008](#change-008) | Continue、提前离开及奖励去重 | `resolved` · 用户已验收 |
| [009](#change-009) | 字体 fine tune 与电脑实时调试 | `unresolved` · 按用户要求暂缓 |
| [010](#change-010) | 其他页面布局、图标与素材对齐 | `resolved` · 用户已验收 |
| [011](#change-011) | 推荐页导航同排、标题在下 | `resolved` · 用户已验收 |
| [012](#change-012) | Home 伙伴切换滑动动画 | `in-progress` · 11/30 iPhone 跟手滑动已确认流畅，其他设备／无障碍组合待测 |
| [013](#change-013) | Edit time 改用 bottom sheet | `resolved` · 用户已验收 |
| [014](#change-014) | 伙伴语音包与真实播放 | `in-progress` · 扩展与恢复见 041，iPhone 耳机后续语音已确认，完整矩阵待测 |
| [015](#change-015) | 四按钮控制栏，移除 Quiet／字幕 checkbox | `in-progress` · 四按钮与原 Occasional／On request 保留，完整组合待验收 |
| [016](#change-016) | Friends、9 位伙伴详情与熟悉度 | `in-progress` · 原基础已实现；新解锁需求按 054，覆盖旧暂缓／无 demo 限制 |
| [017](#change-017) | 修复伙伴滑动中的前后遮挡 | `in-progress` · 11/30 iPhone 正反向拖动遮挡已确认修复，其余组合待测 |
| [018](#change-018) | paw 前景层级与拖动同步 | `in-progress` · 已修同步拖动，待实机验收 |
| [019](#change-019) | 统一能量描述高度，防止滑条上下跳动 | `resolved` · 用户已验收 |
| [020](#change-020) | Captions On / Off 新图标 | `in-progress` · 已批准并接入，待实机验收 |
| [021](#change-021) | Captions Off 时隐藏按需提示按钮 | `in-progress` · 按需入口保留；Captions Off 隐藏请求／耗尽控件，待真机验收 |
| [022](#change-022) | 小幅减少完成／停止页中心留白 | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [023](#change-023) | 考虑全 app 背景音乐 BGM | `unresolved` · 待讨论方案 |
| [024](#change-024) | 按钮文案整体动作／状态统一方案 | `resolved` · 11/30 用户决定不改，已关闭 |
| [025](#change-025) | 关闭 Library／History 的侧滑返回 | `in-progress` · 已禁用嵌套手势，待实机验收 |
| [026](#change-026) | 熟悉度说明改 bullets，保留现有展开／收起 | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [027](#change-027) | 每次开始活动选择时滑条初始为 Low | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [028](#change-028) | Setup 首屏可见 How to do this activity | `resolved` · 用户已验收 |
| [029](#change-029) | 提前离开按有效时长给部分熟悉度 | `unresolved` · 11/29 用户要求暂放，保留现行 5／8／10 |
| [030](#change-030) | 字幕按钮统一写 Captions | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [031](#change-031) | Invite companion、自定义目录与系统听写 | `in-progress` · 已实现，待 iPhone 验收 |
| [032](#change-032) | Library 编辑／删除自定义活动 | `unresolved` · 用户要求暂缓 |
| [033](#change-033) | 时间滚轮惯性减速与选中对齐 | `resolved` · 2026-11-28 用户确认良好 |
| [034](#change-034) | My Day 心情／日记／本地回应与 Clear 弹窗 | `in-progress` · 已实现，待 iPhone 验收 |
| [035](#change-035) | 日期日记、单条编辑删除、仅清空选中日期 | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [036](#change-036) | 自然到时提示音，遵守 Mute 与加时事件去重 | `in-progress` · 11/30 已实现及代码／浏览器检查，待真机验收 |
| [037](#change-037) | 设计帮助新用户理解 App 的 onboarding flow | `unresolved` · 全 App onboarding 暂放；AR 情境引导见 053 |
| [038](#change-038) | 当前数据的匿名 Supabase 同步与迁移 | `in-progress` · 云端与接入已准备，待实机验收 |
| [039](#change-039) | 双平台 2D AR 原生依赖与权限（P0） | `in-progress` · iOS 已 rebuild；原生挂载与跟踪待 045–051 真机验证 |
| [040](#change-040) | 统一原生开发包 rebuild 交付 | `in-progress` · 用户确认老师已 rebuild，待记录安装构建号与冒烟结果 |
| [041](#change-041) | 扩展录音／字幕与原有两种提示模式 | `resolved` · 2026-11-30 最终两模式合并版用户验收通过 |
| [042](#change-042) | Read my day 顶部日期缩小字号、保持一行 | `in-progress` · 已实现／浏览器通过，待真机验收 |
| [043](#change-043) | Edit／Delete moment 改为铅笔／垃圾桶小图标 | `in-progress` · 已实现／浏览器通过，待真机验收 |
| [044](#change-044) | My day 的 Read my day 与 With companion 同行 | `in-progress` · 已实现／浏览器通过，待真机验收 |
| [045](#change-045) | P1 · 新开发包与 AR 原生入口冒烟 | `in-progress` · iPhone build（5）相机和跟踪通过，音频待单独确认 |
| [046](#change-046) | P1 · 相机授权、能力检测与照片回退 | `in-progress` · iPhone 允许路径与 Web 回退通过，拒绝／设置恢复及 Android 待测 |
| [047](#change-047) | P1 · 屋内地面／桌面识别与平面点选 | `in-progress` · Home 实现，待真机验收 |
| [048](#change-048) | P1 · 原始 2D 伙伴的空间放置 | `in-progress` · iPhone 通过触点落位，Android 暂缓 |
| [049](#change-049) | P1 · 跟手拖动、平面边界与重新放置 | `in-progress` · iPhone 通过屏幕抓取调整，Android 暂缓 |
| [050](#change-050) | P1 · 接入活动会话与相机生命周期 | `in-progress` · 已接入 Home／Setup／Session，待 iPhone 验收 |
| [051](#change-051) | P1 · 双平台真机与 demo 回归 | `in-progress` · 软件回归已过，待 iPhone；Android 真机暂缓 |
| [052](#change-052) | P2 · AR 界面定稿与 004 场景控制 | `in-progress` · 布局已实现，待 iPhone 审核 |
| [053](#change-053) | P2 · 首次使用 AR 的情境引导 | `in-progress` · 按情境提示已接入，待 iPhone 验收 |
| [054](#change-054) | Friends 随机解锁、可选新伙伴、Home 三槽位与 99 分 demo | `in-progress` · 解锁／重启／选择流程已过 Web，待 iPhone |
| [055](#change-055) | Home 右上角 Friends 改为纯图标 | `in-progress` · Home 图标已实现，待 iPhone |
| [056](#change-056) | Choose an activity 首屏三张等高建议卡 | `in-progress` · 等高布局 Web 通过，待 iPhone 复验 |
| [057](#change-057) | 修复新伙伴的云同步，重试提示移到页底 | `in-progress` · Supabase 迁移已部署，Web 与自动化通过，待 iPhone |

创建日期 2026-11-19。

本文件供后续修改 app 时参考。修改项按首次提出日期升序排列，同日按提出顺序编号。记录用户已确认的范围，并明确标注待审核的设计决定；写入计划不代表开工或验收。

状态定义如下。

- `unresolved` 已确认需求，尚未开始实现或尚未验收通过。
- `in-progress` 正在实现或验证。
- `resolved` 实现完成并完成相应验证，记录验收结果。

## 已确认的整体约束

- **2026-11-30 AR 启动顺序**：用户确认老师已 rebuild。按 [045–046](#change-045) 新包／相机 → [047](#change-047) 水平面 → [048](#change-048) 原始 2D 伙伴 → [049](#change-049) 拖动／重新放置 → [050](#change-050) 活动集成 → [051](#change-051) 双平台真机回归。随后审核 [052](#change-052) UI、[053](#change-053) AR 上手提示。先保留可继续活动的照片模式；与 AR 无关的待办维持各自状态并暂放。此记录为 11/30 的计划，12/01 首批进展见 [045–046](#change-045)。

- **2026-11-30 最新偏好确认（覆盖同日较早建议）**：001 以 demo 完整为优先，取消精选名单审核前置条件，改为两处入口共用随机取诗弹窗及 Refresh，由用户自己负责；026 只用 bullets 并保留现有原位展开／收起，不用弹窗；035 日期下拉／编辑文字和心情／保存编辑时重算该条固定回复／单条确认删除均获确认，但 **Clear 仅作用于当前查看的那一天**，不清整个历史；036 按本项已确认的自然到时、Mute 与 Continue a little longer 规则推进。此为早期队友交付决定；老师已完成 rebuild 的最新状态见 [040](#change-040)。

- **2026-11-30 最新协作决定**：024 整体动作／状态统一方案不再修改，按用户决定关闭；030 的 Captions 单行文案独立保留。**更新后的队友范围仅为 021、022、030、026、027、035、036；001 由用户负责，不交给队友。**授权交接不等于已经开工，仍按实际实施／验证更新各项状态和顶部表格。035 的旧“暂缓”仅对过去日期与单条管理解除，LLM 继续取消。队友工作限定 JS／TS／UI／现有资源与存储能力，不改 dependency／lockfile／原生配置／权限／插件／构建身份；若需求确实需要原生变更，先报告并由原生准备负责人单独处理。完整给队友 AI 的 handoff 由聊天提供，不另存 repo。

- 2026-11-29 最新决定：Supabase 仅迁移当前代码已经实现且已持久化的数据；采用同设备持久匿名身份，不加邮箱登录／profile page。029 暂缓，035 LLM 取消，保持 pre-written responses。AR 目标为 iOS＋Android，使用原有 2D 美术，不制作新 3D 模型；随后用户批准全部 P0，已准备 AR 原生依赖与配置；实际交互属 P1，仍不为尚未实现的功能建云端数据结构。当前方案见 [Supabase setup](supabase-setup-plan.md)。

- 2026-11-20 最新授权：修正 018 连续跟手；实施 016 列表、9 位伙伴详情与熟悉度循环，解锁暂缓；008、010、011、019 经用户验收标记 resolved。020 仅生成预览待批准，021 待确认，022 仅记录。

- 2026-11-20，用户授权按 018 → 019 → 015 顺序实施；代码与浏览器验证现已完成，实机验收待确认。其他待办不因本次授权自动开始。
- 2026-11-19，用户确认 002–010 可以写入本文件，先后授权实现 002–003、005–007。本轮再授权实现 008、010–012；001、004、009 继续暂缓。013 bottom sheet 本轮先记录，014 本轮检查素材，等待用户补齐后再接入音频。
- Haoran 电脑上的 app 仓库位于 `/Users/haorangao/Desktop/Stanford/CS 147L/ALONG`，不是 Lyra 当前电脑的目录；Lyra 本轮实际 checkout 见上方交付记录。本文件现位于 ALONG/docs，供团队后续实现参考；历史原位置为 CS 147/A8。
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

## 001 随机诗歌弹窗、Refresh 与 Setup／Session 共享阅读

- **2026-11-30 最新验收：`resolved`**。用户确认集成版本已验收无问题；下方“待 iPhone 验收”属于此前实现阶段记录。

- 首次提出日期 2026-11-19；最新实施 2026-11-30。状态 `in-progress`：已完成实现及浏览器验证，等待用户 iPhone 验收；后续用户授权提交，001 已记录为 `026eb26`。
- **负责人：用户自己；从给 project partner／其 AI 的 handoff 移除。** 队友可改其被分配的 Session 控件，但不要实施／删除／覆盖本项阅读功能；双方在 SessionScreen 的改动需最小化并协调合并。
- 适用活动 `Read a little page`，activity ID `read`。原先固定 Wordsworth／仅 Setup 内联展示的行为已替换为随机诗歌、共享弹窗及当前活动内存状态。

### 最新产品目标与入口

1. 完整 demo 优先。用户可以读自己事先准备的材料；没有材料时，Setup 或正在进行活动的页面都能取诗。API 诗歌是可选帮助，不要求先取得 poem 才能 Start。
2. 将整个 ReadingCard 的阅读展示改为 **pop-up / Modal**，Setup 与 Session 复用同一套弹窗和状态组件，不各建一个独立取诗器。
3. Setup 中 `Find something to read` 入口放在 `How to do this activity` 上方。
4. Session 中 `Open the reading` 入口放在 **Pause／Mute／Captions／Finish 四按钮控制栏与 Activity settings 之间**。未在 Setup 取过诗时，从此处也能首次取诗。
5. 弹窗显示诗名、作者、正文、来源；增加 **Refresh 按钮／图标，用于 another poem**，并有清楚的关闭入口。长文在弹窗内部滚动；外观复用现有字体、颜色、图标和 Modal 设计，不扩展为新的阅读导航页。
6. 同一次活动中，Setup 已取得 A → Start → Session 打开仍为 A。关闭弹窗只是关闭视图，不丢掉当前诗；暂停／恢复、重渲染、再次打开不能自动换诗。用户明确点 Refresh 才换诗；跨 app 重启保存诗歌不在当前需求内。
7. 阅读本身就是该活动，沿用不新增自动暂停的建议；保持现有手动 Pause 状态及 App 后台暂停逻辑，不因为弹窗开启／关闭擅自重置计时。

### 随机内容与 API：取消精选清单审核前置条件

- 用户接受只用英文短诗，但没有时间审核精选候选名单。**能随机取得诗歌是本轮核心验收，不能因等待人工选诗或复杂风格过滤阻塞 demo。** 旧方案要求先确认精选名单／题材／长度的部分已被此次决定覆盖。
- 继续用 PoetryDB 的真实外部 API，不引入 LLM、翻译服务或新的 key；来源和作者需要如实显示。
- 2026-11-30 核对 [PoetryDB 官方 API 文档](https://github.com/thundercomb/poetrydb/blob/main/README.md)：有 `random` 及 `linecount` 字段，并文档化行数区间／最大行数与 random 的组合，例如 `/linecount,random/-20;1`；没有独立 language 或风格字段。作者资料中的 themes 不能当作诗歌风格筛选接口。
- 实施时优先验证随机短诗的组合接口；行数上限可用则用，若线上端点不支持／无结果，则采用普通随机取诗，不为语言／风格／长度额外建筛选系统。英文来源可沿用现有 PoetryDB 英文诗歌语料，不能声称调用了不存在的语言参数。
- **实际联网验证已更新**：命令行读取曾返回 HTTP 403，但正常 Chrome 访问组合接口并重新加载成功返回不同诗歌；临时隔离的真实 App 浏览器预览也成功初次取诗及 Refresh。当前优先使用 `/linecount,random/-20;1`，失败退回 `/random/1`，所有尝试共享八秒超时；Refresh 连续重复最多尝试三次，仍重复则保留原诗并提示重试。没有添加代理、key、硬编码诗歌 fallback 或额外语言／风格筛选。

### 状态、数据连续性与验收

- 初次打开而没有现存诗歌时才取诗；已有诗时只打开，不重复请求。Refresh 要避免重复并发和旧响应覆盖新响应；避免紧邻重复可做有限次重试，不能无限请求。
- 第一次请求失败显示重试；Refresh 失败保留上一首可读内容。关闭时取消未完成请求且不丢已成功取得的内容；计时与活动流程不依赖 API 成功。
- 把当前诗歌从两个独立 ReadingCard 实例中提到适当的共享状态／当前活动上下文；具体代码组织由本项实施时决定，不为它添加 Supabase 表或跨设备同步。
- 检查两个入口的指定位置、弹窗开关／内部滚动、首次取诗、Refresh、相同诗歌跨页面连续性、无诗直接开始活动、失败／取消／快速点击，以及关闭后重新打开保持内容。
- 回归 028 的 Setup 首屏说明入口可发现性、计时／暂停、字幕、声音、收藏、历史和奖励去重。预计涉及 poetry service、ReadingCard、SetupScreen、SessionScreen、共享状态及 poetry tests。

### 2026-11-30 实施与验证（未 commit）

- `poetry.ts` 改为随机短诗优先、普通随机 fallback；校验任意有效诗名／作者／正文，保留空行与来源标注。涵盖 HTTP／格式／大小错误、取消／超时和有限重复重试。
- `readingStore.ts` 保存当前阅读流程的内存状态；Setup 与准确的 session ID 关联。初次打开才请求、重新打开保留内容、Refresh 失败保留原诗；取消和新流程都隔离旧响应，不持久化或上传诗歌。
- `ReadingCard.tsx` 改为复用现有视觉样式的 Modal，带关闭、内部滚动和 Refresh。Setup 入口移到说明上方，并测量新增入口高度以保留首屏说明；Session 入口位于四按钮后、Activity settings 前。
- `AlongProvider.start` 仅新增返回 session ID；未改变计时、声音、字幕、历史／熟悉度逻辑。`SessionScreen` 仅新增 import 与阅读入口，便于与队友合并。
- TypeScript、全部 **127 tests**、`git diff --check` 和真实项目 Web export 通过。新增／更新 poetry 与 reading-store 测试覆盖接口 fallback、重复／格式／取消／超时、跨页面共享、无诗直接开始、关闭／重开、并发／过期响应及失败保留。
- 使用临时独立 localhost:8082 预览，关闭云连接并与真实手机数据隔离。真实 API 成功；390×844 Setup 两入口完整可见；320×568 弹窗可滚动且按钮可用；取诗 → Refresh → 关闭／重开 → Start → Session 保持同诗通过。计时在弹窗内继续（2:57 → 2:52）；手动暂停后开关弹窗保持 2:47；15 秒活动在弹窗打开时自然完成并关闭弹窗、进入完成页，保留原奖励流程。
- 证据在 repo 外 `CS 147/A8/verification-001`。iPhone 真机触控／Modal 与网络仍待用户验收；不把浏览器验证当作真机验收。未更改任何 dependency、lockfile、原生配置／权限、AR 或云存储 schema；未 commit／push。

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

> **2026-12-01 最新决定**：移除 Home 场景卡右下角的 `Expand scene` 按钮及占位弹窗入口；页面内放大与全屏本阶段暂缓，也不把展开入口移到其他页面。下文保留为 11/19 的历史方案。真实相机与放置见 [045–051](#change-045)，当前场景布局见 [052](#change-052)。

- 提出日期 2026-11-19。
- 确认日期 2026-11-19。
- 状态 `unresolved`。

### 当前差异与基准

`src/components/ActivityScene.tsx` 为固定高度背景加静态伙伴，缺少放大、拖动/点击放置、字幕覆盖和背景控制。当前 Figma 的放大是页面内扩大场景，不是新的系统全屏页面。用户确认以运行原型为准，故本项默认恢复页面内放大。

### 11/19 历史方案（放大已由 12/01 决定暂缓）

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

### 2026-11-30 iPhone 滑动手势跟进

- 用户在手机上报告首页必须点击才能换伙伴，希望直接滑动；代码确认 012 此前只实现了点击后的移动动画，并没有横向手势。
- 在伙伴大图和名称栏接入单指横向拖动，拖动直接驱动三位伙伴共用的位置值；松手按距离／速度切换，短距离回弹，左右循环，取消不保存。保留点击、箭头、纵向滚动、原素材和座位。归位仍为 270ms，改为立即减速的 ease-out，避免松手后再次缓慢起步；减少动态效果开启时直接落位。
- 原生动画读取位置可能晚于松手或下一次操作，控制器会忽略过期回调；快速点击归位到最近的等价座位，不累积多圈旋转。
- 用户在 iPhone 上反馈滑动“很流畅”，同时发现交替遮挡问题；遮挡按 017 下方记录单独修正。其他原生触摸／无障碍组合不据此声称全部验收。

<a id="change-013"></a>

## 013 Edit time 改用 bottom sheet

- 提出日期 2026-11-19。
- 状态 `resolved`（2026-11-20 用户确认验收通过）。
- TA 反馈：Edit time 打开时有暗绿色半透明背景随面板一起向上移动，视觉不美观。
- 后续尝试 React Native bottom sheet：遮罩固定覆盖屏幕，仅底部内容面板滑入；保留现有分钟/秒滚轮、No timer、校验和 Save/Cancel。
- 优先保证 iPhone 手势、底部安全区、滚轮与面板拖动不冲突；背景点击/下滑关闭不得意外保存。不要为了替换弹层重做时间选择逻辑。
- 实施前核对已有依赖和 Expo 兼容性，再决定使用已有 React Native 能力或适配当前项目的 bottom sheet 库；如需新增原生依赖，应明确 development build 是否需要重建。
- 验收：遮罩不随面板移动、打开关闭顺畅、滚轮正常、无计时/边界/取消不保存、较大系统字体与小屏不遮挡。

### 2026-11-20 当前实现（更新）

- 本次授权实施 013；历史“仅记录／未实现”说明保留为历史。新增可复用 `src/components/BottomSheet.tsx`，DurationEditor 复用它；不新增 npm/原生依赖。
- Modal 使用 animationType none；全屏遮罩固定在绝对定位层，仅渐变透明度。面板独立从底部滑入/滑出，关闭动画结束后卸载，不再把暗绿色背景一起滑上屏幕。
- 遮罩点击、Cancel、右上关闭、系统返回、可访问 Escape 均取消、不保存；Save time 才提交。顶部手柄向下拖动足够距离或速度可取消，短拖动回弹；手柄不包住滚轮，避免夺取 Minutes/Seconds 滚动。
- 复用 003 的 15 秒–60 分钟边界、分钟／秒滚轮、No timer、草稿取消/再打开恢复、当前字体及素材。面板最大高度 92%，小屏内容可滚动，底部安全区保留；支持 Reduce Motion。
- 本轮不改 Invite 页面，也不执行 Studio 新增的 027–030。状态 in-progress，实际触摸/滚轮/下拉和 iPhone 安全区待验收。

本轮验证：TypeScript 通过；Web 实际验证取消保留旧值、保存 15 秒与 60 分钟、No timer 保存与恢复、Cancel/Escape 关闭、390×844 与 320×740 布局；面板关闭动画结束后卸载。No timer 补齐 aria-checked，让浏览器读屏和原生选中状态一致。截图留在 CS 147/A8/verification-013-025（未加入 repo）。iOS/Android/Web 导出通过；未直接验证 iPhone 的面板下拉、滚轮手势和返回识别器，因此 013/025 均不标 resolved。Library/History 的显式返回入口已在 Web 验证。本轮没有新增依赖、commit 或 push。

### 2026-11-20 手柄下拉反馈与修复

- 用户反馈顶部手柄无法下拉取消，要求做好动画并保留上方阴影点击取消。
- 修复手柄交互：48px 高、全宽且不被压缩的独立触摸区，从触摸开始立即捕获 responder，禁止父级/原生视图抢占；手柄视觉条 pointerEvents none，触摸层 collapsable false，PanResponder 用稳定实例保留。
- 面板直接跟随向下的拖动位移；达到较短的距离阈值（最多 72px）或快速下甩时取消；短拖动回到顶部。关闭从当前位移继续滑出，目标使用面板实测高度，不再把整个屏幕高度作为关闭距离。保留固定遮罩与独立淡出，原 Cancel/Save/遮罩行为不变，滚轮区不接管下拉手势。
- 浏览器实际验证：手柄拖动 156px 后面板关闭，短拖 8px 后仍展开；点击上方阴影后关闭。未保存时长，Setup 仍为 1:00。028 的首屏与长标题检查同轮完成。
- TypeScript 与三平台导出检查通过；iPhone 真机拖动/滚轮冲突待复测，013 保持 in-progress。此次未 commit/push。

2026-11-20 用户验收：013 与 028 均确认良好，标记 resolved；上方待验收说明为本次确认之前的历史。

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

- **2026-11-30 最终修正**：用户否决三档自动语音替代；Companion prompts 继续为 Occasional／On request，四按钮与 Mute／Captions 独立控制保留。扩展语音内容与验证见 [041](#change-041)。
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

> **2026-11-30 最新范围变更**：用户要求实现真实随机解锁，并明确加入 `Unlock friend demo` 将当前熟悉度设为 99。后续实现以 [054](#change-054) 为准；本节“解锁暂缓”“不加入 unlock demo”、旧 under-construction 弹窗及旧里程碑规则仅保留为历史，不得当作阻止新需求的指令。当前代码尚未实施 054。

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
- 状态 `in-progress`（2026-11-21 用户授权实施；代码与浏览器验证完成，待 iPhone 验收）。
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

### 2026-11-21 实现与验证记录

- 根因：旧代码 `zIndex: selected ? 2 : 1` 在点击时立即切换层级，位置和缩放却继续做 270ms 过渡，导致刚被选中的后方伙伴提前盖住仍处于前景的伙伴；快速切换时目标状态与实际移动位置更容易错位。
- HomeCompanion 现在用同一组 normalized seat 动画值：水平座位负责 x，前景深度同时驱动 y、scale、shadow 和 zIndex。层级随实际深度变化，而非直接根据 selected 置顶。保留原始座位坐标、图片、缩放比例、270ms 和 ease-in-out；没有隐藏伙伴、淡入淡出或新增素材。
- zIndex 在动画图中取整，避免 Web 不接受小数层级；使用 Native Animated 已支持的 multiply/subtract/modulo/interpolation，不增加 JS 每帧 listener、React render 或定时切层。Native 继续使用 useNativeDriver。
- AR preview／Expand scene 层级统一高于伙伴，保留原控件位置与触摸范围。伙伴依旧固定 key、box-none 外层和原有中心 hit area。
- 动画中再次选择时停止旧动画，从当前位置继续，位置／缩放／层级一起接到最新目标；没有旧完成回调抢回层级。Reduce Motion 直接设最终座位与深度。
- 原型核对：本轮重新打开运行 Figma 原型，核对三位原图和前后座位；已有原始 CSS 明确为 270ms ease-in-out。Figma MCP 的 design／motion／screenshot 均受 Starter 额度限制，没有声称重新取得精确图层或关键帧数据。本项按用户的 017 反馈改进移动时遮挡，不改变静态设计。
- 验证：93 项现有测试、类型检查、iOS／Android／Web 导出及 whitespace 检查通过。没有为纯视觉属性新增镜像测试；采用实际 DOM 帧采样检查移动中的层级。
- 在 repo 外使用当前 HomeCompanion 的副本，**只将时长从 270ms 放慢到 2700ms** 便于采样：六个方向（Rabbit→Tabby→Sleepy→Tabby→Rabbit→Sleepy→Rabbit）共 982 帧，移动中有 827 帧；逐帧比较每位伙伴的实际脚部位置与 zIndex，没有发现更靠前伙伴被更靠后伙伴盖住。连续 5 次中途改选另外采样 197 帧，其中 121 帧三位都仍在移动；层级检查无倒置，最终落到最新选择。测试副本开 Reduce Motion 后一步落位，没有持续中间层级。
- 正常速度 app 在 390×844／320×740 验证六个方向、Previous／Next 首尾循环、直接点击三位伙伴、最终选中状态、无横向溢出、Expand 层级和无 app console warning/error。最终选择恢复 Rabbit，未修改活动／日记／熟悉度。
- 验证材料：CS147/A8/verification-017/ 的 frames.json、normal-speed.json、home.jpg、tests.txt、export.txt。慢放页面只在 /private/tmp/along-017/verification，不进入 ALONG，不加入测试按钮或用户数据。
- 本轮仅改 `src/components/HomeCompanion.tsx`、`src/screens/HomeScreen.tsx`、本 Markdown 和 `docs/testing.md`。保留此前所有未提交修改；无依赖／app 配置／产品素材变更，无 commit／push。
- iPhone 原生实际遮挡、快速触摸切换和系统 Reduce Motion 仍需用户验收。Web 帧采样与 Native 导出不是实机已验收，017 保持 in-progress。

### 2026-11-30 iPhone 固定图层顺序跟进

- 用户实机反馈：滑动已经流畅，但交替时穿模，看起来总是猫高于兔子、兔子高于狗。当前 RN iOS Fabric 源码确认：native Animated 直接更新视图属性，不经过按 zIndex 排序的 shadow-tree commit；旧动画图里的 zIndex 因而不能可靠重排原生兄弟视图。此前 Web 验证不足以排除这个原生问题。
- 位置、大小和阴影继续由共享动画值驱动；按实际动画深度计算三位伙伴的排列，只在排列变化时提交普通整数 zIndex，让 Fabric 真正重排。没有逐帧 React 重绘、定时猜测交叉点、永久置顶、隐藏伙伴或新增依赖。监听会在卸载时清理，减少动态效果和首帧也有正确初始排列。
- 增加负数循环的归一化，保持向右滑过第一个伙伴时不同原生后端结果一致。137 项测试、类型和 whitespace 检查通过；当前 Metro 的 iOS 代码包返回 HTTP 200。
- 用户重新加载后确认遮挡“好了”，本次首页手势和固定图层问题已通过该次 iPhone 反馈验收。未声称额外完成全部无障碍或 Android 实机检查。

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

## 021 Captions Off 时同时隐藏按需提示按钮

- **2026-11-30 最终修正**：用户要求保留按需模式。Ask for a prompt／All prompts shared 保留，Captions Off 时隐藏；提示序列扩展为二十句，其余交互规则继续保留，见 [041](#change-041)。
- 提出日期 2026-11-20；本次实施日期 2026-11-30。状态 `in-progress`，代码与浏览器检查已完成，仍待真机验收。
- 涉及文件：`src/components/SessionCaptions.tsx`。
- 字幕关闭直接隐藏 caption overlay，Ask for a prompt 和 All prompts shared 均不显示；重新打开仍使用原 promptIndex，不重置音频、暂停或提示序列。320px 浏览器验证两种状态均隐藏，重新打开保留第三条及耗尽状态。
- 共同测试与原生限制见 [testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30)。本次不标为 resolved。

<a id="change-022"></a>

## 022 小幅收紧 Activity complete / stopped 的中心内容留白

- 提出日期 2026-11-20；本次实施日期 2026-11-30。状态 `in-progress`，代码与浏览器检查已完成，仍待真机验收。
- 涉及文件：`src/screens/ResultScreen.tsx`。
- 外层与 outcome 间距从 14 收到 12，中心自适应区域缩短 24；保留 220px 原图、字体、按钮与结束文案。停止页的小屏排版已检查；完成页及带专用结束文案的检查见 testing.md。
- 共同测试与原生限制见 [testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30)。本次不标为 resolved。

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
- 当前状态 `resolved`（2026-11-30 用户明确决定不需要修改，作为已关闭事项保留历史；不是已实现统一动作文案）。
- Pause、Mute、Finish 表达点击后的下一步动作，Captions On / Off 表达当前状态，当前表达方式不一致。
- 后续先讨论是否统一为动作（例如 Show captions / Hide captions），或采用明确区分状态与动作的表达；没有批准任何具体新文案，不提前改字或图标。
- 保留 020 已批准图标与按钮底色要求：只有 Pause / Resume 为绿色，其余保持白色。

### 2026-11-30 用户决定：不再修改

- 用户确认“024我觉得不需要改了”。取消这条整体动作／状态文案统一提议，不因此改 Pause／Mute／Finish 的文字、图标或逻辑。
- **030 独立继续**：用户同时交由队友实施 030，所以 Captions On / Off 简化为单行 Captions 的明确需求没有取消；继续用图标及可访问状态表达开关。

<a id="change-025"></a>

## 025 Library／History 仍可侧滑返回（018 的遗漏范围）

- 提出日期 2026-11-20。
- 状态 `in-progress`（2026-11-20 已实现并完成浏览器检查，待 iPhone 实机验收）。
- 用户实测 Library、History 似乎仍能侧滑返回，希望后续取消。
- 代码核查：它们位于 `src/app/discover/_layout.tsx` 的独立嵌套 Stack，这里的 screenOptions 尚未设置 `gestureEnabled: false`；根 Stack 的关闭不自动覆盖该子导航器。
- 后续在嵌套 Stack 禁用返回手势，保留显式返回／Home 按钮。作为 018 关闭侧滑的剩余验收范围记录，不能因根 Stack 已修改就宣称全 app 实机已关闭。
- iPhone 验收 Library／History 从边缘及内容区域右滑、返回按钮，以及 Choose an activity 的 Low → Medium 连续拖动。当前不新增手势、不改变导航顺序。

### 2026-11-20 当前实现（更新）

- 本次用户授权直接实施；在 `src/app/discover/_layout.tsx` 的嵌套 Stack 设置 `gestureEnabled: false`，覆盖 Library、History 与推荐页的导航器默认手势。
- 根导航已按 018 关闭；此次补齐子栈。保留按钮导航和页面转场。浏览器不能模拟 iOS 原生识别器，状态保持 in-progress，待 iPhone 分别从 Library／History 边缘右滑复测。

<a id="change-026"></a>

## 026 How familiarity works：bullets，保留现有展开／收起

- 提出日期 2026-11-20；本次实施日期 2026-11-30。状态 `in-progress`，代码与浏览器检查已完成，仍待真机验收。
- 涉及文件：`src/screens/FriendsScreen.tsx`。
- 原位 accordion 内改为五条 bullets，保留 expanded 状态与原计分／重置／construction 说明，不添加弹窗或新解锁。320px 页面已检查展开、收起、重开和可读性。
- 共同测试与原生限制见 [testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30)。本次不标为 resolved。

<a id="change-027"></a>

## 027 每次新活动选择从 Low 开始

- 提出日期 2026-11-20；本次实施日期 2026-11-30。状态 `in-progress`，代码与浏览器检查已完成，仍待真机验收。
- 涉及文件：`src/domain/discovery.ts`、`src/state/AlongProvider.tsx`、`tests/domain.test.ts`。
- 新的 discovery 初始化同步返回 Low 和 fresh suggestions。Home Activities 与完成页 Choose another activity 是新流程；Library／History／Setup 返回不调用重置。浏览器已检查从 High＋Refresh 逐一返回后三张建议和 Undo 不变，再从 Home 开始时 Low／paw／文案／推荐同步回到初始状态。
- 共同测试与原生限制见 [testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30)。本次不标为 resolved。

<a id="change-028"></a>

## 028 Studio 9：Setup 首屏能看到活动说明入口

- 提出日期 2026-11-20，状态 `resolved`（用户确认验收通过）。
- 将 How to do this activity 入口放入首屏可视区域，用户无需先向下滚动才能发现。不是要求所有展开步骤都在首屏放下。
- `Page` 提供可视滚动区域 onLayout；Setup 实测标题、时间行、Start together、说明入口的高度，扣除间距/边框/上下 padding，将剩余高度分给场景图。保留原字号、素材、控件顺序及按钮尺寸，不通过隐藏入口或截断长标题解决。
- 场景图高度为 160–500px，短屏时伙伴图按比例缩小以完整放入场景；长标题换行会重新计算可用高度。说明展开后允许正常滚动，其完整内容不影响首屏预算；极端小屏/极大字体下仍允许内容滚动以避免截断。
- 实测 390×844：说明入口 top 763 / bottom 823；320×740：top 659 / bottom 719，均首屏完整可见。320px 下另测 photo、read、collage 的长标题/专用内容，入口 bottom 都为 719；展开步骤正常显示。
- 涉及 `src/screens/SetupScreen.tsx`、`src/components/ui.tsx`、`src/components/ActivityScene.tsx`；验证材料在 CS 147/A8/verification-013-028。iPhone 安全区和系统大字体仍需实机确认，不标 resolved。

2026-11-20 用户验收：013 与 028 均确认良好，标记 resolved；上方待验收说明为本次确认之前的历史。

<a id="change-029"></a>

## 029 Studio 9：Leaving Early 的部分熟悉度

- 提出日期 2026-11-20，状态 `unresolved`；方向已记录，计算细节待确认，本轮不改代码。
- 用户要求提前离开按已进行时长给予部分熟悉度；未来将覆盖 008/016/015 中“提前离开固定 0 分”的旧规则。当前运行代码仍为 0 分。
- 待确认建议：计时活动用有效活动时长 / 目标时长 × Low 5 / Medium 8 / High 10，暂停/后台时间不计入；取整方式、极短时长最低分、No timer 的分母、加时后的目标、Continue 已领奖后退出均需明确。
- 同步修改离开确认文案、stopped 结果、历史记录和 Profile 解析（目前只接受 5/8/10 奖励）、熟悉度说明与 100 分阈值。保存最终结算/去重凭据，即便部分奖励为 0 也不能重复领奖或通过多次退出叠加奖励。
- 增加计时边界、暂停、加时、无计时、重复退出、重启、Continue 以及累计满 100 的有意义测试，方案确定后再实施。

### 2026-11-29 用户最新决定

- 暂放，尚未决定实施部分熟悉度；状态仍 unresolved。
- 当前及本轮 Supabase 接入严格按代码：完整完成 Low +5／Medium +8／High +10，提前离开 0，Continue 不重复奖励。此次不为部分熟悉度建设字段、结算接口或改旧历史。

<a id="change-030"></a>

## 030 字幕按钮统一为单行 Captions

- 提出日期 2026-11-20；本次实施日期 2026-11-30。状态 `in-progress`，代码与浏览器检查已完成，仍待真机验收。
- 涉及文件：`src/screens/SessionScreen.tsx`。
- 可见文案始终 Captions，限制单行；读屏标签保留 Captions On／Off，selected／aria-pressed 与批准的状态图标不变。320px 检查标签未换行，只有 Pause／Resume 为绿色，其他三个按钮白色。SessionScreen 修改局限于此，不触碰用户负责的 001。
- 共同测试与原生限制见 [testing.md](testing.md#peer-feedback-021022026027030035036-2026-11-30)。本次不标为 resolved。

<a id="change-031"></a>

## 031 Invite Sleepy / companion 任务流

- 提出日期 2026-11-20，状态 `in-progress`。用户已批准本节最新范围并授权实施；前面的计划与待批准标记保留为历史。
- 视觉与交互以当前运行 Figma prototype 为准，用户的键盘听写及统一 duration bottom sheet 偏好优先。保留字号、颜色、图标、插画、文案和原流程，不擅自设计聊天 AI、服务器或上传录音。
- 参考 Figma `TMWUATmc7UnVC3Wdv5RoK1` / code node `2256:3`，及之前已读取的原型 app.js 中 invite → acceptInvite → customTask → setup/running 流程。本次重新请求 Figma context 时遇到 Starter MCP 额度限制；以下是基于已取得源码的实施方案，不宣称本次已重新试玩全部 Invite 画面。正式实现前重新核对运行原型的 Invite UI、conversation.js、原图与实际尺寸，尤其输入页/接受反馈/保存选项/返回行为；未取得的设计细节不靠猜测补齐。

### 计划 A：页面与导航

1. Home 的 Invite {当前伙伴} 从占位弹窗改为真实入口；页面伙伴名字/原始插画随 Sleepy、Rabbit、Tabby 选择变化，不为锁定伙伴开放入口。
2. 新增 InviteScreen 与 route，按原型提供邀请活动文字输入、duration、原型的保存/发送入口和接受反馈；不把 Invite 改造成自由聊天。保留 Back/Home，未发送草稿的返回行为按原型核对。
3. 文本 trim、空内容与原型长度限制/验证一致（已读 app.js 的持久化上限为 240 字符，完整验证仍需读取 conversation 模块）；给出清楚错误提示，不创建空活动或重复发送。
4. 发出邀请后创建稳定 custom ID，将用户活动带入现有 Activity setup → Start together → Session → Result，复用计时、设置、声音/字幕、退出确认和熟悉度去重，不另建一套计时器。
5. 原型有 Edit activity 与 save config。先核对保存 checkbox/收藏位置及接受反馈真实行为，再按原型实现；编辑已保存活动的未保存变体应创建新定义，不偷偷覆盖原保存版本。

### 计划 B：语音输入使用系统键盘听写

- 不显示单独 Voice input / Record 按钮，也不显示录音页、波形或额外 Send recording。
- 使用正常多行 React Native TextInput（标准文本键盘、非密码）；系统键盘的听写输入通过 onChangeText 进入同一个 draft，用户能修改、追加、删除，确认后才发送，不自动提交。
- iOS 原生键盘支持键盘麦克风听写，不需要 app 自建语音转文字服务；Apple 官方说明支持在可输入文字处听写：[Dictate text on iPhone](https://support.apple.com/en-kw/guide/iphone/iph2c0651d2/ios)。需用户启用 Settings → General → Keyboard → Enable Dictation。
- 麦克风是否出现、具体位置、语言、网络与可用性由系统/用户键盘设置管理，app 不能强制把它放到右下角或远程启用。系统听写不可用时仍可打字，不新增假的麦克风控件。
- 推断的实现方式：正常 native TextInput 接受系统听写的输入即可；此交互必须在实际 iPhone + Expo Go / development build 验证，浏览器不能证明原生键盘听写可用。
- 本阶段不安装 speech-recognition 库、不请求 app 录音权限、不把 audio 送至第三方、不改现有 expo-audio 的仅播放配置。若以后要求 app 自己控制转写，再独立评估权限/依赖与需求。

### 计划 C：Duration in minutes 复用 013

- 用可点击的当前时间摘要替代数字 text input；点开同一个 DurationEditor / BottomSheet，复用 Minutes/Seconds wheels、验证、Save/Cancel 和 No timer（是否显示以 Invite 原型支持范围为准）。
- UI 可以显示分钟摘要，但领域数据统一存整数秒或 null，不再用浮点分钟字符串做时长源。保留秒选项的一致性；15 秒–60 分钟边界继续复用现有规则，原型默认时长在正式读取时核对（app.js fallback 120 秒）。
- 只在 Save 时提交草稿；取消/下拉/点遮罩保留原时长。关闭键盘后打开面板，避免键盘与面板叠加遮住内容；发送时使用已保存时长，不读取未提交草稿。

### 计划 D：活动模型、历史与资源

- 当前 ActivityId、activityById、Provider start、SessionScreen、Setup、History、收藏、parseProfile 与语音映射偏向 18 个静态活动，需统一解析 bundled + custom catalog，不能只把 custom ID 塞入路由。
- 增加本地 custom 定义与稳定 ID（title、seconds/noTimer、必要的原型元数据），从原型得知 custom 默认 low/window；实施前核对，避免自行推断奖励强度。
- 先恢复自定义定义，再解析引用它的收藏/历史；即使活动未收藏，也保留足够定义/快照供 Recently done 重启后显示，避免 parseProfile 以 unknown ID 丢掉记录。更新自定义活动保留所选伙伴、熟悉度和旧去重凭据。
- 原型支持已保存定义与临时变体，落实删除/编辑/收藏语义后再扩展 Profile，并做兼容迁移；不清空用户资料、不引入 Supabase。
- 复用当前伙伴原图及原型 custom composition；不把某个默认活动的专用姿势冒充自定义活动。声音优先核对已提供的 9 段 custom-* MP3（3 伙伴 × 3）；逐句与原型 custom captions 校对后静态映射，不能用 18 活动的其他语音代替。
- 与 029 部分奖励尚未确定的规则分开：Invite 实施时复用届时已批准的统一结算机制，不另设奖励规则。

### 计划 E：顺序与验收

1. 重新读取/试玩当前 Figma Invite flow 并建立逐屏对照，确认所有原图及文案。
2. 先做纯数据 custom catalog、验证、持久化与迁移；为引用/重复发送/重启去重写测试。
3. 实现 Invite 文字输入、接受反馈、共享 duration sheet 与系统键盘输入；接通已有 Setup 和 Session。
4. 接入收藏、编辑、History、原始 custom captions / voices，再验证返回路径与状态保存。
5. iPhone 实测系统听写、中英文文本修正、长文与空文、KeyboardAvoidingView/安全区、时长取消保存、3 位伙伴和计时/无计时；验证 pause/resume/mute/captions/early exit/Continue、重启后历史可用。
6. 浏览器验证布局与数据流程，iOS/Android/Web 导出；不把 Web 输入测试当成完成原生听写验收。完成后由用户验收，不在本轮提前标为 resolved。

### 2026-11-20 新讨论：自定义活动的归属与保存语义（建议，待批准）

**历史讨论：本段是批准前的建议快照；当前范围以本节末尾“用户确认与实际实现”为准。All activities 分组建议未被采纳，Edit/Delete 移至032。**

#### 已核对的原型机制与问题来源

- 依据此前取得的原型 app.js（acceptInvite、customTask、pool、renderActivityLibrary、toggleFavorite）：Send invite 即创建 `custom-UUID`，把 title、seconds/noTimer 等活动定义写入运行内存 TASKS，不需要先 Start/完成。
- customTask 固定 energy low；Library 的 Low filter 使用整个 TASKS 按 energy 筛选，所以新定义自然混入 Low。All activities 使用所有 TASKS keys；这与“是否做过”无关，也不是模型生成了完整新内容。
- `config.save` 为 true 才把定义加入 prefs.custom 并添加 favorites；启动时从 prefs.custom 恢复到 TASKS。未勾选时也进入当次运行的 TASKS，因此“出现于 Library”和“跨重启保存”并非同一条件；不能一概声称所有未勾选活动都永久保存。
- checkbox 的界面文案 Save to Activity history 混淆了创建、持久化、收藏、实际完成历史四个不同概念。底层 config.save 实际保存自定义定义并收藏，不等于记录一次完成。
- 当前 native app 尚无自定义活动实现：Library 是18项静态目录，Saved 来自 savedIds，Recently done 来自 completed。以下是拟定的新规则，不是当前已有行为。

#### 建议的产品规则

1. **支持重复使用自定义活动**，避免同一活动每次都重打。Send invite 成功后自动将定义持久化到 Library → Customized activities；不要求先开始/完成，也不混入系统 Low/Medium/High。
2. Invite 输入但尚未发送的文字只是 draft，不加入 Library、Saved 或 Recently done。发送失败也不创建半条活动。
3. **接受用户提出的下拉选项方案**：在原有 Activity library 的同一个下拉菜单新增 Customized activities，而非再叠加第二个筛选控件。Low/Medium/High 只筛系统预设活动；系统随机推荐继续仅使用原有目录。
4. All activities 如果保留“所有活动”的字义，应展示系统 + 自定义，但分成清楚的两组，不混排；Customized activities 显示自己创建的活动，建议新建在前，并带简短的自定义来源标识。空状态提示可从 Invite companion 创建。
5. **Bookmark → Saved 保留**，且沿用系统活动同一收藏图标。自定义定义自动入库不自动 bookmark；取消收藏只移出 Saved，不删除自定义定义或旧历史。
6. **删除 Invite 的 Save to Activity history checkbox**：自动保存定义后不再需要“要不要保存”的选项。用一句轻量说明替代，例如 `Find this activity later in Library → Customized activities.`；Setup/卡片现有 bookmark 是唯一 Saved 入口。该建议不增加新的强制弹窗或第二个开关。
7. Recently done 只在真正完成后出现，不因 Send 或 Start 自动新增。提前结束部分奖励归 029 另行确认；如未来要保留停止记录，需有独立 stopped 状态与清楚标签，不能把 stopped 混称 completed。当前方案先不因提前离开加入 Recently done。
8. 未开始或提前退出后，活动仍在 Customized activities，因为它是可重复使用的定义；但 Saved 和 Recently done 不会自动出现。这种差别通过明确的目录与状态解释，而非根据完成结果删除活动。

| 用户操作 | Customized activities | Saved | Recently done |
| --- | --- | --- | --- |
| 输入草稿未发送 | 不加入 | 不加入 | 不加入 |
| 成功 Send invite，尚未 Start | 加入定义 | 不自动加入 | 不加入 |
| Start 后提前结束 | 保留定义 | 保持用户选择 | 暂不加入；停止记录另议 |
| 正常完成 | 保留定义 | 不自动加入 | 加入完成记录 |
| 点击 bookmark | 保留定义 | 加入 | 不凭空新增完成 |
| 取消 bookmark | 保留定义 | 移除 | 保留真实历史 |
| 再次开始同一活动 | 复用原定义 | 保持选择 | 完成后生成新的 session 记录 |

#### 技术实现建议与边界

- 分开保存 ActivityDefinition（稳定 activity ID、source=built-in/custom、title、duration、createdAt）和 ActivitySession（独立 session ID、开始/结束、状态、有效时长、reward）。重复使用产生新 session，不重复创建相同定义；防止连续点 Send 重复写入。
- Saved 是 activity ID 的集合，history 是 session 记录集合，两者引用同一个定义。保留完成时的标题/时长快照，未来编辑活动不会改变旧历史；删除定义也不能让旧历史变成无效路由。
- 定义来源 custom 与 energy 是两个维度，Customized 不是“第四种能量”。不使用 energy low 来决定自定义来源归属。原型 low 的奖励元数据只是当前参考，正式 custom 强度/奖励方案仍需确认；不擅自增加新的能量选择 UI，也不在目录卡片冒充系统 Low 活动。
- 本地可用自定义定义 + savedIds + session history 的原子更新方案，先恢复 custom catalog 再解析引用 ID，避免 parseProfile 过滤丢失。继续 AsyncStorage，Supabase 暂缓。
- 建议后续支持明确的 Edit / Delete 管理；是否纳入031第一版待用户批准。删除用确认提示、取消收藏独立于删除、历史保留快照；未批准前不自行增加大量管理控件。
- 相同文字不应强制全局去重：用户可能有不同持续时间或意图；优先防重复提交及从已有卡片复用。显式再次创建的不同活动允许各自 ID。
- 待批准后将本节规则融入031整体计划，覆盖此前模糊的 save config 语义，再实现 catalog、路由、保存与历史迁移、筛选/来源分组和测试。

### 2026-11-20 用户确认与实际实现（当前范围）

- 用户已授权开始031：All activities 直接混合系统与自定义活动，不分组、不增加两排/分区；新增原下拉菜单里的 Customized activities 选项。Library Edit/Delete 暂缓，单独记为032。
- 删除 Save to Activity history checkbox，以轻量说明 `Find this activity later in Library → Customized activities.` 代替。不新增 Voice input 按钮；输入框使用正常系统文本键盘，听写由 iOS 键盘负责。
- Home Invite 现打开 `/invite`，按运行原型保留 What shall we do together、三条建议短语、Your activity、200字上限、Send invite、Browse activities。默认2分钟；duration摘要点开013同一个时间面板，使用分钟/秒滚轮与No timer，15秒–60分钟。
- 成功 Send 自动保存活动定义并打开带 Invitation accepted 的 Setup；此时不加 Saved、不加完成历史、不加分。空白/超长输入不创建活动；发送用同步锁防重复提交，同一草稿回退重发复用原ID，修改文字/时长后成为新的邀请定义。
- Profile 同一JSON中新增可选 customActivities 字段，与 savedIds/history 同步存储；读取时先解析/校验定义，再恢复引用，老资料继续兼容。Low/Medium/High 与随机推荐仅系统18项；All activities混排；Customized仅自定义、创建新项在前。
- 每次复用生成新session，同一次Continue仍去重。自定义沿用原型 Low 的默认结算元数据（正常完成+5），目录显示 Customized、不冒充系统Low；029部分奖励尚未实施，提前离开仍0分且不加入Recently done。
- 收藏只更新savedIds，取消收藏不删定义/历史。自定义完成记录保存标题和当次duration快照；032未来编辑/删除时可保留旧完成内容。当前没有编辑/删除定义入口。
- Setup、Session、ActivitySettings、Result、Saved、Recently done 使用统一的系统+自定义 catalog 解析；保留用户原始标题，不把用户输入的 Sleepy 字样自动换成其他伙伴。场景与卡片复用实际所选伙伴的原始body图，不用其他默认活动的姿势替代。
- custom captions复用原型3条原文，新增9段已存在的custom MP3静态引用（3伙伴×3），全部171段现在可打包；无录音或转写服务，也没有新增依赖/权限。
- Figma MCP本次额度受限，已通过运行原型直接核对Invite、三个建议、发送接受与custom Setup。原始完整SVG建议图标复用，适配RN SVG解析时将web aria-hidden移到外层可访问隐藏。24-send.png从原型资源导出后放在 `assets/along/24-send.png`；所有供app使用的Figma图片必须放在ALONG/assets/along，不放CS147。其余使用该目录已有的原图。素材来源见docs/assets.md。
- 本轮浏览器验证390/320布局、空文错误、建议填充、中文输入、shared duration、未开始时自动入库且不收藏/不加历史、bookmark/取消、刷新恢复、All混排、三档仍各6项、正常完成+5、Continue不重领奖，以及15秒计时提前离开0分。Sleepy/Rabbit/Tabby的custom音频均到达实际playing状态。
- 实际测试在浏览器新增了 Make a cup of tea（No timer）和整理书桌（15秒）两条本地定义；只完成茶活动一次。浏览器熟悉度21→26，原历史保留。没有给iPhone数据注入样例或清空存储；选择已恢复Rabbit。
- 自动化测试新增7项，含定义验证/坏数据、发送去重、筛选与推荐隔离、Saved独立、提前退出/完成/Continue、重启恢复及custom captions；语音完整性测试扩展至171段引用及9条custom文本。共82项通过，TypeScript和iOS/Android/Web导出通过。
- 状态保持in-progress：iPhone键盘听写、键盘避让、真实触摸、安全区及声音/中断需实机验收；浏览器不能证明系统听写已通过。验收截图/日志仅为本地测试材料，不是Figma资产。

### 2026-11-20 Invite 精简（用户授权）

- 删除 Invite 页 Browse activities 按钮及其跳转入口；Send invite 为唯一主操作。Back/Home 和三条建议短语保留。
- 仅缩小 What shall we do together：常规屏幕19→17px，350px及以下14.5px，原25px行高保留。此标题允许native自动缩放以保持一行；不改其他文字字号、表单间距、卡片padding或输入框尺寸。
- 用户未授权全页字体/间距fine tune，009继续暂缓。

<a id="change-032"></a>

## 032 Library 编辑／删除自定义活动（暂缓）

- 提出日期2026-11-20，状态 `unresolved`。用户表示未来可能需要，本次031先不实施。
- 未来讨论Library中Edit/Delete入口、修改标题/默认时长及删除确认；只能操作custom定义，不能编辑系统活动。
- Bookmark取消只影响Saved，不能当作Delete。真正删除需明确是否同时取消收藏；历史保存完成快照，不能丢掉实际完成、熟悉度或去重凭据。
- 编辑默认定义只影响后续使用，不追溯修改旧session快照；活动进行中编辑/删除的策略需另确认。032获准后再做UI与迁移测试，不提前添加管理按钮。

<a id="change-033"></a>

## 033 Edit time 滚轮惯性减速与自然吸附

- 提出日期2026-11-20，状态 `resolved`（2026-11-28 用户确认“现在033特别好”，授权标记完成）。适用于Setup和Invite共用DurationEditor，不重新打开已验收013的遮罩/面板设计。
- 用户希望类似苹果Timers：快速拨动滚过更多数字，松手后继续滑动、缓缓减速，最后停在一个数字；这里依靠手指释放速度和原生滚动惯性，而非读取触摸压力。
- Native DurationWheel 使用 decelerationRate normal，允许跨多行惯性（disableIntervalMomentum false），保持44px间隔吸附。参考[官方ScrollView说明](https://reactnative.dev/docs/scrollview)。没有新增原生依赖或改变允许时长。
- onScrollEndDrag只更新当前数字，不立即结束跟踪；惯性期间继续更新，onMomentumScrollEnd才完成。仅数字变化时通知父级；滚动期间onLayout不主动scrollTo，避免布局回调打断滚动。No timer禁用、外部时长同步和可访问增减保持。
- Web仍使用现有select作为等价输入，浏览器不能验证iOS惯性手感。需在实际iPhone检查慢拖、快速上/下拨、松手减速、再触碰打断、0分钟/60分钟边界、Save/Cancel和No timer；未验收前不标resolved。

本轮验证：类型检查及iOS/Android/Web导出通过。浏览器390/320宽度下标题均一行（25px高）；320px标题文字184px、可用188px，没有省略号。Browse按钮不存在，390×844下Send按钮完整可见。按用户要求其余字号/间距保持，小屏高度不足时仍保留滚动，不裁剪表单。共享时间输入保存15秒正常；Web select不模拟Native惯性，033的快速拨动/缓停/触摸打断仍待iPhone手感验收。未commit/push。

### 2026-11-28 用户反馈与再次修改

- 用户原始反馈：时间滚轮仍不够丝滑；有时松手后继续滚动，有时会僵硬急停；加深的选中数字有时与中间绿色选择框不对齐。用户授权再次检查／修改并 commit，本项继续 `in-progress`，不因代码已改而自动标 resolved。
- 检查发现与反馈一致的代码风险：旧实现滚动中逐行通知父级并改变选中文字样式；较晚执行的受控 value 同步可能把 scrollTo 回写到仍在惯性的轮子上。旧容器高度 220px 包含 2px 边框，实际可滚动视口只有 218px，导致末端 offset 与 44px 行间距不完全一致。这是代码路径分析，没有声称已在用户 iPhone 复现。
- 修正：滚动期间保留原生 normal deceleration 和 snapToInterval=44，不逐行回写时长、不根据每次滚动重画选中行；父级时长只在停稳后更新，自身提交的 value 只作为确认，不再触发 scrollTo。保留允许跨多行的惯性，并禁用 snap 场景的 JS pan responder，避免多余响应器参与。
- 高亮改成绿色框内裁剪的一份加深数字条，直接由同一 native-driven scroll offset 平移；框外仍是原字体／字号／灰色数字。绿色框的边线单独覆盖，不挤占内容坐标，避免深色数字跟随 JS 更新延迟。外边框之外保留完整 220px 视口，总高为 222px，确保第一行和最后一行同样精确居中。
- 新增 WheelScrollController：处理拖动、原生惯性、再次触摸打断、无 momentum 回调的轻拖、边界和销毁。松手后等待原生滚动结束；对缺少结束回调的情况，仅对未进入原生惯性的拖动，在连续 160ms 没有新滚动事件后检查停稳；一旦收到 momentum begin 就取消这个计时，始终等待 native momentum end，避免 JS 暂时无事件时打断真实惯性。停在半行时做一次动画吸附；极少数缺少吸附事件的路径也有最终对齐和清理，不让 Save 永久锁住。
- Save time 在任一轮仍移动时禁用，并有同步 ref 防止保存旧时长；停稳自动恢复。滚轮触摸／减速期间暂停外层表单 ScrollView，防止它抢走同方向手势；手柄与遮罩取消仍沿用 013。无录音／原生新依赖，没有改时间范围。
- 新增 8 项回归测试，覆盖连续惯性无中途提交、轻拖缺少 momentum、半行吸附、再次触摸打断、外部重置／卸载清理、丢失吸附事件、边框之外的精确视口及首尾几何、0 分钟受限秒数。全套 **101 tests** 通过；类型与 whitespace 检查、三平台导出结果见本轮验证材料。
- 浏览器用 repo 外的实际 Native DurationWheel／DurationEditor 副本核对几何，不当作 iOS 惯性测试：加深数字与绿色框中心均为 y=468，偏差 0px，框高 44px、外容器 222px。实际 app Web 的 15秒／60分钟（秒数只能00）、No timer 和 Cancel 保留原值通过。测试页面不进入 app，不改真实用户记录。
- 当前没有运行中的 iOS 模拟器，尚未完成 iPhone 真机的慢拖／快速拨动／松手减速／反向打断／两列交替／0与60边界／重新打开／Save等手感验收。请用户复测，若仍有急停需记录发生在哪一列与边界。Web select 和导出不代表 iOS 手感已验证。
- 本轮新增 `src/domain/durationWheel.ts`、`tests/duration-wheel.test.ts`；修改 `DurationWheel.tsx`、`DurationEditor.tsx` 和本记录／测试文档。参考 [React Native ScrollView 官方说明](https://reactnative.dev/docs/scrollview) 的 snap、惯性与响应器约定，以及本地 SDK 的 ScrollView 实现。
- 验证材料：CS147/A8/verification-033-followup。原始 `assets/voices.zip` 继续保持 untracked，不随本次功能提交加入仓库。

### 2026-11-28 用户验收通过

- 用户在最新修复后确认：“现在033特别好，可以mark as resolved。”据此将目录表格与本项当前状态统一标为 `resolved`。
- 本次验收接受 033 的滚动手感及选中对齐效果；不虚构用户逐项执行了全部测试清单。上面的 in-progress／待复测描述保留为修复当时的历史记录，当前状态以本次用户验收为准。
- 本次只更新修改记录和测试文档，不改 app 代码；此前实现提交为 `c8a9e77`。

<a id="change-034"></a>

## 034 My Day：心情、文字分享、伙伴回应与日记回顾

- 提出／批准日期 2026-11-20，状态 `in-progress`。用户已批准实施完整方案，并确认以下 Clear 按钮、独立简单存储及 035 的范围。功能代码、测试和三平台导出已完成；iPhone 听写、键盘与读屏验收未完成，因此不提前标 resolved。
- 设计基准：[ALONG 运行原型](https://www.figma.com/proto/TMWUATmc7UnVC3Wdv5RoK1/ALONG?node-id=2256-3)。实际试玩 My day → Share → Read my day → Back to conversation、四种心情、三个例子及清空确认。Figma MCP 存在 Starter 读取额度限制，未声称获得新的精确图层导出；使用运行原型、原始 CSS 和原始图片／SVG 核对。
- 用户默认授权下载所需 Figma 文件和素材；所有用于 app 的新产品图片必须放在 **ALONG/assets/along/**，不能放入 CS147。验证截图属于测试材料。

### 1. 已确认与实现范围

1. Home 的 **My day** 接通 `/my-day`；**Read my day** 接通 `/read-my-day`。沿用 Back/Home，两个顶层路由继承 `gestureEnabled: false`，不引入侧滑返回。
2. My day 复原当前日期、With {companion}、阅读按钮、伙伴场景、Heavy／Mixed／Calm／Bright 四种心情、Your moment 多行输入、Share 和 Try an example。使用已有房间样例图及原始伙伴素材，明确显示 Sample room，004 的真实 AR 仍暂缓。
3. 心情可选、文字可选，但至少一项有效才允许 Share；空白文字不算有效，上限 2,000 字符。仅心情可分享，文字保留原段落。选中的心情可再次点击取消。
4. 删除独立 Voice input 按钮，使用正常 iPhone 系统键盘听写进入同一个输入框；未增加录音页、转写服务或 app 麦克风权限。iOS 键盘／语言／设置控制听写可用性，Web 无法代验。
5. Share 成功后追加一条用户记录和一条确定的伙伴回应，清空本次文字与心情，输入标题变为 Add to your day。同步锁避免双击；稳定 submission ID 防重试重复；写入失败保留草稿，只有保存成功才显示已分享。
6. Try an example 默认折叠；三项只填草稿，不自动设心情、不自动分享／保存、不加分。Share 后折叠。保留 `Companion replies are prewritten.`。
7. Share 后 Conversation history 显示当天 You／伙伴对话。切换伙伴只影响当前 With 与后续分享，旧记录保持当时的 companionId、实际回应、replyId，不改名或重新生成回复。
8. Read my day 是阅读回顾，不是语音朗读。只展示**当前本地日期**的 Mood check-ins 和 In your words，按时间排序；仅心情条目显示 Mood check-in，空态 A fresh page。Back to conversation 返回对话，Done for now 返回 Home。
9. 未分享草稿仅存在内存中；进入回顾页、返回 Home 再进入不会丢失，完整重启后不保留。未新增草稿自动保存或离开确认。

### 2. 用户指定的 Clear 控件与确认（旧实现记录）

**2026-11-30 范围已更新：035 已把 Clear 改为仅清空当前查看的日期，其他日期保留。下列全量清除文案与行为仅记录此前实现，不得作为新任务要求。新确认弹窗必须体现所选日期，不再声称清空整个历史。**

- 用 **Clear journal entries** 替换原型的下划线 Delete journal entries；浅红色、全宽，与 **Done for now** 同尺寸（正常字号下都为 58px 高；390px 视口下宽 350px）。
- 点击后打开 modal，而非立即清空；原文严格使用：

  **Clear all journal entries?**

  This removes every journal entry and mood check-in saved in this page.

  **[Keep entries]**　**[Clear entries]**

- Keep entries 取消，不更改记录。Clear entries 成功后清空这一本本地日记的全部已存日期、心情、文字及对应伙伴回应，同时清理日记内存／草稿；不会删除活动、自定义定义、Saved、伙伴选择或熟悉度。清空失败保留原记录并显示错误，可重试。
- 有记录时对话／回顾页显示 Clear。加载错误时也提供明确恢复与清空入口，不静默把坏数据覆盖为空。
- 串行存储队列保证之前的 Share 写完后再 Clear，防止慢的旧写把已清空内容恢复。

### 3. 本地固定回应

- 不接 LLM 或云端聊天接口，不新增 key 配置；原型文案已逐项核对。四种心情对应：
  - Heavy: `Today feels heavy. I can sit with you for a while.`
  - Mixed: `A day can hold more than one feeling. There’s room for both here.`
  - Calm: `It’s good to have a calm moment together.`
  - Bright: `I’m glad there was a bright spot in your day.`
- 三个例子分别对应已核对的专用固定回应：`I got outside today.`、`I miss someone today.`、`Something good happened.`；当前规则对去掉首尾空白后的完整例句忽略大小写匹配，优先使用例句回应，其次心情回应，再用通用回应。没有声称读取到原型不可获得的源码匹配算法，也没有编造新的自由对话能力。
- 其他无心情文字使用：`I’m glad you shared that part of your day with me. We can stay with it for a moment.`
- 回应和用户条目一起保存，重开页面／重启不重复生成。日记无活动或熟悉度奖励。

### 4. 简单独立存储，方便后续迁移

- 一个独立 AsyncStorage key：`along-native-journal-v1`，数据版本 1。所有伙伴共用一本日记，不并入活动 Profile 或 SessionSettings。
- 每条包含 id、createdAt、dayKey、timezone、companionId、可选 mood、text、实际 reply 和 replyId。
- `journal.ts` 负责纯数据校验／日期／规则；`journalRepository.ts` 负责 load／append／clear 和串行写；`JournalProvider.tsx` 连接 UI、草稿、加载／失败／防重。存储接口独立，后续可替换为 Supabase；目前没有接入云端或创建数据库／认证配置。
- dayKey 固定为分享时设备的本地自然日，保存分享时区；返回前台／跨午夜刷新当前日。旧记录不因时区变化重新归档，不在当天无记录时把过去数据删掉。
- 035 之前没有过去日期入口，但旧日记录继续保存在这一本日记中，为后续留档功能保留数据。此处全量 Clear 是 034 的历史实现；当前范围按 035，仅清所选 dayKey。
- 启动解析校验字段、去重 ID，保留有效记录；整个版本／根格式不可读时显示错误并阻止静默覆盖。没有复杂同步、AI 摘要、统计或活动耦合。

### 5. 素材与实际文件

- 新增原图：`assets/along/34-review.png`、`40-goodbye.png`；四个原始心情图标 `mood-heavy.svg`、`mood-mixed.svg`、`mood-calm.svg`、`mood-bright.svg`。SVG 保留原始形状和 CSS 配色，Native MoodIcon 使用相同完整定义；不是重新生成素材。
- 复用已有 `39-share-my-day.png`、`24-send.png`、房间照片与三位伙伴原图。
- 新增：`src/app/my-day.tsx`、`src/app/read-my-day.tsx`、`src/screens/MyDayScreen.tsx`、`src/screens/ReadMyDayScreen.tsx`、`src/components/MoodIcon.tsx`、`src/components/JournalActions.tsx`、`src/domain/journal.ts`、`src/services/journalRepository.ts`、`src/state/JournalProvider.tsx`、`tests/journal.test.ts`。
- 修改：HomeScreen、根 _layout、共享 Page（可选的顶部日期行区域）、assets 映射、README 和素材／测试文档。没有新 npm／原生依赖或 build 配置变更，不 commit／push。

### 6. 验证与待验收

- **93 项测试通过**（原 82 + 日记 11），类型检查通过，iOS／Android／Web 导出通过。
- 新测试覆盖输入边界／仅心情／中文段落、原始固定回应、日期／午夜／夏令时、当前日过滤但保留旧日、坏记录／重复 ID、实际回复保留、重启还原、重复提交、写失败重试、Share 与 Clear 竞态、Clear 全日期及保护其他存储、清空失败恢复、加载坏数据后重试。
- 浏览器 390×844／320×740：空态、仅心情分享、示例仅填草稿、实际保存及回应、回顾页、草稿往返保留但重载清空、已分享记录重载保留、三个伙伴场景及旧作者不改名、全量确认文案／Keep entries、按钮同宽同高和浅红色、窄屏无横向溢出。熟悉度仍为原有 26。
- 浏览器仅用合成的 Heavy 和 `I got outside today.` 两条测试记录；没有改 iPhone 数据。实际清空及异常／竞态由内存存储测试验证；UI 验证确认弹窗后点 Keep entries，没有清空用户日记。
- iPhone 待验收：系统听写、键盘避让、safe area、小屏滚动、VoiceOver／模态焦点、真实 AsyncStorage 重启恢复。Web 与 Native 编译不等于这些已完成。
- 本轮验证文件在 CS147/A8/verification-034；只是检查材料。034 保持 `in-progress`，待用户验收。

<a id="change-035"></a>

## 035 日记日期留档、单条编辑／删除及仅清空所选日期

- 首次提出日期 2026-11-20；最新确认 2026-11-30。状态 `in-progress`，本次已实施；验证与限制见本节末尾。
- **LLM／API 个性化回应已取消**；继续使用现有本地 pre-written responses，不加 key、服务、模型或 AI 数据库字段。

### 已确认：日期浏览

- 在 Read my day 顶部使用日期下拉，列出有记录的日期，最新在前；今天即使没有记录也可查看。
- 选中日期后展示当日的用户原文、心情和伙伴回应／conversation history，保留当时的伙伴作者及时间。历史读取不能重新生成回复，日期按已存 dayKey，不因当前时区或编辑时间移动归档。
- 现有 journal 已保存所有日期，优先沿用数据，不为已有记录制造 demo 或重建历史。

### 已确认：单条编辑／删除

- 允许编辑文字和心情，至少保留一项有效内容；沿用现有长度、空白及 mood-only 校验。
- 保留 entry 的原 id、createdAt、dayKey、timezone 和 companionId。**仅在用户保存编辑时**，用现有固定回应规则按新文字／心情重算该条 reply／replyId，原位替换；不增加另一条记录、不改日期、不加分、不接 LLM。
- 列表重渲染、启动解析或打开旧日期时仍保留已保存的实际 reply，不批量重新生成其他历史回复。
- 单条删除需确认；移除该 entry 对应的心情、用户文字与伙伴回复作为一个单位。它与整日 Clear 明确区分，不提供无确认的整历史清除。

### 用户修正：Clear 仅清空当前查看的那一天

- **“当天”在此明确为当前查看／选中的日期**：My day 对话页为今天；Read my day 选择过去日期时为该选定日。不能固定清“今天”却误导用户，以为清的是正在看的旧日。
- `Clear journal entries` 只移除该 dayKey 的全部 entries／mood check-ins／对应回复；其他日期的 journal records 全部保留。**目前不设置 entire-history／all-dates Clear 的 UI。**
- 保留浅红色 Clear 按钮与 Done for now 同尺寸的设计；确认弹窗明确展示目标日期，例如标题 `Clear journal entries for {date}?`，说明仅此日记录会被移除、其他日期保留；Keep entries／Clear entries 的取消与确认语义保持。原全历史文案需随实现替换。
- 确认弹窗打开时固定目标 dayKey，不能在确认期间因日期变化清掉另一日。该日期没有记录时，不因其他日期有记录而显示误导性的可清空状态。
- 清空过去日期不应清掉今天未分享的草稿／心情；活动资料、设置、收藏、伙伴选择与熟悉度不受影响。
- **本轮已替换旧全量 clear**：所有相关 UI 调用按日 repository/provider mutation，提交保留其他日期的 document；没有仅改文案却继续清空整个历史。

### 沿用现有云同步与验收

- 使用当前 JournalRepository／JournalProvider 和 cloud-aware userStorage；本地与云端写入的是保留其他日期后的整个 journal JSON 快照，不能删除整个 journal scope 或直接改 AsyncStorage 绕过 outbox。
- 沿用串行写入、版本／操作 ID 与错误重试，处理 Share／编辑／单条删除／每日 Clear 的竞态；旧写、重启或重试不能恢复已删除内容。不要修改已部署 migration／RLS 或预建新表。
- 验收至少覆盖：多个历史日切换；只编辑目标 entry 且只更新其固定回复；单条删除取消／确认；Clear A 后 B/C 完整保留；清空无记录日期；取消不改变任何数据；重启／离线重试一致；profile／settings 不变及没有熟悉度奖励。
- 检查当前旧全量 Clear 的测试并按新要求更新对应验收，不把旧测试通过当作每日 Clear 已实现。本项需要实现与验证后再更新状态。

### 2026-11-30 本次实现与验证

状态 `in-progress`，未提前标 resolved。

- 涉及文件：`src/domain/journal.ts`、`src/services/journalRepository.ts`、`src/state/JournalProvider.tsx`、`src/screens/MyDayScreen.tsx`、`src/screens/ReadMyDayScreen.tsx`、`src/components/JournalActions.tsx`、`src/storage/CloudStorage.ts`、`tests/journal.test.ts`、`tests/cloud-storage.test.ts`。
- 日期下拉包含今天与已存日期；保留原 dayKey／作者／分享时间／已存回复。编辑保存才重算目标回复，单条删除和按日 Clear 分开确认，清空旧日保留今天草稿。所有写入仍使用原 journal 文档与 durable outbox。独立复核发现 reconnect restore 与按日修改的竞态，已追加针对现有 CloudStorage 的原子写入保护及复现测试；修复后 126 项测试、类型与差异检查通过，独立复核的 Clear／delete／edit 三个重连及重启场景均通过；详见 testing.md。浏览器检查编辑、空值校验、两类确认与取消、重开保持；真实手机与云端安装身份不受测试影响。
- 代码／浏览器通过不等于 native acceptance；仍待兼容 ExpoAudio 的重建客户端验证真实播放、系统中断、键盘、读屏及持久化。

<a id="change-036"></a>

## 036 活动自然到时提示音：Mute、加时与事件去重

- 提出日期 2026-11-29；2026-11-30 用户确认以下建议。状态 `in-progress`，候选已获试听批准并接入；验证与限制见本节末尾。
- 提示音采用**轻柔、无人声、约一秒以内的短铃**；先提供具体候选供试听确认，再纳入正式 assets 并记录来源。复用已有 expo-audio，不加播放库或新原生依赖。
- 仅在**计时活动自然到时**并出现完成页时播放。提前退出／stopped、手动提前 Finish、No timer 活动完成均暂不播放。
- 这里的 **Continue 明确指完成页的 `Continue a little longer`**。用户问到的正是这一入口：点击后再次自然到时可以再响一次，但同一 session 不重复领取熟悉度奖励或新增完成历史。
- 按每次真正的到时／完成事件去重；可依据 session 与当前 continuation 区分两次有效到时，不能只按 Result 页面 mount 或重渲染触发，也不能仅按 sessionId 永久压掉后一次合法加时提示。
- 遵守现有 Mute：静音时不响，之后 unmute 不补播过期提示；不新增独立声音开关，也不改变全局系统静音／后台播放策略。
- 完成时先停止／清理伙伴语音，再播放短提示，避免叠音；声音加载／播放失败不能阻止完成页、历史或奖励结算。
- 无新后台通知、录音、麦克风权限、震动或 haptics 依赖；它不是 023 的全局 BGM。当前原生配置继续冻结。
- 验收：自然到时恰好一次；返回／重渲染不补响；Mute 生效；Continue a little longer 再到时可再响但不重领奖；提前／无计时不响；语音不重叠、离开清理正常。旧开发包若缺 ExpoAudio，应记录实机验证受阻，不能为测试删除音频模块或宣称已经通过。

### 2026-11-30 本次实现与验证

状态 `in-progress`，未提前标 resolved。

- 涉及文件：`assets/sounds/completion-chime.wav`、`src/services/completionSound.ts`、`src/hooks/useCompanionVoice.ts`、`src/state/AlongProvider.tsx`、`src/screens/ResultScreen.tsx`、`tests/completion-sound.test.ts`。
- 用户在 2026-11-30 试听后明确批准 0.85 秒原创 C5/G5 合成短铃；来源及 SHA-256 见 assets.md。自然计时完成按 session＋continuation 消费一次事件，静音／非前台时不补播；先清理语音，再使用已有 ExpoAudio 播放，失败不影响奖励或历史。Continue 下一次到时可再响且不重复计分。独立复核追加离开 Result 时立即取消和失焦清理，防止待加载铃声在下一页响起；25 项音频／会话专项检查和全套 126 项测试通过，独立复核通过；详见 testing.md。
- 代码／浏览器通过不等于 native acceptance；仍待兼容 ExpoAudio 的重建客户端验证真实播放、系统中断、键盘、读屏及持久化。

<a id="change-037"></a>

## 037 Sprint 1 peer feedback：设计新用户 onboarding flow

> 2026-11-30：全 App onboarding 暂放；待真实 AR 流程确认后，只优先讨论 [053](#change-053) 首次使用 AR 的情境引导。

- 提出日期 **2026-11-29**，来源 Sprint 1 peer feedback，状态 `unresolved`；当前仅记录需求，**先设计与审核，不开始写代码**。
- **用户需求／目标**：更好地准备第一次使用 ALONG 的用户，降低不理解产品用途或不知道下一步做什么的困惑。
- 后续设计应先识别新用户最容易困惑的概念，再形成精简的页面顺序与文案；不能把本记录中的讨论方向当作已定稿的 onboarding 页面。
- **需要考虑说明的内容**：ALONG 的陪伴用途、选择伙伴、Activities／Invite companion／My day 三个入口各自的作用、如何根据能量选择并开始活动。计时／No timer、Pause／Mute／Captions／Finish 以及熟悉度等概念是否放在首次流程或使用时提示，设计阶段再决定，不在一开始堆满全部操作。
- 说明必须对应实际实现：不承诺尚未实现的真实 AR、伙伴解锁、LLM 日记回应或跨设备同步；不要把 My Day 与活动熟悉度混为一谈，也不要在 029 计分规则未定时写死新的奖励说明。
- **待审核决策**：页面数量与顺序、是否可以 Skip／Back、何时算完成、以后从哪里重新查看，以及哪些内容适合情境提示。没有授权强制注册、创建账号、添加新的权限请求或修改主导航。
- 视觉继续沿用已批准的 ALONG 字体、颜色、图标和伙伴原始素材。若现有 Figma 没有这条流程，应先给用户查看新流程草案与文案，再进行设计定稿和实现；不擅自改现有页面。
- 计划交付：初次进入到 Home／第一条活动的流程草案、每页的主要信息与操作文案、跳过／返回／完成后的行为，以及与既有 task flows 的连接，供用户审核。
- 验收方向：让没有看过原型的新用户能说清 App 的用途，并完成选择伙伴、找到合适入口及开始第一项活动；通过实际 peer walkthrough 找出仍不清楚的步骤，再决定是否需要补充说明。

<a id="change-038"></a>

## 038 当前已实现数据的 Supabase 匿名身份与同步（P0）

- 提出／批准日期 2026-11-29，状态 in-progress；用户确认本轮仅推进 P0，P1 待其审核。
- 持久匿名身份，同设备保留凭据后可恢复；不增加邮箱登录、profile page 或账号绑定。清除 app 数据／卸载／退出身份后不承诺找回。
- Supabase 只覆盖代码中已存在且已持久化的数据：完整 Profile（伙伴、有序 Saved、自定义定义、完成历史／快照、当前／累计熟悉度、归零／待提示状态及奖励去重 ID）、四项 SessionSettings、独立 Journal（所有已存日期、原文、心情、实际 pre-written reply／replyId）。
- 云端 `along_documents` 按 owner＋scope 存三个独立 document；不重写现有领域结构／计时逻辑。保留原缓存 key、一次原始快照、稳定操作 ID、持久化 pending／in-flight 队列、版本冲突检测和失败重试。P0 旧 Clear 提交空 journal；035 本轮已改为只移除选定日并提交保留其他日期的 journal。两种操作均不清 profile／settings。
- 029 暂缓，完成 Low／Medium／High 为 5／8／10，提前离开 0；Continue 不重复奖励。当前满 100 提示并归零，不上线新伙伴解锁。035 LLM 已取消，保持现有固定回应。
- 所有 unresolved 功能不提前建表／接口，包括 AR 状态、部分奖励、自定义编辑删除、历史日记 UI、单条日记管理、提示音和 onboarding。
- 已建立 ALONG Free organization（munsuloycxwxsnzzxhsk）与 along 项目（ihktebzdidjjywpvsxzd，us-west-1，工具报价 $0/月），部署 migration／RLS／compare-and-set RPC，并开启用户批准的匿名登录。
- 实际云端验证两位合成匿名用户的恢复、23 分且去重、Clear 隔离、跨用户读写阻止和未登录访问阻止均通过。合成 QA 身份与真实用户分开；清理确认过期，未执行删除。
- 安全 advisor 仅给出符合设计的匿名访问提示，owner RLS 已实测；performance advisor 无项目。URL／publishable key 为公开客户端配置；secret／service_role 不在 app，.env 不进 Git。
- 正常 UI 布局保留；云失败时显示轻量本地已保存／重试反馈。静态素材、本地实时 timer、未分享草稿、推荐／Undo 和 AR 跟踪不上传。
- 详细范围／验证在 [supabase-setup-plan.md](supabase-setup-plan.md)；iPhone 真正重开恢复、升级后旧数据迁移与断网演示仍待实机验收，不因代码与云端测试通过就标 resolved。

<a id="change-039"></a>

## 039 iOS／Android 双平台 2D AR 原生准备（P0）

> 2026-11-30：本地 main 的 `8a2e054` 是老师为 TestFlight 增加 iOS 麦克风／照片库用途说明的修正，覆盖下文早期「去掉说明」的配置。依旧只在 AR 流程请求相机；保留通过验证所需的 plist 说明。Android arm64 debug 已编译；iPhone 新包加载与 iOS／Android 跟踪进入 [045–051](#change-045) 实测。

- 提出／批准日期 2026-11-29，状态 in-progress；本项为 P0 技术／依赖准备，场景放置等实际交互属于 P1，未开始。
- 用户明确两平台都要支持 AR；保留原有 2D 透明伙伴图片，不制作 3D 模型。拒绝相机权限或设备不支持 AR 时，后续保留照片场景完成活动。
- 固定 `@reactvision/react-viro@3.2.2`，其 peer 范围与当前 Expo 58／RN 0.88 相符。只启用手机 AR，不启用 Quest／VR、云锚点或地理定位服务；provider none，关闭第三方使用量 telemetry。
- iOS 使用 ARKit，Android 使用 ARCore；原生插件／相机说明已配置，Android 的 camera／AR feature 均 optional。保留既有课程 bundle ID、package、scheme、owner、EAS project ID、icon 和 splash。
- 限制为相机用途：去掉 Viro 默认附带的照片库／麦克风说明，阻止 Android 未使用的录音、媒体库和定位权限。系统键盘听写仍由系统提供，不新增 app 录音权限。
- 生成隔离的 iOS／Android native project 成功，核对 Info.plist、AndroidManifest 和 iOS device／simulator framework slices；本地 Android arm64 debug 编译成功（523 tasks），APK 含 ARCore／Viro 原生库，ExpoAudio 在自动链接列表中。
- 当前 Mac 为 ARM64，Google ARCore 不支持 ARM64 AVD 做 AR 模拟。无 Android 真机时可先验证构建与普通 UI，最终仍需借兼容 ARCore 的手机测试跟踪／放置。
- Viro 不在 Expo Go 中运行，旧 ALONG 包不因 JS 修改而获得新原生模块。iPhone 真实 AR 须老师新包或具备签名条件的本地包；本轮没有宣称 iOS 签名构建或双平台真机 AR 已通过。
- 没有新 app AR route、相机开关接线、平面检测／放置 UI 或 Supabase AR 表。P1 实施前需用户审核；004 原模拟场景需求不在本轮实现。

<a id="change-040"></a>

## 040 原生依赖统一 rebuild 准备与交付（P0）

> 2026-11-30：用户确认老师已完成 rebuild。下文「待老师重建」保留为上一阶段历史。保留 `in-progress` 直到 [045](#change-045) 记录实机已装构建号、Metro、普通活动音频和 Viro 原生挂载的验证结果。

- 提出／批准日期 2026-11-29，状态 in-progress。目标为把现有 ExpoAudio 与确定的 AR 原生库、相机权限放进同一版本，减少老师反复 rebuild。
- 现有 EAS profiles 配置公开 Supabase URL／publishable key，确保老师云构建能连到同一个项目；仅这两项公开配置，不含 secret／service_role，不改变签名／应用身份。实际 .env 仍 ignored。
- 已补齐 expo-audio 要求的直接依赖 expo-asset 58.0.21（原测试包已链接同版本），并保留课程原有 Expo 版本。当前 Doctor 19/20，仅提示较新 SDK 58 推荐版本，不抑制检查；升级留待独立评估。
- `docs/rebuild-handoff.md` 记录版本、验证、交付给老师的说明与待构建项。未发送 private post、未触发付费 EAS build、未替换手机上的旧包。
- Android 本地编译不经过 EAS；iOS 生成项目和资源架构检查通过，但尚未执行 CocoaPods／签名安装构建。最终仍须老师按课程流程重建并安装；不能把 P0 源码准备误称为手机已经有新包。
- P1 功能、界面微调及其它 unresolved 项继续等待用户审核，不因准备原生库自动实施。

## 建议实施顺序与共同验收要求

> 以下状态总述及文件清单保留为 11/20 起累积的历史快照，不代表当前进度；其中“待 iPhone／试听”“未 commit／push”及旧待办状态，以 [11/30 交付记录](#delivery-2026-11-30)、顶部表格和各项最新日期记录为准。AR 实施顺序以 [045–053](#change-045) 为准。仍适用的共同验收原则继续保留。

- 当前 008、010、011、019 已由用户确认 resolved；016 Friends 本阶段与 018 跟手修正已实现，待实机验收。013 bottom sheet、028 Setup 首屏已由用户验收；017 动画遮挡已修并采样验证、待 iPhone 验收；004 场景交互暂未修改；014 已接入音频待试听；009 字体 fine tune 继续暂缓。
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

<a id="change-041"></a>

## 041 扩展语音／字幕与原有提示模式

### 2026-11-30 用户最终修正与实际整合

- **2026-11-30 最新验收：`resolved`**。用户确认最终两模式合并版运行无问题；保留扩展语音／字幕及 Occasional／On request，无三档频率滑条。本项不代表全部原生音频路线／无障碍组合或 AR 已完成验收。

**本段覆盖下方三档试行的产品行为及验收结论。** 保留 492 段扩展音频、字幕／文件／时长目录、加载及播放恢复；移除 Companion speech 三档滑条和全部新频率调度。Companion prompts 仅 Occasional／On request，首句／60 秒自动节奏、按次请求、暂停禁用、二十句耗尽、独立 Mute／Captions 及偏好规则见 [最终合并记录](#integration-2026-11-30)。三档手机测试不能视为这一合并版的验收。

### 历史：被最终修正覆盖的三档试行

- 提出及实现日期：2026-11-30。用户在 iPhone 上报告当前所有伙伴都约一分钟一句，要求核对 Figma 中的快／中／慢频率，并提供三位伙伴的原始参考录音。
- 状态 `in-progress`：iPhone 设置和耳机连续播放流程已由用户确认，更广设备／中断组合待验收。提交及 PR 状态见 [11/30 交付记录](#delivery-2026-11-30)。
- 修改前原生代码沿用旧版 Occasional／On request 和每活动三句；找到保留的后续 Figma 导出，包含 Companion speech 的 Low／Medium／High 爪子滑条与 492 段扩展语音。当前 Figma 元数据和代码层资源列表确认扩展文件存在；MCP 返回的源码资源链接无法在当前资源读取器打开，因此频率细节和界面依据保留的完整导出及其原始截图核对，没有声称重新完整试玩 Figma。
- Activity settings 内恢复原型滑条和辅助文案，默认 Medium。支持拖动及点击 Low／Medium／High 标签；复用 `EnergySlider.tsx`／`EnergySlider.web.tsx`，语音滑条的可访问标签为 Companion speech frequency，原能量滑条仍为 Your energy。首句在四秒有效活动时间后出现；Low 在上一句结束后留 60 秒，Medium 按 15／18／22／16 秒循环，High 按 8／10／12／9 秒循环。实际提示起点还包含每句录音时长，界面保留原型的约 20–30 秒／12–20 秒说明。
- 每个活动使用八句专属台词加十二句共享台词，二十句不循环；新增 `assets/voices-expanded/` 使用已有完整生成包，旧包原样保留。全部 492 段音频哈希匹配；这次用户提供的三个 MP3 也与保存的参考哈希完全一致，无需重新生成或上传录音。
- 语音播完后才安排下一句，字幕与 Mute 保持独立。换档不截断正在说的话；暂停／后台不累计等待，剩余时间不足不启动长句，Continue 不重播旧句或重复奖励。尚无三档频率字段的旧偏好默认迁移为 Medium：Occasional 保留静音／字幕偏好；On request 改为静音自动模式并保留字幕偏好；Quiet 改为静音且字幕关闭，避免升级后突然出声。已有有效 Low／High 新偏好继续保留。
- 用户实测发现“第一句有声音、之后没声”，使用耳机。复现播放被原生音频路线暂停但没有完成事件时，会一直等待旧句的问题；增加启动和播放进度超时，先停止旧播放器再允许后续调度，并保留 Retry voice。加载完成后才发起原生播放，再次检查剩余时间；暂停／卸载后的迟到加载不能擅自发声，重试会重新占用当前句以避免重叠。
- 验证：165 项测试、类型和 whitespace 检查通过；使用真实 Expo manifest 的 iOS 启动 URL 验证代码包包含新频率和扩展素材，后续语音文件 HTTP 200。用户 Reload、新开 High 活动并用耳机试听后确认“后续语音都正常了”。这是本次 iPhone 流程验收，不声称所有 Android、耳机切换或无障碍组合均已实测。
- 实现及手机验收阶段保留既有首页手势修复和其他本地工作，当时未 commit／push；随后已随 `0620e28` 推送至 `Lyra-changes`，见 [PR #1](https://github.com/cs147L-26au/ALONG/pull/1)。未改依赖、SDK、app／EAS／原生配置，未触发 build；Metro 沿用当前工作区。


<a id="change-042"></a>

## 042 Read my day 顶部日期缩小字号、保持一行

- 提出日期 2026-11-30。状态 `in-progress`；用户随后授权本轮实施，待验证及真机验收。
- 适用 Read my day 顶部的完整日期标题／日期下拉入口，保留页面标题 Read my day。
- 缩小大日期的字号，使当前完整日期在同一行显示，不因日期文字长度而换行。沿用现有字体、颜色、日期格式、图标及日期选择行为，不缩小全局字体。
- 实施时核对 320／390 宽度、较长月份与不同日期；避免省略号裁掉日期，保留完整日期的可访问名称和系统字体缩放支持。
- 预计文件 `src/screens/ReadMyDayScreen.tsx`（dateLabel／dateToggle 等）；具体字号在实施时按真实设备效果微调。
- 验收：正常手机字号下日期完整单行；日期下拉仍可用，其他 journal 内容与存储行为不变。

<a id="change-043"></a>

## 043 Read my day 单条编辑／删除改为小图标

- 提出日期 2026-11-30。状态 `in-progress`；用户随后授权本轮实施，待验证及真机验收。
- 将每条记录旁的 Edit moment 文字按钮改为小铅笔 icon；Delete moment 文字按钮改为垃圾桶 icon。
- 图标沿用 app 当前视觉风格，先检查现有资源／图标组件；本轮沿用现有 SVG Icon 的描边体系扩展铅笔／垃圾桶，不生成位图素材。
- 只调整入口的视觉表达；点击铅笔仍打开该条记录的现有编辑界面，保存／取消、文字与心情校验、固定回复更新维持现状。垃圾桶仍先打开单条删除确认，不触发整日 Clear，也不跳过确认直接删除。
- 保留合理的触控范围和独立的 Edit moment／Delete moment 可访问标签，以及当前 busy／编辑状态的禁用规则；视觉小图标不等于缩小到难以点击。
- 预计文件 `src/screens/ReadMyDayScreen.tsx`；若资源需要集中定义，再按现有 icon／assets 组织方式处理。
- 验收：两种图标含义清楚，小屏布局无挤压；编辑、取消、删除确认／取消以及单条数据边界与 035 相同。


<a id="change-044"></a>

## 044 My day 的 Read my day 按钮与 With companion 同行

- 提出及批准日期 2026-11-30。状态 `in-progress`；用户本轮授权与 042／043 一起实施。
- 将 Read my day 按钮固定在 With Tabby／Sleepy／Rabbit 的右边；同一行竖向对齐并填满行高，减少顶部换行与页面总高度。
- 顶部日期单独显示在上方，保留原日期格式、日记／回顾图标与现有视觉样式。普通及小屏布局使用不换行的伙伴／回顾行，必要的紧凑样式仅作用于此处。
- 按钮继续先收起键盘并跳转 `/read-my-day`，保留 busy 禁用和 Read my day 读屏标签；不改变日记、伙伴选择或存储。
- 涉及 `src/screens/MyDayScreen.tsx`；核对三个伙伴与 320／390 宽度、单行布局、等高、跳转及键盘行为。

### 042–044 本轮实施记录

- 042：日期由 24px 缩至 20px，小屏 18px；单行并支持按宽度适配，日期选择和完整读屏标签保留。
- 043：每条记录头部右侧使用铅笔／垃圾桶，复用 Icon 描边，视觉 20px、触控 44×44；保留原编辑、删除确认和禁用规则。
- 043 后续偏好（2026-11-30）：用户要求垃圾桶改红色，已使用暖红色 `#B44942`；仅改变垃圾桶描边，铅笔、触控及删除确认不变。
- 044：日期上方独立一行，With companion 与回顾按钮在下一行撑满同行高度；小屏只调整此 header 的局部字号／图标／内边距。
- Retry cloud sync 的交互方案另行询问用户；当时未改变同步实现。后续诊断与修复见 [057](#change-057)。
- 验证：176 项既有测试、TypeScript、whitespace 与真实项目 Web export 通过。临时 localhost:8094 使用独立内存存储、Tabby 与两条合成日记，无云连接、无真实用户数据；390×844／320×740 均检查 header 同行、回顾跳转和日期。September 30, 2026 在 320px 下测得文字宽约 167px、单行高 24px，无溢出；图标编辑并保存、垃圾桶确认／取消、查看旧日不改变今天内容均通过，浏览器无 error 日志。
- 截图在 repo 外 `CS 147/A8/verification-journal-polish-1130`。仍待用户 iPhone 上确认实际字级、触控与键盘；不因浏览器通过自动标 resolved。
- 本轮改动文件为 `src/screens/MyDayScreen.tsx`、`src/screens/ReadMyDayScreen.tsx`、`src/components/ui.tsx` 与本 Markdown。用户随后授权 commit／push 并准备给 Alan 的 rebuild 请求草稿；交付 commit 以 main 最新 Git 记录为准。未新增依赖或更改原生配置；本轮 UI 调整本身不要求原生重建，重建依据仍为之前的 ExpoAudio／Asset 和 ViroReact／相机配置。

<a id="change-045"></a>

## 045 验证老师重建的新包与 AR 原生入口（P1，先做）

- 2026-11-30 提出，状态 `in-progress`。老师已 rebuild（用户确认）；当前本地 `main` 的基准为 `8a2e054`，包含老师修正的 TestFlight 隐私说明。下一步记录**实际安装**的 iPhone 型号、系统、构建号、构建来源／对应 commit 与测试用 JS commit；不能仅凭仓库 HEAD 推断手机二进制版本。
- 用新版 ALONG development client 连当前 checkout 的 Metro（`npm run start:dev`）。先通过原入口 **Start together** 做音频／会话冒烟检查，再从 Home 现有 Camera preview 入口进入可关闭的最小原生测试场景。验证 Viro native module 可用、`ViroARSceneNavigator` 能挂载并收到跟踪回调；在 046 授权通过后验证相机预览。045 与 046 放在同一首轮实现中。
- 相机入口默认关闭。平台分层加运行时检查，浏览器、Expo Go、旧包或不支持的设备直接走安全的照片入口，避免在 Home 或启动时加载缺失的原生视图。浏览器可验证照片模式与界面状态。仅在当前设备的原生模块、设备能力和权限均通过检查时挂载原生视图。
- Android 复用已验证编译成功的 arm64 debug APK 作为开发客户端候选，尽早借 [ARCore 支持列表](https://developers.google.com/ar/devices) 上的真机。无设备时记录「Android AR 真机未验收」并继续 iPhone 调试；此前 APK 编译成功不代表跟踪成功。
- **过关条件**：先有新版 iPhone 的构建号、正常活动入口与 AR 启动结果。若失败，区分装错包、模块未链接、设备不支持、权限拒绝和原生会话启动失败。纯 JS／素材修正走 Metro；如证据指向原生依赖或权限配置，先报告再决定是否需要集中 rebuild。参见 [Expo development build](https://docs.expo.dev/develop/development-builds/introduction/) 和 [Viro + Expo](https://viro-community.readme.io/docs/integrating-with-expo)。

- **2026-12-01 首批交付**：Home 的 Camera preview 打开独立预览，保留最小 Viro 场景及 tracking 回调。界面从原生常量显示实际安装 build 号（可取到时），与 Metro 源码版本区分。Expo EAS 已确认 TestFlight 1.0.0（5）的来源是 `8a2e054`；当前测试 JS 为这个 HEAD 加上未提交的 045–046 修改。实际安装 build、设备型号、iOS 版本、Start together、伙伴语音和 AR 跟踪仍待手机确认。
- **验证**：176 项测试、TypeScript、whitespace 及 iOS／Android／Web JavaScript export 通过。dev-client Metro 从当前 checkout 提供 iOS manifest 和 bundle（HTTP 200）。本机只识别到 iOS 模拟器和空的 adb 设备列表。现有 arm64 debug APK 作为 Android 候选，拿到 ARCore 手机后连同一 Metro。无原生依赖、权限配置或构建变更。
- **真机复测顺序**：TestFlight 核对 build → 开发客户端连 Metro → Activities → Start together 并听伙伴语音 → 返回 Home 点 Camera preview → 记录后置画面及 Tracking active／limited／失败 → 退出、切后台再进入。Android 另记录 Google Play Services for AR 的安装／更新状态。

- **2026-12-01 iPhone 回报及修正**：用户确认设备显示 iOS 26.6.1 · Build 5，连接 Metro 8081，点击 Camera preview 出现设备不支持提示。检查发现 8081 和 8082 的 iOS bundle 都选了通用 `cameraPreviewRuntime.ts`（网页回退），因为 Metro 先查 `.ts` 再查 `.tsx`，没有执行 Viro 能力检查。将回退模块改为同扩展名的 `.tsx`；实查两端口 iOS bundle 均已加载 `.native.tsx`。Build 5 可继续用 8081，Reload 即可更新。真实相机与跟踪随后由用户确认在 iPhone 上成功（后置画面和 Tracking active 均出现）。设备型号、Start together 音频仍待单独确认。

<a id="change-046"></a>

## 046 相机授权、设备检查与照片回退（P1）

- 2026-11-30 提出，状态 `in-progress`。进入 AR 前检查包内模块及设备支持。使用现有 Viro 3.2.2 的 `isARSupportedOnDevice`、`checkPermissions(["camera"])`、`requestRequiredPermissions(["camera"])` 或项目已有等效方法。始终显式指定 camera：Viro 的默认权限列表还包含录音、存储与定位。
- 用户主动点击相机后才请求，不在启动、打开 Setup 或按 Start together 时主动弹系统授权。授权成功才启动后置相机；拒绝、系统限制或撤回时保留现有示例场景。用户明确重试时再检查；持续拒绝时提供系统设置入口和继续用照片，返回前台重新检查，避免反复弹窗。重复点入口时只保留一次检查及一次会话启动，关闭后丢弃迟到结果。
- Android 单独验证「支持且可用」「支持但 Google Play Services for AR 未安装／过旧」「不支持」「暂在检查」。把临时检查和启动失败处理成可重试或照片回退。先查现有 SDK 的提示与错误回传，无法区分时用保守的通用回退文案，不假定 SDK 一定会代为安装。参见 [Google 的 AR Optional 运行时要求](https://developers.google.com/ar/develop/c/enable-arcore)。
- **过关条件**：允许、拒绝、设置中恢复授权、关闭后再进入，以及缺模块／不支持都有可验证结果；拒绝后仍能开始并完成活动。无相机录像、拍照、麦克风、照片库或定位请求。

- **2026-12-01 首批交付**：Web 使用纯照片回退；原生在点入口后先检查包内模块、view manager 和设备能力，再只申请 camera。拒绝时可开系统 Settings 或回照片。从后台返回重新检查权限，用户可重新打开相机。追踪无可用结果时显示可重试的失败提示。Android 的 3.2.2 把已安装、未安装或过旧的受支持设备合并报告为 SUPPORTED，因此原生启动失败时提示检查 Google Play Services for AR，并保留照片出口。
- **已实测**：隔离的本地 Web 环境中，Camera preview → Continue with photo → Listen to the room → Start together → 15 秒自然到时 → Activity complete，浏览器无 error 日志。iOS Build 5 已实测相机可打开且跟踪正常。拒绝／撤回／设置恢复、关闭后再进及 Android 真机仍待验证。原生能力检查、授权和追踪日志以 `[ALONG AR]` 标识。

<a id="change-047"></a>

## 047 室内水平面检测与点选（P1）

- 2026-11-30 提出，状态 `in-progress`。先在同一个 Home 测试场景接入 `ViroARScene` 的跟踪事件和水平面 anchor 发现／更新／移除。第一版只识别可放宠物的室内地面或桌面；墙面、语义识别、深度遮挡不纳入首版。在 Android 排除朝下水平面；iOS 的水平面标记不区分朝向时，用第一轮设备实测确认允许的扫描范围。
- 使用 3.2.2 已有 `ViroARPlaneSelector` 验证：转发 scene anchor 事件，先展示简单平面网格；用户点到合格平面才得到实际交点和所选 anchor。若 SDK 的选择器在某平台对边界／交点不可靠，再验证 scene hit test 与已有范围匹配。点空处、尚未识别的点或跟踪受限时禁止提交位置。
- 流程状态为启动相机 → 扫描 → 可放置 → 已放置，另有跟踪受限／失败及照片回退。用少量临时操作提示；跟踪暂时丢失时冻结操作并等待恢复，不重复放置。选中的平面消失或重定位失败时明确重新扫描。避免每帧重置 React 场景。
- **过关条件**：能在光线正常的地面与纹理桌面检测、点选不同位置。点墙／无效区不创建对象；遮挡、快速移动或弱光后能提示并恢复或重扫。参见 [ViroARScene](https://viro-community.readme.io/docs/viroarscene) 和 [ViroARPlaneSelector](https://viro-community.readme.io/docs/viroarplaneselector)。

- **2026-12-01 实现**：用 3.2.2 的水平面 anchor 事件和 Viro 多边形实现可点选覆盖层。使用同一份平面边界做绘制、落点和拖动验证；有实际边界时用多边形，SDK 仅提供大小时才使用带中心偏移的矩形。排除朝下、垂直和已分类为天花板的面。跟踪不稳定时不可点选。桌面／地板检测和错误点击待 iPhone 实测。

<a id="change-048"></a>

## 048 用原始 2D PNG 在世界坐标放置伙伴（P1）

- 2026-11-30 提出，状态 `in-progress`。047 的点选交点先放一个简单调试标记快速验证坐标，再换成 `ViroImage` 或等效透明纹理节点。用 `src/theme/assets.ts` 的 Sleepy／Rabbit／Tabby 原图，先接 Home 当前伙伴 body，再为 050 复用现有内置活动姿态和自定义活动的 body fallback。按图片比例渲染，可见脚底贴合平面；先验证绕竖轴朝向相机的效果，固定合理的初始世界尺寸。
- 每个 AR 场景只存在一个伙伴。选用单一坐标基准：若使用选择器子节点则以所选面局部坐标渲染；若用 scene 根节点则保存世界坐标，不能把世界交点再叠加到平面偏移。对位置、图片加载和 tracking 失败提供可诊断状态；防止快速双击生成两个对象。
- **过关条件**：左右移动手机、退远靠近后，伙伴仍留在桌面／地板原位置并有正常透视；三张 PNG 轮廓透明、未拉伸、脚底不漂浮。换伙伴时验证复用或保持当前位置的实现。暂不做 3D 模型、跨房间重定位或持久锚点。参见 [ViroImage](https://viro-community.readme.io/docs/viroimage)。

- **2026-12-01 实现**：场景中仅保留当前伙伴的一张原版 PNG。地面小标记显示落点；PNG 保持源比例，以原文件的透明下边距校准脚底。伙伴只绕 Y 轴面向相机。移动手机后位置稳定、实际透明边缘和三张图加载待真机实测。

- **2026-12-01 用户确认调整**：绿色方块是唯一落点。手指点到已识别桌面／地板时，用该触点的相机射线与平面求交，方块中心固定在交点，伙伴脚底贴方块。同一会话中平面边界更新不移动已放置的位置。点空处不放置。

<a id="change-049"></a>

## 049 跟手拖动、边界与重新放置（P1）

- 2026-11-30 提出，状态 `in-progress`。048 通过后，同一平面内按住伙伴跟手移动。优先试 `ViroNode`／`ViroImage` 的 `onDrag` + `FixedToPlane`；用选中平面的位置、法线和合理距离设置约束。需要时把坐标投影到有效边界，避免响应回写与原生拖动互相覆盖；如果 SDK 路径不可靠，用触点射线与已识别平面求交作为替代。
- 拖动落点超界、坐标无效、平面丢失或跟踪变差时保留最后有效位置，必要时回到重新放置状态。跨桌面／地面通过明确的「重新放置」操作重选平面；一次拖动不自动跳面。提供点击重新放置作为无需精细拖动的替代。缩放手势和控制样式等核心流程通过后再定。
- **过关条件**：连续拖动不跳点、不升到空中、不和相机退出／页面滚动抢手势；松手后位置不回弹到原点。反复重放、取消、点空处均无重复对象。参见 [ViroNode 拖动约束](https://viro-community.readme.io/docs/vironode#dragplane)。

- **2026-12-01 实现**：用 FixedToPlane 处理拖动，显示的伙伴位置只接收原平面边界内的坐标。越界、跟踪丢失或平面被移除时保留最后位置。Place again 清除当前放置并恢复选面。179 项测试（含边界、坐标转换和无效输入）、TypeScript、whitespace 通过。Metro 已核对 iOS／Android 提供原生场景，Web 使用照片回退。047–049 合并做 iPhone 实测，保持 050–053 待后续。

- **2026-12-01 iPhone 反馈及调整**：站着拖远处地板上的伙伴时，需要按到头顶上方。改用原图在画面上的投影范围抓取，远处最小触控区 44 × 44 pt；按下时保留手指到绿色方块的屏幕偏移，拖动时用偏移后的射线移动方块及伙伴。出界、跟踪变差或平面移除时保留最后有效位置。继续用 Place again 换平面。

- **调整验证**：182 项测试及 TypeScript、whitespace 通过。新增测试覆盖重叠桌面／地板优先选择最近的有效交点、空处不放置、拖动射线与原平面求交及远近触控范围。8081 的 iPhone 实际启动 bundle 返回 HTTP 200，并核对 iOS／Android 使用新触控实现、Web 保留照片。之后用户在 iPhone 确认 048–049 的触点放置与近远抓取调整没有问题。完整回归仍见 051。

<a id="change-050"></a>

## 050 接入真实活动会话与相机生命周期（P1）

- 2026-11-30 提出，状态 `in-progress`。2026-12-01 更新页面范围、UI 偏好并实施。
- **计时已确认**：在活动内开启相机、扫描、放置、拖动、关闭相机与 Place again 时保持同一个活动。计时继续，已暂停则保持暂停；字幕、语音和提示进度维持。用户主动关闭后立即使用该页现有静态场景；再次打开须重新扫描与放置。沿用现有退后台暂停活动规则。
- **跨页相机已确认**：Home、Activity Setup、Session 共用同一个原生 AR 场景与世界落点。相机在 App 前台跨页保持，活动完成或提前离开均不关闭，回 Home 或 Continue a little longer 可继续查看原落点。前台由用户主动 **Turn off camera** 关闭；遇到系统打断、进后台、锁屏、权限撤回时按系统生命周期暂停或释放，回来尝试恢复定位，失效时提示 Scan again 或关闭相机。沿用此轮只验 iOS、Android 真机暂缓的决策。
- **入口已确认**：Home、Setup 与 Session 的场景卡右上角都能即时打开／关闭相机。照片模式显示普通相机图标，开启后同位置显示带红色斜杠的相机图标（优先复用已有成对美术 `18-camera-on.png` 和 `19-camera-off.png`）。关闭操作统一叫 **Turn off camera**（含无障碍标签）；打开的标签为 **Turn on camera**。关闭后直接切回该页静态图，不另外放文字按钮。Choose an activity、Library、History 保持现有布局，不添加相机按键或相机状态条，页面导航保留后台的同一 AR 场景。
- **Home 最终确认**：照片模式保持原有三伙伴原画、前后层级和横滑旋转。实时相机时，卡底 **Choose your companion** 控制区只显示当前名字和左右切换箭头，使用照片模式相同的循环顺序；不添加缩略图。放置前换角色决定下一只要摆放的伙伴。放置后每次换选都会在同一个绿色方块上实时替换角色贴图，保留 Viro 场景、世界落点与放置状态；按新角色校准脚底与抓取范围，贴图加载完成时切换以避免闪空，快速连续切换以最后选择为准。实时画面内的拖动只移动伙伴；关闭相机恢复原照片轮播与当前选择。Home 卡右下角删除 Expand scene，放大／全屏暂缓。
- **Setup／Session 已确认方向**：AR 卡保留原世界落点与手势范围，可换成活动对应的透明角色图（Home 坐姿 Sleepy → Setup 的喝水图 → 同姿势进入 Session；回 Home 恢复坐姿）。复用现有 `companionSceneActivityAssets`；按每张图校准可见比例及脚底位置，透明背景、PNG 资源未加载或没有合适活动原图时用该伙伴的 body。保留照片路径和现有 Start together 流程，不为活动增加必经的摆放步骤。不同画幅或视角可改变屏幕取景，真实落点保持。
- **My Day 暂维持现状**：保留其现有照片卡、日记布局及行为，这阶段不接入 AR、也不移除卡片。移除卡片作为后续单独的 UI 决定，待 review 日记本身的空间与陪伴作用。
- **Result 实施方案**：保留原完成／停止插画、奖励和结果按钮。AR 相机会话保持，但 Result 不新增实时场景卡，回 Home 或 Continue 可接回原落点；关闭入口继续只放在带 AR 场景卡的页面。跨页期间保持显式开启的相机与落点，界面没有活跃场景卡时停用 AR 手势并隐藏视图画面，勿销毁原生实例。
- **实施与验收**：把现有 Home 测试预览改成共享宿主和三个场景窗口，切页、换图、改变场景卡大小、Pause／Mute／Captions／Finish、打开时长设置和阅读弹窗不重建宿主或重排计时。先验 iPhone Build 5 的 Home → Discover → Setup → Start together → Result → Continue／Home，同一落点、姿势换图和续时奖励去重；再验主动关闭、重开重新放置、拒绝权限、不支持设备、系统中断及触控边界。保留原生依赖和配置，只有真机证据指向原生问题才讨论 rebuild。

- **12/01 实施**：导航根部保持一个 Viro 实例；Home、Setup、Session 提供共用场景的显示位置，未显示实时卡的页面继续保留世界坐标。Home 名字与箭头可实时换角色，活动卡使用对应的透明 PNG、保持脚底对齐。已移除 Home 的 Expand scene；相机开关图标、实时落点和现有照片作为回退都接入。用户主动关闭时销毁场景；返回前台复查权限；iOS 无法恢复跟踪时可 Scan again。系统相机授权弹窗不触发活动暂停，真正切后台仍按现有规则暂停。上述原生行为待 iPhone 验收。

<a id="change-051"></a>

## 051 双平台真机验收与 demo 回归（P1）

> **2026-12-01 范围确认**：目前没有可用的 ARCore Android 手机。本阶段只做 iOS 集成和真机验收；Android 真机矩阵等借到设备后补测。

- 2026-11-30 提出，状态 `unresolved`。045 首个 iPhone 冒烟后就开始收集结果；核心功能实现后，在新版 iPhone 与支持 ARCore 的 Android 真机分别完成完整矩阵。记录每台设备／OS、系统权限、原生 build 号、JS commit、场景和通过／失败项。
- 同一份清单：可用与拒绝权限 → 扫描地面／桌面 → 放置三个伙伴 → 移动手机核对空间稳定 → 跟手拖动／边缘／重新放置 → 弱光／快速移动／恢复 → 退出、后台、再进入 → 照片模式完成活动。照片模式也覆盖 Web／Expo Go，真机跟踪单列。
- 用至少一个有计时活动、一个无计时／自定义活动覆盖 Pause、Mute、Captions、自然到时铃、提前结束与 Continue 的回归；核对清楚 demo 时哪个是真实相机、哪个是照片回退。测试使用演示数据，避免发布用户相机画面或日记。
- 如果 Android 真机未借到，可持续完成 iPhone 交互和 Android 编译／照片回退，双平台世界跟踪仍标未验收。发 Android release 前独立验证发给用户的实际 build profile；关注现有 [rebuild 交接记录](rebuild-handoff.md) 中 3.2.2 的 minified release 风险，只有实际需要才由原生负责人确认升级与 rebuild。

- **12/01 软件验证**：186 项测试、TypeScript、whitespace；iOS／Android／Web JS export 及 8081 iPhone bundle。隔离 Web 走通照片模式和 No timer 活动、Settings 切 On request、右下角纯图标提示、结束与好友解锁；没有使用真实日记或云端数据。当前机器只识别到模拟器。iPhone Build 5 需实测同一实体位置跨 Home → Setup → Session → Result → Continue／Home、相机开关／权限／中断、活动音频和字幕；Android 实机暂缓。

<a id="change-052"></a>

## 052 AR 界面定稿与 004 场景控制（P2）

- 2026-11-30 提出，状态 `unresolved`。045–050 核心路径跑通后，给用户实际截图或录屏审核。沿用现有 Figma、2D 美术和排版风格。审阅相机入口放在哪里、扫描／可放置／跟踪受限怎么提示、重新放置在哪里、照片模式如何标识、相机和字幕控制如何共存。
- 与 [004](#change-004) 对照：12/01 确认移除 Home 场景卡右下角的 Expand scene；页面内放大、全屏与缩放手势本阶段暂缓。真 AR 按世界／平面坐标处理；独立的照片摆放和无背景选项另行审核。
- **验收**：小屏、长字幕、安全区域、VoiceOver 的相机与提示图标按钮均可用；Home 卡内没有放大按钮或占位弹窗。检查图标和字幕不抢占拖动及放置触点，真实跟踪引导与权限回退文案与 046–050 实际行为一致。

### 2026-12-01 Session 字幕与提示按钮初版

- **推荐的字幕表现**：计算伙伴头部在相机画面里的位置，让现有样式的 React Native 2D 字幕气泡跟随显示在头顶。字号、行距与可读宽度保持统一，不随伙伴的远近变小，不随手机倾斜而旋转。短句最适合跟随；头部出画、跟踪暂失、气泡遮住相机按钮或长字幕放不下时，回到场景卡内的固定字幕位置。只显示一份字幕，无障碍朗读不因为位置更新重复播报；字幕气泡本身不拦截拖动。头顶效果待实机看可读性与抖动，再决定是否首批使用。
- **Ask for a prompt（最终确认）**：从 `SessionCaptions` 气泡拆出来，复用当前的 request 图标，去掉可见文字。在照片与 AR 两种模式都固定于 **Session 场景卡右下角**；按钮静止，不跟随伙伴。继续只在 On request 且 Captions 开启时显示，暂停或发完时禁用；已发完的图标保留禁用外观和 VoiceOver 标签 `All prompts shared`，可用时无障碍标签为 `Ask for a prompt`。保持至少 44 × 44 pt 的触控区域与清晰底色；给右上相机、右下提示及字幕分别留出空间。只有图标的触控区域优先处理点击，其余画面保留放置／拖动。Pause／Mute／Captions／Finish 的位置和行为沿用现有规则。

- **12/01 实施**：相机图标在场景卡右上角，Session 的提示图标在右下角。字幕按头部投影跟随，若画面外、长句无法放下或跟踪受限，使用固定字幕位置。Web 已确认提示按钮尺寸 46 × 46、无可见文字、可点击；真机视觉与字幕抖动仍待审核。

- **12/02 场景微调（已实现）**：Home 照片左上角统一为 `Sample room`。AR 左下角的 `Place again`／`Scan again` 使用与相机入口相同的按钮边框、底色、圆角、按压态与触控高度，和左上角状态标签区分。Session 字幕以伙伴头部为锚点，可自然超出场景卡；只在可见页面边缘限位，不因卡片空间不足切换位置或隐藏。短暂跟踪中断时保留最后有效投影；Captions Off 隐藏，提示按钮继续固定在右下角。窄屏 Web 验证字幕可越出场景卡且保持可见、暂停和 Captions 开关可用；188 项测试和 TypeScript 通过，8081 的 iPhone bundle 返回 HTTP 200。实时 AR 视觉效果待 iPhone 复核。

- **12/02 最终确认并实施**：以下规则取代本节此前的字幕越界与提示显示规则。Session 的 `Ask for a prompt` 保留右下角纯图标，On request 下始终显示，独立于 Captions 与 Mute。暂停或全部提示已请求时继续禁用。场景状态、相机、重新放置／扫描、请求提示均使用 75% 不透明度的底色；`Place again`／`Scan again` 的可见按钮缩为 32 pt 高、文字 12 pt，保留至少 44 × 44 pt 的触控区域。
- **透视字幕**：AR 伙伴放置后，字幕底部中心与头顶水平对齐，高出头顶 3.5 cm（世界坐标），气泡和文字随相机投影整体近大远小，长句向上生长。场景卡裁切越界部分；相机移回时，仍启用的当前字幕可重新入画。短暂跟踪受限时保留最后有效投影；照片模式和等待放置时使用卡内普通字幕。iPhone Build 5 待实测近远变化、边缘裁切和拖动跟随。

- **本轮验证**：189 项测试、TypeScript 和 whitespace 检查通过，8081 的 iPhone JS bundle 已包含新的透视字幕逻辑。Web 照片模式验证 Captions Off 仍可用纯图标请求提示，打开字幕后显示刚请求的内容；暂停后按钮禁用，切回 Occasional 后隐藏。

<a id="change-053"></a>

## 053 首次使用 AR 的情境引导（P2）

- 2026-11-30 提出，状态 `unresolved`。052 的入口和操作定稿后，再审核精简引导。建议在第一次主动打开相机时说明用途，允许继续用示例照片；扫描中只提示慢慢移动手机、对准有纹理且光线足够的水平面。识别成功后提示点击放置，放置后再提示可拖动／重新放置。跟踪失败时按当前原因提供下一步。
- 审核 Skip、再次查看的入口、何时记住用户看过引导，以及当前设备如何显示不支持；不在第一次进 App 时强制申请相机。先找没看过原型的人按实际功能走一遍，能独立摆放、移动、退出并继续活动即达到目标。与 [037](#change-037) 的全 App onboarding 分开，后者暂放。


- **2026-12-01 用户确认**：用户主动点相机且确认设备／包不支持 AR 时，直接弹一个简短错误弹窗和 **OK** 留在原静态场景，不进入扫描或放置。建议文案 `AR camera isn’t available on this device.`；只有确知缺少原生能力时才区分已安装的 build 不支持。权限拒绝、暂时启动失败、跟踪受限按各自原因回退或重试。关闭相机的可见／无障碍用语统一 **Turn off camera**；照片模式自动接替。

- **12/01 实施**：用场景卡内随状态变化的扫描、点选、跟踪恢复提示引导，始终允许关闭相机。主动开启不支持的设备时用系统提示框恢复照片。首轮 iPhone 体验待验证。

<a id="change-054"></a>

## 054 Friends：随机解锁、新伙伴可选、Home 三槽位与解锁 demo

- 提出日期：2026-11-30；最新确认：2026-12-01。状态 `in-progress`（功能已实现，Web 已验核心交互，待 iPhone）。
- **2026-12-01 用户最终决定**：保留溢出分数；新六位使用自己的 body、暂共用 Sleepy 声音和共享活动字幕；Home 自动替换最久未选的非当前角色；全部解锁后仍每满 100 扣除 100，不将进度停在 100。其他建议均已确认。此更新覆盖本项 11/30 的直接归零／字幕优先／全部解锁后封顶建议。
- 覆盖 [016](#change-016) 的“解锁暂缓／禁止 demo／100 分显示 under construction”阶段限制。保留 016 已有页面、原始美术、三档计分和 session 去重；不重新设计 Friends。
- 本项独立于 045–053 的 AR 开发；实施时不修改原生依赖、lockfile、Expo／EAS／app 配置、权限、签名或构建身份，不以再次 rebuild 为前置条件。

### 用户明确要求

1. 用户完成活动、**本轮熟悉度达到或超过 100** 时，从尚未解锁的伙伴中随机解锁一位，不能重复抽中已拥有角色。活动完成页弹窗恭喜用户；`See the new friend` 打开新伙伴的 Available 详情页；右上角 `X` 关闭后仍停留在当前活动完成页。
2. 新解锁伙伴的详情复用 Sleepy 的 Available 布局，显示 `Choose [companion name]`、`Back to Companions`。不再显示 under construction；未解锁者仍不可 Choose。
3. Home 仍是三个伙伴的旋转选择，新朋友替换其中一位**当前没有选中**的伙伴。例如当前 Sleepy，解锁 Snake，可替换 Rabbit；不得把 Sleepy 自动换走。被替换者仍属于已解锁集合。
4. **保留溢出分数**：每达到 100 扣除 100，再进入下一轮。例如 **99 + 5 = 104 → 解锁一位、显示 4**；95 + 8 → 3，90 + 10 → 0。当前奖励最多 10、有效本轮分数小于 100，因此一条正常完成只会触发一次解锁。全部 9 位已拥有后仍按同样规则滚动熟悉度（分数对 100 取余），不重复解锁、不从空集合抽取、不弹新朋友祝贺，也不封顶 100。
5. Friends 页面最底部靠左加入小按钮 `Unlock friend demo`，把**当前轮熟悉度设为 99**。之后仍须完成一条新的、可计分的活动才真正解锁；按钮本身不生成活动历史、不直接解锁、不伪造 lifetime 得分。

### 当前仓库素材审计（2026-11-30）

- `src/theme/assets.ts` 的 `CompanionId`／伙伴映射目前仅含 Sleepy、Rabbit、Tabby；三者各有 18 个内置活动的图片映射。Sleepy 在 window／outside 场景复用坐姿 body，因此“有映射”不代表每个场景都是独立的新姿态。
- Rabbit、Tabby 各有 18 张 `activity-[id]-*.png`；三位均有 Home 活动／Invite／My Day 入口图片。Sleepy 另有 `sleepy-cheer.png`；完成页对 Rabbit／Tabby 已采用普通 body，故新伙伴使用 body 完成图与现有模式一致。
- 六位新增角色在 `assets/along/` 各有 **1 张透明 512×512 身体图**，已逐张查看，均为原有编织宠物风格。当前没有这些角色的独立头像、活动姿态、Home 三种动作图或专属完成庆祝图。

| 角色 | 现有 repo 图片 | 可以立即复用的用途 |
| --- | --- | --- |
| Hamster | `friend-hamster.png` | Friends 卡片／详情、Home body、通用陪伴场景 |
| Squirrel | `friend-squirrel.png` | 同上 |
| Snake | `friend-snake.png` | 同上；需单独检查盘身底部与阴影对齐 |
| Fox | `friend-fox.png` | 同上；需检查尾巴的可见边界 |
| Piglet | `friend-piglet.png` | 同上 |
| Alpaca | `friend-alpaca.png` | 同上；需检查长颈造成的视觉高度差 |

- 以上是**当前本地 repo**的结果，不宣称 Figma 或队友其他目录没有更多素材。旧 016 中“六位身体图缺少”是 11/19 历史，身体图现已在 repo；六位独立头像仍未找到。
- 当前录音目录／voice catalog 仅覆盖原三位。活动字幕由共享 `voiceCatalog` 文本生成，可以复用；My Day 的伙伴白名单也只有原三位，不能仅解除详情锁定后就宣称新伙伴完整可用。

### 已确认的素材与声音方案（2026-12-01）

- 保留原三位完整活动图；新六位在 Setup／Session／完成／自定义活动中统一显示**自己的现有 body**，配原活动背景与文字。表达“陪你做活动”，不强行为其制造手持道具或动作。避免选中 Snake 却出现 Sleepy／Rabbit 的整张图。
- Home 的三个功能入口对新六位也复用自己的 body，保留原入口组件尺寸、文字、按钮和页面结构。能量选择可先用其 body 缩略图，保持 contain 与足够留白；若效果不佳，再审核裁切头像，不直接生成新图。
- 为所有页面提供统一的 `activity art → companion body` 安全回退；按透明图片的可见范围调视觉比例与落脚位置，避免 Alpaca 太高、Snake 太小或尾巴被裁掉。AR 后续可复用同一 body 素材解析逻辑，但本项不实现或修改 AR。
- **声音已确认**：新六位暂时共用 Sleepy 的现有录音，包括同一 cue 对应的实际音频时长／加载信息；原三位仍用各自录音。伙伴显示身份保持真实新角色，不把头像、名字、日记身份改成 Sleepy。当前 `companionPrompts.ts` 按 activity ID 从共享 `voiceCatalog` 取文本，**同一活动、同一提示序号的字幕在所有角色之间相同**，差别是原三位的声线。内置不同活动仍有各自的提示序列，自定义活动共用 custom 序列；不是全 App 所有活动都说同一句。实现时保持音文 cue 一一对应、Occasional／On request 与独立 Mute／Captions，不重加频率滑条、不强制静音或改变用户偏好。完成提示音继续遵守现行 Mute 规则。

### 实施计划：数据、完成事件与弹窗

1. 将“完整角色目录”“初始三位”“已解锁集合”“Home 当前三个槽位”“当前选择”分开。扩展角色 ID，但不把九位自动设为已拥有；旧数据默认仍只有 Sleepy／Rabbit／Tabby，保留原选择、进度、历史、收藏与日记。
2. 在现有 Profile 上增加最少必要字段，如 `unlockedCompanionIds`、三个稳定 `homeCompanionIds`、用于替换的最近选择顺序，以及带 `sessionId`／friendId 的待展示解锁回执。复用既有 profile 持久化和同步，不建新一套账号或存储。
3. 在同一次本地完成状态更新里计算奖励、判断 >=100、抽取未解锁角色、保存结果、更新三个槽位和扣除 100 后的余分；**先保存选中的结果，渲染时不重新抽签**。每次解锁在剩余角色中等概率选择，最多一位。
4. 沿用 Low +5／Medium +8／High +10、提前离开 0、无计时 Finish 完成。同 session 的 Continue a little longer、重复完成回调、返回结果页或重启均不重复计分／抽取。029 部分熟悉度仍暂缓。旧版历史归零／under-construction 次数不追溯兑换新朋友。
5. 将新的解锁弹窗放在**对应活动完成页**的流程中，避免现行全局 notice 在 Session 还没导航到 Result 时抢先弹出。弹窗可含新朋友原图与名字。X／系统关闭只确认这次展示，不撤销解锁；`See the new friend` 确认回执后打开对应详情。查看详情不自动选择新伙伴。
6. 按已确认方案从该详情的 Back 返回 Friends；活动完成结果保留可恢复的 session 路由，不因查看新伙伴再次结算。若 app 在抽签后关闭，恢复同一已保存结果，不能重新抽取或重复弹出已确认的祝贺。对旧 pending notice 做明确迁移，不将旧 bool 当成新的抽签许可。
7. 当前 `cloudDocuments.normalizeDocument` 会经过 `parseProfile`；必须一起扩展解析／校验，避免新字段被标准化丢弃。离线重启和重连恢复需保留已拥有集合与解锁回执；检查现有文档同步冲突路径。客户端本地一次更新不等于跨设备数据库事务，不承诺两个设备同时完成时一定只抽一次；若现有同步无法保住集合／去重，实施前报告并收窄 demo 到单设备，不临时扩建后端。

### 实施计划：页面联动与 Home 三槽位

- Friends 的 `3 of 9`、Locked／Available／With you、卡片透明度／锁图标及规则 bullets 都改为按已解锁集合计算；保留现有展开／收起，不改成说明弹窗。
- Available 详情可 Choose。Locked 详情说明还需多少熟悉度才能**随机**获得一位，不能暗示当前查看的角色必定下一只。
- 已确认自动替换两个未选伙伴中最久未被选择的一位；初始顺序提供稳定 tie-break。保存三个槽位，重启不随机换人。刚解锁时仅改变后排某一槽，不自动旋转／切换当前伙伴。
- 所有已解锁角色都可从 Friends 重新选回。选择不在 Home 三槽位里的角色时，同样替换最久未选择的非当前槽，再切到新选择；换掉只影响 Home 快捷展示，不重新锁定或丢失角色。继续保持三个稳定槽的现有拖动、动画和图层算法，回归 012／017 的前后遮挡修复。
- 全面检查 Home 入口图／名称、发现页能量图片、Setup、Session、完成图、Invite 文案／自定义活动、My Day／Read my day 的角色保存与解析，以及声音／字幕源；锁定 ID 或坏数据不得进入会话，缺素材不得崩溃。避免渲染依赖当前全局选择而把已结束活动的文案／图片切成刚 Choose 的另一位；必要时按原 session 保存伙伴身份，不改旧日记伙伴。
- `Unlock friend demo` 保持小按钮外观但可点区域足够，左对齐放在 Friends 内容底部；页面可滚动，不盖住最后一排。设为 99 后立即更新进度，不把 demo 写成一次活动完成、不增加累计得分／重置次数；连点仍是 99。旧数据解析不能拿历史总分覆盖新的本轮进度。

### 2026-12-01 确认结论与旧文案清理

- 用户确认 body 复用、共用 Sleepy 声音、Home 自动替换及其他实施建议；本项目前没有阻止后续实现的待确认问题。新六位不是只显示字幕的模式。
- 全部伙伴解锁后熟悉度仍每满 100 扣除 100、保留余分；`Unlock friend demo` 仍可设为 99，但没有剩余朋友时不承诺下一次完成能解锁新朋友。Friends 文案可显示 `All friends unlocked`，不再显示距离“下一位新朋友”还差多少，改为普通本轮熟悉度说明。
- **实现完毕后全局检查并替换产品中不再真实的旧文案**，包括 `New companions are under construction`、`New companion under construction. Come back later!` 及单复数变体。不能仅改解锁弹窗、却留下 Friends 规则或详情页的占位说明。
- 当前已定位：`src/components/CompanionNotice.tsx` 的旧弹窗、`src/screens/CompanionScreen.tsx` 的锁定详情占位、`src/screens/FriendsScreen.tsx` 的 familiarityTips。新弹窗使用真实祝贺和角色名；锁定详情解释累计熟悉度随机解锁；规则说明达到 100 随机解锁、**保留余分**及全部解锁后的计分。
- 修改记录中的旧实现文字仅作为历史保留并明确被 054 覆盖；同步更新维护中的当前功能说明，不伪造过去已实现解锁或改写历史验收事实。此轮只记录将来的代码清理要求，不提前修改上述源码。

### 预计涉及文件与验收

- 预计角色／素材：`src/data/companions.ts`、`src/theme/assets.ts`；Profile／session／provider 和本地／云端标准化；Friends／Companion／Home／Result 及现有 notice。按实际搜索结果补齐 Invite／My Day／journal、声音入口与通用图像组件，不通过强制类型转换绕过原三位限制。
- 重点验证：99 + Low → 4、95 + Medium → 3、90 + High → 0，均只解锁一次并正确保留余分；低于 100 不解锁；随机结果未拥有；重复完成／Continue 不重复；X 留在完成页、See 去正确详情、Choose 后 Home 当前伙伴正确、Back 行为明确。
- 继续验证：六位陆续解锁、槽位无重复且不挤走当前伙伴、已替换角色可重新 Choose、横向滑动／zIndex／Reduce Motion 正常；全部解锁时仍每满 100 扣除 100 并保留余分、无空抽签／重复祝贺；demo 连点／重启不会变真实历史；旧版本资料迁移、离线重启与同步重连不丢集合。
- 每位新朋友至少通过内置活动、自定义活动、My Day 保存／读取、Captions 两模式、Mute 组合的冒烟；新六位确实播放 Sleepy 对应 cue 且字幕一致，不误报缺录音，图片无错角色／裁边；产品运行文案不再宣称新伙伴仍在 construction。后续 AR 会自行做其 native 验收，本项不代为标记通过。
- **12/01 实施与验证**：随机结果及对应完成会话与历史一起保存在现有 profile JSON。奖励确认后保留余分、自动更新最久未选的非当前槽位，未确认的祝贺可恢复；Choose 允许所有已解锁角色回到 Home 槽位。新六位使用本体图、Sleepy 的语音和共享字幕，并以各自身份保存 My Day。网页实际验证 99 + Low → 4、弹出 Fox、重启恢复同一结果、See → Back to Companions、Home 三槽位及 Fox 日记保存；无浏览器 error。测试验证全部六位解锁无重复、全部获得后继续滚动、提前退出与 Continue 不重复计分、现有云文档规范化及离线回归。沿用原 profile 文档与版本冲突逻辑；并行跨设备解锁不在本次验收范围。

<a id="change-055"></a>

## 055 Home 右上角 Friends 改为纯图标

- 2026-12-01 提出，状态 `unresolved`。去掉 Home 右上角 Friends 按钮的可见文字，只保留现有 Friends 图标。与相机入口使用一致的按钮外框、视觉尺寸和触控区域。Friends 保留在 Home 头部，AR 相机入口按 050 改放场景卡右上角。
- 保留原有图标素材、到 Friends 的跳转和 VoiceOver 的 `Friends` 标签。验收包括小屏头部、两个图标各自易点按，以及原有导航。
- 12/01 已实现并在 Web 验证图标无可见文字、Friends 跳转正常，待 iPhone 核对头部排版。

<a id="change-056"></a>

## 056 Choose an activity 首屏显示三张建议卡

- 2026-12-02 提出并实施，状态 `in-progress`。缩短 **Suggestions** 中的活动卡，让三项建议在 iPhone 竖屏普通系统字号的首屏完整可见，无需滚动查看第三张。
- `DiscoverScreen.tsx` 复用 Library／History 已有的紧凑活动卡。保留伙伴原画、标题、时长、收藏入口和卡片跳转。页面可滚动，以容纳更小的可用区域或较大的系统字号。
- 验证：375 × 647 的 Web 可用视口中，Low／Medium／High 刷新前后的三张卡均完整出现在首屏。第三张卡的收藏和进入 Setup 均通过。189 项测试、TypeScript 与 whitespace 检查通过；iPhone 待验收。
- iPhone 反馈：初版卡片偏小，列表底部留白较多，标题换行时单张卡会变高。改为按安全区内的实际剩余高度等分三张卡，统一卡高，标题可显示两行。空间不足时按系统字号保留最小高度，页面仍可滚动。
- 调整后验证：393 × 753 的 Web 可用视口下三张卡各高 122，末尾留 22 空间；375 × 647 三档首屏均完整可见；320 × 647 混合单行与双行标题时三卡均高 88。在 320 × 568 仍可滚动选择第三张。189 项测试、TypeScript 和 whitespace 检查通过。

<a id="change-057"></a>

## 057 修复新伙伴的云同步，重试提示移到页底

- 2026-12-02 用户批准并实施，状态 `in-progress`。线上日志显示 `Invalid profile document`（SQLSTATE 22023）。[054](#change-054) 启用六位新伙伴后，原资料写入 RPC 仍只接受 Sleepy／Rabbit／Tabby，失败的资料可挡住 [038](#change-038) 队列中的日记和设置。
- 迁移 `20261202134704_along_allow_unlocked_companions` 已部署到 ALONG Supabase。资料校验接受九位已知伙伴 ID，保留其余字段校验、认证身份、RLS 与操作 ID 去重。待同步资料继续用原队列和原操作 ID，打开 App 或回到前台时重传。
- Home、My Day、Read My Day 的同步提示统一放在可滚动内容末尾。连接失败显示小字 `Saved on this device · Sync pending`，持续约 4 秒后增加小型 `Retry`。RPC 参数被拒绝时使用 `Sync needs attention`，不提示网络离线。同步成功后页底提示消失；本机的读取、保存或删除错误继续按现有方式显示。
- 验证：在已部署数据库中用事务回滚的合成资料验证九位写入、重复操作 ID、未知 ID 拒绝、日记与设置写入及跨身份读写隔离。190 项测试及 TypeScript 通过，回归测试覆盖失败后重启时队列用原 ID 恢复，并继续写入日记。隔离 Web 模拟失败时验证三页的提示顺序、页底小型 Retry 及失败后延时重现。iPhone 上既有队列是否清空仍待确认。

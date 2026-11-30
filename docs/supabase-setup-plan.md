# ALONG Supabase setup：仅迁移当前已实现的数据

更新日期：2026-11-30；P0 基线记录为 2026-11-29（America/Los_Angeles）。本方案替代 11/19 的旧提案，按当前代码和用户最新确认执行。状态：云端配置与接入验证完成，待新版 iPhone 开发包实机验收；实际结果见文末执行记录。

## 已确认范围

- 使用持久化匿名 Supabase Auth，不加邮箱／密码／OAuth、profile page、注册或登录门槛。同一 app 安装保留登录凭据，正常重开继续使用同一身份；不在每次启动时新建匿名用户。
- 用户要求只覆盖当前代码已有内容。Markdown 中 unresolved、暂缓或尚未实现的功能不预建数据结构／接口。
- 完成计时活动或主动 Finish 无计时活动，按 Low +5、Medium +8、High +10；提前离开仍为 0。Continue 同一 session 不重复计分／记录历史。029 暂缓，不实现部分熟悉度。
- 满／超过 100 时，本轮 familiarity 归零、保留累计总分／重置次数／历史，显示 `New companion under construction. Come back later!`。不新增解锁机制或已拥有伙伴表；仅三位 starter 可选。
- My Day 继续本地确定性 pre-written responses，保存实际 reply／replyId。035 的 LLM 方案已取消；日期归档、单条编辑／删除及按日 Clear 沿用现有 journal document。
- 不上传相机帧、音频录音、AR 跟踪或逐秒 timer。产品插画／字体／原语音仍在 ALONG/assets，静态目录和原始 ID 不改。

## 当前代码的数据清单

| 当前本地 key／内容 | 当前真实行为 | 云端对应 |
| --- | --- | --- |
| `along-native-profile-v1`：version、companion、savedIds | 伙伴选择与有序收藏 | 用户的 profile document |
| 同一 profile 的 customActivities | Send invite 时即保存定义；id、title、seconds、noTimer、createdAt | 原样保留，定义不自动收藏／完成 |
| 同一 profile 的 completed | 最近 100 条；sessionId、activityId、completedAt、reward、自定义 activitySnapshot | 保留 ID、顺序和快照，不重新奖励 |
| 同一 profile 的 familiarity、familiarityTotal、familiarityResetCount、pendingCompanionNotice | 本轮分数、累计、归零次数、待显示通知 | 原样持久化，不从最近历史重算总分 |
| 同一 profile 的 creditedSessionIds | 保留已离开可见历史的奖励 ID，避免重复领奖 | 原样持久化，不把它们伪造成新历史 |
| `along-native-session-settings-v1` | timerDisplay、promptFrequency、showCaptions、muted | 独立 settings document，保留旧 Quiet 的现行迁移规则 |
| `along-native-journal-v1` | version、entries：id、createdAt、dayKey、timezone、companionId、mood、text、reply、replyId | 独立 journal document，与活动／熟悉度分开 |
| 当前正在进行的 Session、草稿、推荐／Undo、滑条位置 | 当前内存临时数据 | 不新增重启恢复或云端存档 |
| PoetryDB 当前请求／诗歌、场景照片、图片／MP3／字体 | 临时请求或 app 资源 | 保持现有行为，不改成远程必需资源 |

日记所有已保存日期均保留，Read my day 按已存 dayKey 浏览，今天即使无记录也可选择。035 的 Clear 只移除当前查看日期，编辑只替换该 entry 并在保存时重算其固定回复；其他日期、原 ID／分享时间／时区／伙伴与 profile／settings 不变。不增加 scope／表／认证能力。

## 保持简单的云端模型

使用 `public.along_documents` 一张表、每位用户三个独立 scope 的行：

- 主键 `(user_id, scope)`；scope 仅 `profile`、`settings`、`journal`。
- value 为当前上述数据结构的 JSONB，不重写 UI／领域模型，也不照旧提案建立大量未使用的解锁、AR、LLM 或用户媒体表。
- revision 为乐观并发版本，last_operation_id 用于同一写入请求重试去重；updated_at 为服务器时间。
- RLS 按 auth.uid() 隔离私人数据。匿名登录后的角色是 authenticated，不能仅检查角色而不检查 owner。
- 客户端只使用项目 URL 和 publishable key；service_role／secret 不进入 app 或公开环境变量。
- 受控的 compare-and-set RPC 保证版本不符时不静默覆盖新数据，同一 operation 重试不重复写。当前单设备匿名范围不建设跨账号合并或多设备冲突 UI。
- 现行计分／去重继续由现有领域逻辑计算，云端保存最终状态，不把每次同步当作新的奖励事件。当前并未建设竞赛型服务器防作弊或新奖励机制。

一个 scope 的新快照只修改自己的一行。035 每日 Clear 提交筛除所选 dayKey 后、仍保留其他日期的 journal document（仅当没有任何剩余记录时才为空），不删除 profile／settings。单条编辑／删除也走相同队列，避免重试或拉取复活旧内容。

## 迁移、离线和重试

1. 读取并保留现有三个本地 key，首次同步前保存独立原始快照。使用现有 parser 校验，但不清空原数据。
2. 恢复已有匿名 session；首次没有已知 owner 才建立匿名身份。有已知 owner 却丢失凭据时停止云同步、保留本地，不静默换新账户或把旧数据上传到另一账户。
3. 恢复持久化 outbox。写入先可靠记录待同步快照，再更新本地缓存；重启可从 outbox 恢复未完成本地写入。
4. 新匿名账户没有云记录时，原样导入现有 document，而非重新运行完成奖励或加上旧总分。
5. 已有云记录且本地缺失时恢复；已有双方不同数据但无法证明版本关系时报告冲突，不自动合并／相加或覆盖。
6. 写入使用稳定 operation ID，服务器成功但响应丢失时重复请求仍只确认同一快照。新操作在旧请求进行中发生时，不被旧成功回调清掉。
7. 网络失败仍保存到本地，保留待同步内容；回前台／重试再同步。计时、Pause、字幕不等待数据库请求。
8. 成功同步后才清掉对应 outbox 项。任何身份／项目不匹配都暂停上传，不接管别的项目。

本地缓存是离线与启动恢复的一部分；“迁移到 Supabase”不等于删除所有 AsyncStorage。

## 身份、UI 和 rebuild

- 同一安装、同一存储环境下，凭据保留即可恢复匿名身份。卸载、清理 app 数据、退出身份或改变应用身份后，不承诺找回。云端有记录与能恢复登录是不同问题。
- Expo Go、ALONG development build、浏览器不是同一份本地存储或匿名身份；本轮不实现它们之间的账号绑定／迁移。
- 正常状态保留现有页面布局和原图；仅在云同步失败／冲突时给轻量反馈与重试，不添加 profile page。
- 使用现有 AsyncStorage 加纯 JS Supabase client／URL polyfill，不引入新的原生存储或认证库。此次基础数据接入本身不要求老师 rebuild；现有 ExpoAudio 缺失和本轮加入的 AR 原生依赖仍需新的原生包。

## 与 AR 的边界

- 用户确认 iOS 和 Android 都要能使用 AR，保留现有 2D 透明伙伴美术，不制作 3D 模型。用户随后批准全部 P0：已固定安装 ViroReact 3.2.2 并准备双平台相机／AR-Optional 配置，需要新 development build；实际 AR 交互属于 P1，尚未实现。
- Supabase 不为尚未实现的 AR 建表。相机跟踪、平面检测和放置是设备上的会话状态；拒绝权限／硬件不支持时使用现有照片场景。
- 没有新原生包时不能在旧 ALONG 包／Expo Go 验收 AR。可做源码与配置检查；真机须新包或具备签名条件的本地构建。
- 当前 Mac 是 ARM64。Google ARCore 的模拟器要求 x86／x86_64，ARM64 AVD 不能替代 AR 验收；最终借用一台支持 ARCore 的 Android 手机测试。没有测试前不宣称 Android AR 已验证。

## 明确不包含

029 部分熟悉度、真实新伙伴解锁、032 自定义活动编辑／删除、LLM、037 onboarding、BGM 及真实 AR 状态持久化仍不实现。035 日期归档／单条管理沿用现有 JSON，036 提示音是本地瞬时事件；两者都不需要新的 schema／API。

## 验收

- 三份 document 覆盖所有当前已持久化字段；历史 ID／顺序／自定义快照、熟悉度的当前值和累计值、通知状态、设置与日记原文／回应全部一致。
- 同一完成请求和 Continue 不重复奖励，99 +10 仍归零并累计为旧 total +10，不改现行规则。
- 断网、重试、服务器响应丢失、请求中再次修改、重启恢复 outbox，不丢数据或重复加分。
- 035 落地后的新验收：Clear 所选日期后，该日内容在本地／云端均移除，其他日期完整保留，重开不恢复被清日；其他两份 document 不变。P0 已有全量 Clear 测试仅是旧行为记录，不等于这条新验收通过。
- 身份持续恢复；两个匿名用户无法互相读写。项目／身份丢失不静默上传旧数据到新 owner。
- 类型、现有回归、存储同步测试和平台导出；实际项目的匿名 Auth、RPC／RLS、同身份恢复和用户隔离已完成云端联调；真实 iPhone 的存量数据迁移仍待用户安装新包后验收。

## 执行记录

- 2026-11-29：按用户批准创建独立 [ALONG Free 组织](https://supabase.com/dashboard/org/munsuloycxwxsnzzxhsk) 和 [along 项目](https://supabase.com/dashboard/project/ihktebzdidjjywpvsxzd)，区域 us-west-1，创建报价 $0/month。未改动原 Haoran 的两个项目。
- 已启用 anonymous sign-in；应用没有登录／profile 页面。迁移版本 `20261129104131_along_current_user_documents` 已在实际项目应用，生成的数据库类型与 SQL 一并保留在 repo。
- 两个独立合成测试账户已验证：恢复相同匿名 session、当前完整文档读写、完成 5+8+10=23 且不重复、独立 journal Clear、跨用户读／插入失败、未认证读取失败。测试没有读取或迁移真实手机数据。测试账户清理未执行（删除工具的确认已过期）；它们与真实用户隔离。
- 115 tests、TypeScript、iOS／Android／web JS export 通过；14 项新存储测试覆盖离线、本地备份、持久 outbox、丢失响应、并发新写入、重启和冲突保护。
- 安全 advisor 的 anonymous-access warning 符合本项目明确选择的匿名 Auth；策略仍含 auth.uid() 所有权条件，双用户隔离实际测试通过。[说明](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins)。性能 advisor 无发现。
- 现有 EAS profiles 配置 public URL／publishable key；本机 `.env` 仍忽略，只有公开客户端参数可进入 app，不放 secret／service_role key。
- 双平台 prebuild 通过，Android arm64 debug 原生包编译通过并确认含 ExpoAudio／Viro／ARCore。iOS CocoaPods／签名安装与两平台真机 AR 跟踪未验证。下一步按 [rebuild handoff](rebuild-handoff.md) 交付老师；P1 仍等待用户审核。

## 2026-11-30 后续任务边界更新

用户已确认 035 的日期下拉、单条编辑／删除及每日 Clear 语义：编辑只在保存时重算目标条目的固定回复，保留原 ID／分享日期／时间／伙伴。LLM 仍取消。上述内容可沿用已有 journal JSON document，本轮通过既有 JournalRepository／JournalProvider 和 userStorage 实现，不增加 scope／表／原生依赖；具体测试与剩余设备检查见 testing.md 和 temp-app-modifications.md 最新 035。

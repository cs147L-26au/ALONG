# ALONG Supabase 数据存储与身份方案

> 2026-11-20 从 CS 147/A8 移至仓库 `docs/`，供团队查看。此方案保留 2026-11-19 的提案快照，未实施；后续本地功能与熟悉度规则已更新，请先核对 [修改记录 016](temp-app-modifications.md#change-016)。文中旧熟悉度／Friends 数据描述不代表当前实现，实施云端方案前需要重新对齐。

创建日期：2026-11-19（America/Los_Angeles）。状态：`proposal / not implemented`。

用户本次授权新建方案文档；未授权在本次创建项目、部署数据库、安装依赖或修改 app。当前继续使用本地存储，Supabase 实际接入暂缓。下文是建议架构，不代表已实现或已获全部设计批准。

## 1. 建议：先保留现有 UI，接入匿名身份；邮箱绑定后续可选

建议当前不强制注册邮箱、不加登录门槛、不建设个人主页。未来正式接入 Supabase 时，后台为当前安装建立并持久化一个 Supabase anonymous user，用其 `user_id` 隔离收藏、历史、伙伴及偏好。它是有独立数据的真实用户身份，不是 unlock demo，也不是大家共用的测试账号。

Supabase 支持不提供邮箱/密码的匿名登录，并可在之后关联身份；匿名用户访问 Data API 时属于 `authenticated` 角色。因此不能把“没有注册界面”理解成“数据库无需认证”。[官方匿名登录说明](https://supabase.com/docs/guides/auth/auth-anonymous)

| 方案 | 对现有 UI 的影响 | 能否隔离个人数据 | 恢复/跨设备能力 | 建议 |
| --- | --- | --- | --- | --- |
| 继续纯本地 | 无 | 每个本地存储环境独立 | 没有应用内云端恢复 | 当前先保持。 |
| 匿名 Auth + 云端存储 | 不需要注册或个人主页 | 可以，用受验证的 user_id + RLS | 依赖当前登录凭据；不能仅凭新设备找回 | 第一阶段接入方案。 |
| 可选邮箱绑定/登录 | 一个简短的备份/登录流程即可 | 可以 | 可为换机、重装及多设备恢复身份 | 主要功能稳定后增加。 |
| 强制邮箱注册 | 改变首次使用流程 | 可以 | 可以建立恢复入口 | 目前不推荐。 |

匿名身份的边界：退出登录、清除凭据、浏览器清站点数据或换到没有凭据的新安装后，用户可能无法访问原匿名账户；云端有记录不等于用户能找回。不要承诺匿名阶段已经支持换机恢复。匿名身份后续可关联身份，但登录已有邮箱账户涉及数据合并，需要另做受控流程。[身份关联与匿名用户限制](https://supabase.com/docs/guides/auth/auth-anonymous)

后续如果需要恢复能力，可以加“Save your progress / Back up progress”入口，以邮箱验证码完成可选绑定；不要求昵称、头像、公开资料或新的个人主页。给当前匿名用户绑定邮箱，与登录一个已经存在的邮箱账户是两条不同流程，不能用一次普通登录假装完成所有迁移。[邮箱无密码认证](https://supabase.com/docs/guides/auth/auth-email-passwordless)

## 2. 当前代码实际已有的数据

核查仓库：`/Users/haorangao/Desktop/Stanford/CS 147L/ALONG`。本方案依据 `AlongProvider.tsx`、`profile.ts`、`session.ts` 和当前静态数据文件；实施前重新核查，因为主线程仍可能更新代码。

| 数据 | 当前存放位置 | 当前持久化情况 | 接入后的保留方式 |
| --- | --- | --- | --- |
| 当前伙伴 companion | Profile | AsyncStorage | 原字段与 ID 保留，云端记录所选伙伴。 |
| 收藏 savedIds | Profile | AsyncStorage | 保留 activity ID 与收藏顺序；映射到按用户的收藏记录。 |
| 完成历史 completed | Profile | AsyncStorage，最多 100 条可见历史 | 保留现有记录及顺序，云端可长期保存，UI 仍先显示最近 100 条。 |
| 熟悉度 familiarity | Profile | AsyncStorage | 原累计值完整迁移，不根据最近 100 条重置。 |
| 已奖励 session ID | completed + creditedSessionIds | AsyncStorage | 迁移成持久化去重凭据，防止旧记录被再次奖励。 |
| timerDisplay、promptFrequency、showCaptions、muted | SessionSettings | 单独 AsyncStorage 键 | 保留字段与默认值；015 删除 checkbox 不删除 showCaptions 字段。 |
| 当前活动、暂停、elapsed、promptIndex、continuationCount | React state / ref | 当前仅内存，不是重启后可恢复的存档 | 保留本地计时，不逐秒上传；重启恢复活动是另一个待定功能。 |
| 能量筛选、推荐结果、Undo | React state | 当前仅内存 | 保留现有临时行为，不为了云存储增加无意义同步。 |
| 18 个活动、提示原文、插画、字体 | app 包内静态文件 | 随 app 分发 | 保留本地文件和资源映射；不重建为远程必需加载。 |
| PoetryDB 响应 | 读取组件的临时状态 | 无已确认的用户诗歌收藏存档 | 保留现有 API 行为；不自动收集阅读行为。 |
| Friends 已解锁集合 | 当前尚未实现 | 暂无 | Friends 本地先新增，未来原样迁移，不依赖 Supabase 才能实现。 |
| Invite、My day、用户录音/反思 | 当前未实现 | 暂无 | 不假装已有数据，不提前建大量空表或上传素材。 |

现有持久化键为 `along-native-profile-v1`、`along-native-session-settings-v1`。目前没有 Supabase 客户端或云同步代码。更准确地说，“已经保存的数据都在本地”，并非所有运行时状态都已经保存。

浏览器、Expo Go、development build 可能使用不同存储环境；不能承诺它们自动读到彼此的 AsyncStorage。未来如需把现有 Expo Go 数据迁往 development build，应安排明确的导出/导入或先绑定同一身份；本方案不默认改应用身份或清空旧存储。

## 3. 尽量保留现有实现的接入边界

保留 `AlongProvider` 和 `useAlong()` 作为页面使用的入口，保留领域计时函数、活动 ID、Profile 的主要字段及现有页面布局。新增持久化/同步适配层，避免每个页面直接查询数据库。

```text
现有页面 → AlongProvider / 现有领域逻辑
                       ↓
           本地缓存 + 待同步操作队列
                       ↓ 网络可用时
              Supabase Auth + 数据 API / 受控写入
                       ↓
          用户数据表 + 奖励/解锁原子事务
```

本地负责即时显示、离线活动和计时；云端负责长期记录、用户隔离和最终确认的奖励/解锁。Supabase 不自动提供我们所需的完整离线同步机制，队列、重试、冲突和迁移需要明确实现。

不改成“先等网络请求成功才能 Pause、看字幕或收藏”。不把整份 Profile 的旧 JSON 无条件覆盖云端新数据；也不上传每秒倒计时、相机预览帧或每次渲染。

## 4. 建议的数据模型

以下为逻辑设计，表名可在实现时调整。所有私人行必须归属于 `auth.users.id`；数据库的 profiles 表是内部数据容器，不意味着产品需要出现“个人主页”。

| 表 | 关键字段 | 对应当前数据与写入规则 |
| --- | --- | --- |
| user_profiles | user_id PK、selected_companion_id、revision、updated_at | 对应 companion；只允许选择已拥有的伙伴。不要加入无用途的姓名/头像字段。 |
| user_settings | user_id PK、timer_display、prompt_frequency、show_captions、muted、revision | 对应现有 SessionSettings；未来最终模式为 occasional / request，旧 quiet 按 015 迁移。 |
| user_saved_activities | user_id + activity_id PK、is_saved、saved_at、revision | 对应 savedIds；取消收藏保留 tombstone/版本，避免离线旧数据把已取消项复活。 |
| activity_sessions | user_id + client_session_id PK、activity_id、energy、status、completed_at、recorded_at、可空的 duration/elapsed/companion | 对应 completed；旧记录没有的字段允许为空，不补造时长或历史伙伴。 |
| reward_receipts | user_id + client_session_id PK、points、kind、awarded_at | 对应一次性奖励凭据，支持只有 ID 的 legacy_marker。客户端不能自行改积分。 |
| user_companions | user_id + companion_id PK、source、milestone_index、unlocked_at | 初始三个伙伴、后续解锁和迁移的拥有状态；里程碑唯一，避免同一次重复解锁。 |
| user_progress | user_id PK、familiarity_total、revision | 服务器维护的总熟悉度缓存；客户端不能直接把总分写大。 |
| local_imports | user_id + source_install_id 唯一、import_id、snapshot_hash、opening_balance、imported_at | 一次性本地迁移回执，记录历史裁剪后无法逐条恢复的旧积分余额。 |

现有 session ID 是字符串（时间戳加随机串），不是 UUID。因此 `client_session_id` 保留 text 类型；不能为套新 schema 把所有旧 ID 改掉，否则会破坏去重。新的 operation/import ID 可使用 UUID。

活动与伙伴目录仍由 app 静态文件提供。服务端需要一份同版本的可信 ID / energy / reward 映射来校验请求，可以使用只读 catalog 表或版本化服务端配置；客户端不能随意改活动所属能量来多领分。不要把这些固定内容变成每个用户各存一份。

最终 schema 应有外键/检查约束：合法 activity / companion、合法枚举、非负总分、唯一奖励与里程碑，以及按 `user_id, completed_at` 等实际查询建立索引。

## 5. 奖励与 Friends 解锁必须一起原子处理

规则按用户 2026-11-19 的明确裁定：Low +5、Medium +8、High +10；不采用原型统一 +5。计时完成或无计时主动 Finish 才产生奖励；提前退出为 0；Continue a little longer 延续同一 session，不再计一次。

每次提交完成事件使用同一 `client_session_id`，在一个受控数据库事务中：

1. 从已验证 Auth 身份取得 user_id，验证 activity、结束状态与参数；不信任客户端传入的总分或奖励金额。
2. 锁定该用户 progress 行，检查/插入唯一奖励凭据；已处理的 session 直接返回原结果。
3. 由服务端映射计算 5 / 8 / 10，记录活动完成并更新总分。
4. 对比新旧总分跨越的 100 分里程碑；例如 95→103、99→109 都应解锁一次，不要求恰好等于 100。
5. 从尚未拥有的伙伴中随机选择并持久化，同一次重试不能重抽；已全部拥有则不再新增伙伴，总熟悉度仍累积。
6. 返回总分、奖励、已解锁集合及这次新伙伴；不自动替换所选伙伴。

实现可采用受控 RPC，或经身份验证的 Edge Function 调用事务入口。默认使用调用者权限与 RLS；确需受限 SECURITY DEFINER 时放在非暴露 schema，固定 search_path、验证 auth.uid()、收紧执行权限，并由窄接口调用，不能用它粗暴绕过隔离。[数据库函数安全说明](https://supabase.com/docs/guides/database/functions)

离线完成可以先显示本地 5/8/10 分及待确认进度，联网后按 session ID 核对。为避免伙伴随机结果联网后更换，建议未来云同步启用后：离线只确认累计进度，随机新伙伴由服务器确认一次，再展示揭晓；离线/待确认状态用最小行内反馈表达，具体文案在实现前确认。当前纯本地 Friends 可本地解锁；已有本地已拥有集合在首次迁移时保留，不强制重新抽。

边界：服务端映射、去重和原子事务防止直接改总分及重复计分，但不能证明用户真的做了某项线下活动；允许离线完成时尤其如此。不把本方案描述成严格防作弊系统。

## 6. 本地旧数据如何无损迁移

迁移前先保存本地原始快照和 schema/version 记录，不覆盖现有键。匿名身份准备好后才开始上传；网络失败继续使用本地，不清除数据。

1. 用现有 parseProfile / parseSessionSettings 读取并校验；015 的旧 Quiet 先转成两个独立输出关闭，保留原效果。
2. 为当前本地数据源生成稳定 `source_install_id` 和固定 import_id；重试重复使用，不每次生成新导入身份。
3. 上传已有收藏、伙伴选择、偏好、最多 100 条完成历史、creditedSessionIds、累计熟悉度，以及届时 Friends 的已拥有集合。
4. 旧 completed 每条保留 sessionId、activityId、completedAt 和真实 reward 5/8/10，不以当前规则重新奖一次。
5. 因历史最多 100 条，累计熟悉度可能大于可见历史积分和。迁移基线为 `opening_balance = max(旧累计熟悉度 − 已导入历史奖励和, 0)`；仅在导入回执创建一次。导入历史奖励与余额合起来等于旧总分，不再次把旧总分累加到新总分。
6. creditedSessionIds 中只保留 ID 的旧奖励建 legacy_marker（不展示为虚构完成历史、不额外加分）；未来任何重复 session 仍被拦截。
7. 迁移伙伴已拥有集合与初始三个伙伴；不因为导入旧总分而自动重放过去所有随机解锁，不随机换掉用户已选伙伴。
8. 在事务中记录 import 回执；完成后比对收藏、历史数量与顺序、总分、去重 ID、伙伴和设置，核对通过才标记本地 migrated。保留旧快照以便排错。

导入进行期间的新操作进入单独队列，初始快照导入后再按顺序重放，不能被旧快照覆盖。导入中途失败应能安全重试同一个事务，不出现“历史已导入、总分又加一遍”。

首次匿名云账户应为空。若目标已有数据，禁止自动把本地总分直接相加：按 session ID 合并历史/奖励，未能证明归属的旧余额交由明确的合并策略处理。这也适用于以后登录已有邮箱账户，不允许靠客户端把任意旧 user_id 的数据归到新用户。

## 7. 离线队列与冲突策略

- 本地新增版本化缓存和 outbox，操作带固定 operation_id、当前 user_id（未创建身份时为待归属本地数据源）、entity_id 和可重试参数；本地更新与队列快照应可靠保存，崩溃恢复后按版本重放。
- 网络成功后只移除已确认操作。短暂断网或 token refresh 错误不新建匿名用户、不丢弃队列；先恢复原身份再同步。
- 用户身份若真正丢失，旧缓存标注原 owner，不能静默上传到另一个新匿名账户。恢复/迁移策略须显式处理，避免重置或误合并。
- 完成记录与积分：按 session ID 幂等追加，永远不用“旧快照最后覆盖”计算总分。
- 收藏：每活动独立保存/取消操作及版本；取消也要同步，不能简单 union 所有 savedIds。
- 偏好与伙伴选择：按字段/实体 revision 做乐观并发，服务器版本冲突后重取并处理。单设备阶段队列顺序即可满足多数情况；跨设备上线前再明确冲突 UX，不声称客户端时间戳能可靠解决所有冲突。
- 单设备匿名阶段不强求 Realtime 订阅；启动、回到前台、成功写入后拉取更新即可。以后绑定账户需要多设备体验时再评估 Realtime。
- 正在进行的 timer / prompt 仍由本地逻辑控制；没有为逐秒状态建立云端写入或改变后台自动暂停行为。

## 8. 身份和访问控制设置

第一阶段云接入需开启 Anonymous Sign-Ins；应用启动先恢复已有 session，无有效既有身份且联网时才创建一次。持久化 session 并正确管理前后台 token refresh。现有 AsyncStorage 可继续用于普通缓存及队列；认证凭据存储单独封装，正式发布前评估平台安全存储适配，不将 token 混进用户 Profile，也不记录到日志。[React Native 官方接入方式](https://supabase.com/docs/guides/auth/quickstarts/react-native)

客户端仅配置项目 URL 与 publishable key；secret / service_role 不进 app、Git 或 EXPO_PUBLIC 环境变量。publishable key 是公开标识，隔离依赖用户 JWT、数据库权限及 RLS。[API keys](https://supabase.com/docs/guides/api/api-keys)

每个暴露的私人表开启 RLS，按 `(select auth.uid()) = user_id` 限制读取；允许写的行使用匹配的 USING / WITH CHECK，禁止改 owner。不能只写 TO authenticated：匿名用户也属于该角色，而它本身没有限制访问哪一行。奖励、总分和解锁禁止客户端直接改；只开放受控事务入口。测试用户 A 不能读写用户 B 的任何私有数据。[RLS 官方说明](https://supabase.com/docs/guides/database/postgres/row-level-security)

匿名身份是长期实际用户，不按“创建 30 天”一刀切清理，否则会删除真实进度。发布前核实匿名注册限流与滥用防护，按平台配置合适的验证；不为了省事关闭防护。当前不在文档任务里更改任何认证配置。

## 9. “所有数据上 Supabase”中的数据库与文件区别

建议将所有需要长期保存的个人状态放入 Supabase Database，同时保留本地缓存保证离线；不要求删除所有本地存储，也不要求把打包素材改成远程资源。

- 现有插画、字体、活动原文、语音包：先保留 app 内资源与原路径，避免联网依赖和额外迁移。未来需要远程分发时可放版本化资源 bucket，属于后续优化。
- 用户以后主动保存的照片/录音：才考虑 Supabase Storage 的私有 bucket、user_id 路径和访问策略；当前没有这些已实现数据，不提前上传本地文件。
- 相机预览、现实环境画面、计时 tick：不默认上传；打开相机权限不是同意云端存储视频。
- My day / Invite 后续若完成，再按真实字段增加表；不复制 Figma demo 数据当成用户内容。

## 10. 分阶段实施顺序与预期文件

| 阶段 | 工作 | 验收与 UI 影响 |
| --- | --- | --- |
| 当前 | 只保存本方案；Friends 本地实现与计分保留 | 不安装依赖，不碰云端，不新增账户 UI。 |
| A 项目与 schema | 实施前检查已有项目/课程配置；选择区域、环境，确认当时价格与限额；版本化 schema、RLS、catalog、事务入口 | 不默认创建付费项目或用现有生产数据试验；migration 可重复部署到测试环境。 |
| B 身份与适配层 | Supabase client、匿名 session、现有 Provider 后面的 local/remote repository | Home 无注册门槛；离线首次启动仍可使用。 |
| C 迁移与同步 | 本地快照、一次性导入、outbox、幂等奖励、Friends 同步 | 原数据逐项一致；弱网、重试、崩溃恢复不丢进度。 |
| D 生产前收尾 | 真实用户隔离、错误反馈、删除/清除数据方案、依赖/配置核查、原生与 Web 验收 | 保持主页面；必要的隐私/数据操作入口单独确认，不假装“完全零 UI 成本”。 |
| E 可选恢复能力 | 邮箱绑定与登录/恢复、已有账户合并 | 少量弹层/页面即可，不必建设完整个人主页；另审设计。 |

预计新增：`src/services/supabase.ts`、`src/storage/` 下的 repository / sync / migration 模块、数据库 migrations 和生成的 Database 类型；最小调整 `AlongProvider.tsx` 连接适配层。页面继续使用既有 useAlong()，不为切换存储重写 UI 和活动逻辑。

Supabase 包安装时核对项目当前 Expo / React Native / Node 版本，保留既有 AsyncStorage，按实际需要加客户端及 polyfill 并锁定版本；不照抄教程额外引入 UI 组件库。是否需要重建 development build 取决于最终有无新增原生依赖，不能提前保证只需 Fast Refresh。

本次未选择 Supabase 项目、未核实账户套餐、未创建表，也未执行 SQL。真正实施前先检查可用项目及已有 schema，并重新查 CLI --help/SDK 文档。2026-11-19 检查到近期 CLI v3 的目标/确认行为有变更，因此本方案不硬写一组未经环境验证的命令。[官方 changelog](https://supabase.com/changelog.md)

## 11. 必须通过的验收

| 场景 | 预期 |
| --- | --- |
| 原 app 升级，已有收藏/历史/熟悉度/设置 | 导入后逐项保留，旧历史不重复加分。 |
| 总分大于最近 100 条历史之和 | opening balance 保留差额，去重 ID 不丢。 |
| 同一完成请求重试、多次 Continue | 一次奖励、一次里程碑解锁；5/8/10 正确。 |
| 95→103、99→109、已全部拥有 | 跨过里程碑才解锁；无重复伙伴，不换掉所选伙伴。 |
| 断网收藏/取消收藏/完成，随后恢复网络 | 本地可用，队列重放无遗漏、无收藏复活、无重复分。 |
| 首次启动无网络、token refresh 暂时失败 | 不阻塞活动、不把用户静默换成新匿名身份。 |
| 导入中崩溃、服务器成功但响应丢失 | 同 import/session ID 重试，数据不重复、不半套。 |
| 两个不同匿名用户 | RLS 阻止相互读取和写入；不能伪造 owner 或直接改总分。 |
| 原生关闭重开、浏览器刷新 | 恢复各自已保存身份；不承诺自动连接不同环境。 |
| Captions/Mute/两种提示模式 | 保留 015 语义与偏好；云请求不影响实时计时与按钮。 |
| 日后邮箱绑定/登录已有账号 | 绑定不新建空进度替换旧数据；冲突需有明确合并策略。 |

## 12. 当前结论与待定事项

建议先不要求用户设置邮箱账户；需要云端身份隔离时使用匿名 Auth。以后若希望用户换机、重装后继续使用原进度，再增加可选邮箱恢复入口。是否在真实公开发布前就提供该入口，需结合产品对进度恢复的承诺决定。

本方案刻意保留现有页面、素材、活动内容、计时逻辑、计分、主要 Profile 字段和本地离线体验。改动集中在数据层；身份恢复、数据删除及同步失败反馈可能需要少量新交互，待实施时单独审阅。

待实施前明确：具体 Supabase 项目/环境及区域；是否第一版云接入即提供可选恢复；离线解锁待确认的最小文案；从 Expo Go 向 development build 迁移既有数据的实际需求；数据保留和删除入口。以上均不阻止当前继续本地功能开发。

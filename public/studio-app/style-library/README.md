# 风格库维护手册

这套库解决的是：**把“风格”从一句名字，变成可评审、可测试、可版本化、可回退的写作资产。**

- 一条风格 = 一个 JSON 文件。
- 源文件在 `entries/`，运行时产物在 `bundle/`。
- 编辑器维护 `entries/`；构建脚本生成 `bundle/styles.bundle.json` 和 `index.json`。
- 编辑器按 schema 校验字段；构建脚本执行业务规则校验与 Prompt 编译；发布前必须跑固定 benchmark。

---

## 1. 目录与职责

```text
style-library/
├── README.md                  ← 本文件：维护格式与路径
├── library.json               ← 整个库的版本号
├── schema/
│   └── style.schema.json      ← 单条风格的 JSON Schema
├── entries/
│   ├── _template.json         ← 新建时复制，不参与构建
│   ├── muzi.json
│   ├── luo-zhenyu.json
│   ├── lu-xun.json
│   ├── wang-xiaobo.json
│   └── luo-xiang.json
├── prompt/
│   └── style-block.md         ← Prompt 编译规范与示例
├── build.mjs                  ← 校验 + 构建
├── compile.mjs                ← 唯一的 Prompt 编译器
├── fixtures/                  ← 每次发布的 benchmark 记录
├── archive/                   ← 历史发布版本（按 id/version 存放）
├── index.json                 ← 生成物：全部风格摘要
└── bundle/
    └── styles.bundle.json     ← 生成物：运行时只读这一份
```

**唯一源文件是 `entries/*.json`。**
`bundle/` 和 `index.json` 都是生成物，不要手改，否则下次构建会被覆盖。

---

## 2. 一条风格卡长什么样

完整 Schema：[`schema/style.schema.json`](schema/style.schema.json)  
完整示例：[`entries/muzi.json`](entries/muzi.json)

### 2.1 字段总表

| 分组 | 字段 | 必填 | 说明 |
| --- | --- | --- | --- |
| 标识 | `id` | 是 | 稳定 slug，如 `muzi`、`luo-xiang`。发布后永不修改、永不复用。 |
| 标识 | `aliases` | 否 | 历史 id / 中文名等别名，仅用于旧项目迁移；新项目一律用 `id`。 |
| 标识 | `order` | 是 | 选择器排序，10、20、30… |
| 标识 | `version` | 是 | 语义化版本，如 `1.0.0`。发布后不可原地改。 |
| 标识 | `status` | 是 | `draft` / `review` / `published` / `deprecated` / `archived` |
| 展示 | `name` | 是 | 界面显示名，可和 id 不同 |
| 展示 | `tagline` | 是 | 一句话定位，**会进入 Prompt** |
| 展示 | `description` | 是 | 给编辑看的适用场景，**不进 Prompt** |
| 展示 | `language` | 是 | 如 `zh-CN` |
| 展示 | `tags` | 是 | 2–8 个标签，用于筛选和界面展示 |
| 语言 | `attributes` | 否 | 结构化参数：人称、句长、节奏、比喻密度、判断姿态等 |
| 语言 | `rules.do` | 是 | 至少 3 条必须执行的写作规则 |
| 语言 | `rules.dont` | 是 | 至少 2 条禁止项 |
| 语言 | `rules.signatureMoves` | 否 | 标志性动作，如“用一句短句完成转折” |
| 语言 | `samples` | 是 | 2–5 段语感样例，建议 3 段；只学节奏，不抄内容 |
| 控制 | `intensity` | 是 | 轻/中/重三档，各自有 `label`、`instruction`、`keep`、`change` |
| 控制 | `avoid` | 是 | 至少 3 个禁用词/口头禅；既进 Prompt，也用于生成后检查 |
| 控制 | `bestFor` | 否 | 适合的文体、平台、字数区间 |
| 质检 | `benchmark` | 发布必填 | 固定测试题 + 可检查的预期 + 参考输出 |
| 质检 | `reviewer` | 发布必填 | 评审人 |
| 质检 | `owners` | 是 | 维护人/团队 |
| 质检 | `createdAt` / `updatedAt` | 是 | `YYYY-MM-DD` |
| 质检 | `changelog` | 是 | 每次版本变更的记录 |
| 合规 | `provenance` | 是 | 来源类型、引用说明、权利状态、免责声明 |
| 合规 | `replacedBy` | 否 | `deprecated` 时指向替代风格 id |
| 合规 | `hideInPicker` | 否 | 不在新项目选择器展示，但旧项目仍可解析 |

### 2.2 三段最小结构

一条风格真正影响生成质量的，是这三块：

```json
"rules": {
  "do": ["用第二人称……", "先共情再判断……", "句子以 8–20 字为主……"],
  "dont": ["不要爹味说教", "不要排比堆砌"],
  "signatureMoves": ["用一句短句完成转折"]
},
"samples": [
  { "text": "第一段语感样例……", "source": "原创", "rights": "original-pastiche" },
  { "text": "第二段语感样例……", "source": "原创", "rights": "original-pastiche" }
],
"intensity": {
  "light":  { "label": "轻", "instruction": "只借语感……", "keep": ["观点"], "change": ["语序"] },
  "medium": { "label": "中", "instruction": "明显靠拢……", "keep": ["事实"], "change": ["句式", "节奏"] },
  "heavy":  { "label": "重", "instruction": "更大程度模仿……", "keep": ["事实"], "change": ["用词", "结构"] }
}
```

> 只写名字、不写规则和样例，等于没有风格库。名字只是索引，规则和样例才是资产。

---

## 3. 维护路径总览

```text
draft ──→ review ──→ published ──→ deprecated ──→ archived
  │          │           │              │
  │          │           │              └─ 旧项目仍可解析，新项目不展示
  │          │           └─ 进入 bundle，可被项目引用
  │          └─ benchmark 跑通、评审签字
  └─ 新建 / 复制模板
```

### 3.1 新增一条风格

```bash
cd style-library
cp entries/_template.json entries/my-voice.json
```

然后按顺序做：

1. **改标识**：`id` 用稳定 slug；`name` 是显示名；`order` 决定位置。
2. **写定位**：`tagline` 一句话说清“它怎么说话”，不要写“高级”“有质感”这种空词。
3. **写规则**：`rules.do` 至少 3 条，必须具体到人称、句长、段落长度、转折方式、收束方式；`rules.dont` 至少 2 条。
4. **放样例**：`samples` 至少 2 段，建议 3 段，覆盖不同场景；标明来源和权利。
5. **写强度**：轻/中/重分别保留什么、改变什么。
6. **填合规**：`provenance.type`、`reference`、`rights`、`disclaimer`。
7. **写 benchmark**：固定题目 + 至少 3 条可检查的预期 + 一段参考输出。
8. **校验**：

```bash
node style-library/build.mjs --check
```

9. **看 Prompt**：

```bash
node style-library/build.mjs --prompt my-voice --intensity medium
```

10. **跑 benchmark**：至少 2 个模型 × 3 次，把结果记录到 `fixtures/my-voice/`。
11. **评审**：填 `reviewer`，`status` 改成 `review`，评审通过后改 `published`，版本从 `1.0.0` 开始。
12. **构建**：

```bash
node style-library/build.mjs
```

### 3.2 修改一条风格

| 改动 | 版本 | 处理 |
| --- | --- | --- |
| 改错别字、标签、描述，不影响语感 | patch `1.0.1` | 直接改，跑 benchmark 抽查 |
| 增加规则/样例/禁用词，核心语感不变 | minor `1.1.0` | 重跑 benchmark，更新 changelog |
| 改核心语感、删除规则、改强度语义、改名 | major `2.0.0` | 旧版必须归档到 `archive/{id}/1.0.0.json`，旧项目继续锁定旧版 |

**published 版本不可原地改。** 任何影响 Prompt 的修改都要升版本。

修改后必须：

```bash
node style-library/build.mjs --check
node style-library/build.mjs --prompt {id} --intensity medium
node style-library/build.mjs
```

### 3.3 下线一条风格

不要直接删文件。按顺序：

1. `status` 改 `deprecated`；
2. 填 `replacedBy`；
3. 设 `hideInPicker: true`；
4. 更新 `updatedAt` 和 changelog；
5. 重新构建。

旧项目还能解析这个 id；新项目选择器不再展示。
观察 2 个版本周期后，再改 `archived`，并从运行时 bundle 移除。

### 3.4 归档

每次 major 发布，把旧版本复制到：

```text
archive/{id}/{version}.json
```

例如：

```text
archive/muzi/1.0.0.json
archive/muzi/1.1.0.json
```

项目锁定的是 `id@version`，所以旧项目永远能找回当时的风格卡。

---

## 4. 版本与项目锁定

### 4.1 两个版本号

- **libraryVersion**：整个库的版本，日期式，如 `2026.11.0`；任何发布都递增。
- **style.version**：单条风格的语义化版本；项目锁定的是这个。

### 4.2 项目里应该存什么

```json
{
  "style": {
    "id": "muzi",
    "version": "1.0.0",
    "intensity": "medium"
  }
}
```

不要只存 `"style": "muzi"`。只存 id 的话，风格一改，旧项目重新生成就会“漂移”。

### 4.3 生成版本里应该存什么

除了 `styleRef`，建议在生成版本里保存**当次编译出的风格块**，或至少保存 `styleId@version` + 强度。这样：

- 历史版本可解释；
- 旧项目可复现；
- 风格库升级不会悄悄改变旧稿的语感。

---

## 5. Prompt 怎么编译

编译器：[`compile.mjs`](compile.mjs)  
规范与示例：[`prompt/style-block.md`](prompt/style-block.md)

核心规则：

- 只编译 `name`、`tagline`、`rules`、`samples`、`avoid`、`intensity`；
- 不编译 `owners`、`reviewer`、`changelog`、`provenance`、`benchmark`；
- 样例最多 3 段；
- 总长度上限 1400 字；
- 强度只替换 `instruction`，规则和样例不变；
- 所有风格共用同一个模板，避免“每个编辑一种写法”。

---

## 6. 命令

```bash
# 只校验，不写文件
node style-library/build.mjs --check

# 校验 + 生成 bundle 和 index
node style-library/build.mjs

# 打印某条风格编译后的 Prompt
node style-library/build.mjs --prompt muzi --intensity medium

# 额外生成给当前原型用的 assets/styles.generated.js
node style-library/build.mjs --emit-app
```

产物：

```text
style-library/bundle/styles.bundle.json   # 运行时读取
style-library/index.json                  # 全部风格摘要
assets/styles.generated.js                # 可选，给原型接入
```

---

## 7. 发布前检查清单

- [ ] `node style-library/build.mjs --check` 通过
- [ ] Prompt 长度 ≤ 1400 字
- [ ] `rules.do` ≥ 3 条，且每条都能被检查
- [ ] `rules.dont` ≥ 2 条
- [ ] `samples` ≥ 2 段，来源和权利明确
- [ ] `avoid` ≥ 3 个，且确实是这个词库不想要的
- [ ] 轻/中/重三档的 `instruction` 不同
- [ ] benchmark 至少 2 个模型 × 3 次
- [ ] 输出没有照抄样例
- [ ] 输出没有出现作者本名或冒充本人
- [ ] 没有编造数据、引用、出处
- [ ] `reviewer` 已签字
- [ ] `changelog` 已更新
- [ ] major 变更已归档旧版本

---

## 8. 版权与合规

- **人名风格只做语言特征参考**，不做本人代言，不冒充本人。
- 样例优先使用团队原创、用户授权或公有领域文本；不要直接摘录受版权保护的作品。
- 每条样例必须写 `source` 和 `rights`；`provenance` 必须写清楚来源和免责声明。
- 品牌客户的声音资产，要有书面授权，标记 `rights: "user-provided"` 或 `"licensed"`。
- 版权方要求下架时，把风格改 `deprecated`，保留旧项目解析，不新发布。

---

## 9. 接入当前原型

当前原型仍然读 `assets/data.js` 里的 `WS.STYLES`，还没有接这套库。接入分四步：

1. **生成运行时文件**：

```bash
node style-library/build.mjs --emit-app
```

会生成 `assets/styles.generated.js`。

2. **在 `index.html` 里加载**（放在 `data.js` 之后、`app.js` 之前）：

```html
<script src="assets/data.js"></script>
<script src="assets/styles.generated.js"></script>
<script src="assets/mock.js"></script>
```

3. **改 Prompt 取值**：把 `assets/api.js` 里的 `styleInfo()` 改成优先使用编译好的风格块：

```js
const s = WS.STYLES.find(x => x.id === state.style.value);
const level = ['light', 'medium', 'heavy'][(state.style.intensity || 2) - 1];
return s && s.compiled ? s.compiled[level] : '未选择';
```

4. **处理 id 迁移**：原型里的示例项目用的是中文 id（`木子`），风格库用的是 slug（`muzi`）。切换前需要一次性迁移项目 JSON，或在应用层用 `aliases`（如 `木子 → muzi`）做一次解析。不要同时保留两套新 id。

接入后，项目里请把 `style` 从字符串改成：

```json
{ "id": "muzi", "version": "1.0.0", "intensity": "medium" }
```

否则无法锁定版本。

---

## 10. 最小使用建议

如果现在只有 5 条风格，先做三件事就够：

1. 把 `entries/*.json` 作为唯一源文件；
2. 每次发布跑 `build.mjs --check` 和 benchmark；
3. 项目里存 `id@version`，不要只存名字。

等风格超过 15 条，再加：

- 按 `tags` / `bestFor` 的筛选；
- 风格 A/B 对比；
- 用户“像/不像”反馈；
- 自动禁用词检查；
- 样文反推风格卡。

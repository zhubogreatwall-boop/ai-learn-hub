# Benchmark 记录

每次发布风格前，用固定题目跑 benchmark，把结果记录在这里。

命名：

```text
fixtures/{style-id}/{model}-{YYYY-MM-DD}-{run}.md
```

示例：

```text
fixtures/muzi/deepseek-chat-2026-11-09-1.md
```

每条记录包含：

```text
风格：muzi@1.0.0
强度：medium
模型：deepseek-chat
温度：0.8
Prompt：<完整编译后的风格块>
输出：<原文>
检查：
  [ ] 第二人称
  [ ] 短句
  [ ] 先共情后判断
  [ ] 无禁用词
  [ ] 未照抄样例
结论：通过 / 需调整
```

至少 2 个模型 × 3 次，再签字发布。

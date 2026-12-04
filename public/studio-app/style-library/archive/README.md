# 历史版本归档

每次 major 发布前，把旧版本复制到这里：

```text
archive/{id}/{version}.json
```

例如：

```text
archive/muzi/1.0.0.json
```

用途：

- 旧项目按 `id@version` 继续解析当时的风格卡；
- 需要对比两版语感时，有源文件可查；
- 风格库升级不会悄悄改变旧稿。

`archived` 状态的风格不进入新的运行时 bundle，但归档文件保留。

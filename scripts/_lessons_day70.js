// 教训记录：Day 70 落地踩坑复盘（供后续班次参考）
// 1) 用 write 工具生成含「全角引号』/『」+ markdown 星号的超长中文 JSON 时，偶发丢转义 → JSON.parse 报 Bad control character。
//    对策：失败时不要手改，直接把整条 block 用「单行整块替换 + JSON.stringify」重写，再解析验证。
// 2) append-diary.cjs 写文件时用 utf8，但如果命令串被壳层拧坏（见 seq81/82），写出的文件可能变成 GBK。
//    对策：落地后必须回读 diary.ts 首条确认中文正常（Get-Content -Encoding utf8），tsc 通过不代表编码对。
// 3) 壳层会拼接/剥壳命令串（seq82 报错已把 set-content + run node 拼成一条假命令行）。
//    对策：命令越短越安全；关键写操作用 node 脚本文件完成，不用 inline -e，也不要在一条命令里串联太多步骤。
// 4) PowerShell 管道会把 node stdout 的中文拧成 GBK。对策：Out-File -Encoding utf8 再 Get-Content -Encoding utf8 回读。
console.log('lessons recorded');

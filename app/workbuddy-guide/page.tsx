import { redirect } from "next/navigation";

// 静态站挂在 public/workbuddy-guide/，VitePress 的入口是 index.html。
// Next 不会自动把目录当索引页，所以这里做一次跳转，方便直接访问 /workbuddy-guide。
export default function WorkBuddyGuideEntry() {
  redirect("/workbuddy-guide/index.html");
}

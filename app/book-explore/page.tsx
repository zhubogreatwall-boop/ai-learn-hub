import { redirect } from "next/navigation";

// 静态单页《红楼梦·探读》挂在 public/book-explore/，Next 不会把目录当索引页，这里做跳转。
export default function BookExploreEntry() {
  redirect("/book-explore/index.html");
}

import { redirect } from "next/navigation";

export default function MaterialsPage() {
  // 素材库已并入「灵感库」，旧链接统一跳转
  redirect("/ideas?status=" + encodeURIComponent("素材"));
}

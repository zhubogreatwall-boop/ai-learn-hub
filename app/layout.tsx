import type { Metadata } from "next";
import ClientShell from "./ClientShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 学习站",
  description: "AI 学习导航站：AI热点、必读书籍、FDE课程、企业应用、工具推荐、龙虾日记",
};

// 首屏前就把主题定好，避免"先黑一下再变白"的闪动
const THEME_SCRIPT = `
(function(){
  try{
    var t = localStorage.getItem('aihub-theme');
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  }catch(e){
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}

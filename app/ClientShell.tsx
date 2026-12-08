"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

type Theme = "dark" | "light";
const THEME_KEY = "aihub-theme";
const themeListeners = new Set<() => void>();
const readTheme = (): Theme =>
  typeof localStorage !== "undefined" && localStorage.getItem(THEME_KEY) === "light"
    ? "light"
    : "dark";
const writeTheme = (theme: Theme) => {
  localStorage.setItem(THEME_KEY, theme);
  themeListeners.forEach((notify) => notify());
};
const subscribeTheme = (notify: () => void) => {
  themeListeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    themeListeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
};

const navItems = [
  { href: "/", label: "热点", icon: "🔥" },
  { href: "/books", label: "必读书籍", icon: "📚" },
  { href: "/course", label: "图文课程", icon: "🎓" },
  { href: "/fde", label: "FDE 课程", icon: "🧑‍💻" },
  { href: "/enterprise", label: "企业应用", icon: "🏢" },
  { href: "/tools", label: "工具推荐", icon: "🧰" },
  { href: "/daily", label: "龙虾日记", icon: "🦞" },
  { href: "/ideas", label: "灵感库", icon: "💡" },
  { href: "/insights", label: "观点", icon: "💬" },
  { href: "/board", label: "灵感看板", icon: "🗂️" },
  { href: "/sprint", label: "周看板", icon: "📋" },
  { href: "/projects", label: "项目集", icon: "🧩" },
  { href: "/products", label: "产品库", icon: "📦" },
  { href: "/accounts", label: "账号库", icon: "📣" },
  { href: "/skills", label: "能力库", icon: "🧠" },
  { href: "/shortvideo", label: "短视频制作", icon: "🎬" },
  { href: "/studio-app/index.html", label: "文案Studio", icon: "✍️" },
  { href: "/settings/model", label: "模型设置", icon: "🔧" },
  { href: "/creators", label: "自媒体学习", icon: "🎯" },
  { href: "/crossborder", label: "跨境电商学习", icon: "🛒" },
  { href: "/learn-log", label: "学习日志", icon: "📔" },
];

const mobileTabs = [
  { href: "/", label: "热点", icon: "🔥" },
  { href: "/books", label: "书籍", icon: "📚" },
  { href: "/course", label: "课程", icon: "🎓" },
  { href: "/fde", label: "FDE", icon: "🧑‍💻" },
  { href: "/daily", label: "日记", icon: "🦞" },
];

export default function ClientShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as Theme);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // 换页面时自动收抽屉
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const toggleTheme = () => writeTheme(theme === "dark" ? "light" : "dark");

  return (
    <>
      {/* 移动端顶部栏 */}
      <header className="mobile-header">
        <button
          className="theme-toggle menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="打开栏目菜单"
        >
          ☰
        </button>
        <Link href="/" className="flex items-center gap-2 font-bold text-[15px]">
          <span className="logo-badge">AI</span>
          <span>AI 学习站</span>
        </Link>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="切换主题"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </header>

      {/* 移动端栏目抽屉 */}
      {menuOpen && (
        <div className="mobile-drawer-mask" onClick={() => setMenuOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <span>全部栏目</span>
              <button
                className="theme-toggle"
                onClick={() => setMenuOpen(false)}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>
            <div className="drawer-list">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`drawer-item ${pathname === item.href ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
              <button className="drawer-item" onClick={toggleTheme}>
                <span>{theme === "dark" ? "☀️" : "🌙"}</span>
                <span>{theme === "dark" ? "切到亮色（白底）" : "切到暗色"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="app-layout">
        {/* 桌面侧边栏 */}
        <aside className="sidebar">
          <Link href="/" className="logo">
            <span className="logo-badge">AI</span>
            <span>AI 学习站</span>
          </Link>

          <div className="nav-group">栏目</div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          {/* 桌面端：主题切换 */}
          <button
            className="nav-item theme-switch"
            onClick={toggleTheme}
            aria-label="切换主题"
          >
            <span className="nav-icon">{theme === "dark" ? "☀️" : "🌙"}</span>
            {theme === "dark" ? "切到亮色（白底）" : "切到暗色"}
          </button>

          <div className="sidebar-foot">
            AI 学习站 · 记录学习 AI、RAG、Agent 开发的一路收获
            <br />
            内容来源于公开资料整理
          </div>
        </aside>

        {/* 主内容区 */}
        <main className="main">{children}</main>
      </div>

      {/* 移动端底部 Tab Bar */}
      <nav className="mobile-tabbar">
        {mobileTabs.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`mobile-tab ${pathname === item.href ? "active" : ""}`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
        <button className="mobile-tab" onClick={toggleTheme} aria-label="切换主题">
          <span>{theme === "dark" ? "☀️" : "🌙"}</span>
          <span>{theme === "dark" ? "亮色" : "暗色"}</span>
        </button>
      </nav>
    </>
  );
}

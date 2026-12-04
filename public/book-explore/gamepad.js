// Book-Explore 手柄支持（Gamepad API）v2
// 关键改进：非沉浸模式下 ↑↓ 直接滚动正文栏（main），沉浸模式下交给原应用的逐段翻
(function () {
  const NAV_ORDER = ["book", "people", "graph", "places", "treasure", "flower", "echo", "jian", "cal"];
  const DEADZONE = 0.5;
  const STEP_RATIO = 0.7; // 每次滚动 = 可视高度的 70%
  const REPEAT_FIRST = 380;
  const REPEAT_DELAY = 220;

  const state = { lastButtons: [], heldSince: {}, lastRepeat: {}, stickAcc: 0, stickXLock: false, toast: null };

  const immersiveOpen = () => {
    const el = document.getElementById("immersive");
    return !!el && el.getAttribute("aria-hidden") !== "true";
  };

  function key(type, keyName) {
    const ev = new KeyboardEvent(type, { key: keyName, code: keyName, bubbles: true, cancelable: true });
    (document.activeElement || document.body).dispatchEvent(ev);
    document.dispatchEvent(ev);
  }
  const press = (k) => {
    key("keydown", k);
    key("keyup", k);
  };

  function mainEl() {
    return document.querySelector("main");
  }

  // 非沉浸：滚动正文栏；沉浸：交给原应用逐段
  function vertical(dir) {
    if (immersiveOpen()) {
      press(dir > 0 ? "ArrowDown" : "ArrowUp");
      return;
    }
    const m = mainEl();
    if (!m) return;
    const step = Math.max(220, m.clientHeight * STEP_RATIO);
    m.scrollBy({ top: dir * step, behavior: "smooth" });
  }

  function pageJump(dir) {
    if (immersiveOpen()) {
      press(dir > 0 ? "PageDown" : "PageUp");
      return;
    }
    const m = mainEl();
    if (!m) return;
    m.scrollBy({ top: dir * (m.clientHeight * 0.95), behavior: "smooth" });
  }

  function topOrBottom(dir) {
    const m = mainEl();
    if (!m) return;
    m.scrollTo({ top: dir > 0 ? m.scrollHeight : 0, behavior: "smooth" });
  }

  function click(id) {
    const el = document.getElementById(id);
    if (el) el.click();
  }

  function cycleNav(dir) {
    const btns = Array.from(document.querySelectorAll("[data-nav]"));
    if (!btns.length) return;
    const cur = btns.findIndex((b) => b.classList.contains("active"));
    const next = ((cur + dir) % btns.length + btns.length) % btns.length;
    btns[next].click();
    toast("切换：" + (btns[next].textContent || "").trim());
  }

  function toast(msg) {
    if (!state.toast) {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:rgba(40,30,25,.88);color:#f3e9d8;" +
        "padding:8px 14px;border-radius:10px;font:13px/1.4 -apple-system,'PingFang SC',sans-serif;z-index:99999;" +
        "pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.25);opacity:0;transition:opacity .2s";
      document.body.appendChild(d);
      state.toast = d;
    }
    state.toast.textContent = msg;
    state.toast.style.opacity = "1";
    clearTimeout(state.toast._t);
    state.toast._t = setTimeout(() => (state.toast.style.opacity = "0"), 1400);
  }

  // 标准映射：0 A / 1 B / 2 X / 3 Y / 4 LB / 5 RB / 6 LT / 7 RT / 8 Back / 9 Start /
  //           10 L3 / 11 R3 / 12 ↑ / 13 ↓ / 14 ← / 15 →
  const ACTIONS = {
    0: { name: "A", run: () => (immersiveOpen() ? press("Enter") : vertical(1)), repeat: true },
    1: { name: "B", run: () => (immersiveOpen() ? press("Escape") : topOrBottom(-1)), repeat: false },
    2: { name: "X", run: () => click("themeToggle"), repeat: false },
    3: { name: "Y", run: () => click("imBtn"), repeat: false },
    4: { name: "LB", run: () => cycleNav(-1), repeat: false },
    5: { name: "RB", run: () => cycleNav(1), repeat: false },
    6: { name: "LT", run: () => pageJump(-1), repeat: true },
    7: { name: "RT", run: () => pageJump(1), repeat: true },
    8: { name: "Back", run: () => press("Escape"), repeat: false },
    9: { name: "Start", run: () => click("riteSkip"), repeat: false },
    12: { name: "↑", run: () => vertical(-1), repeat: true },
    13: { name: "↓", run: () => vertical(1), repeat: true },
    14: { name: "←", run: () => cycleNav(-1), repeat: false },
    15: { name: "→", run: () => cycleNav(1), repeat: false },
  };

  const fire = (a) => {
    try {
      a.run();
    } catch (e) {
      console.warn("[gamepad]", e);
    }
  };

  function tick(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad = null;
    for (const p of pads) if (p && p.connected) { pad = p; break; }
    if (!pad) return;

    if (!state.connectedShown) {
      state.connectedShown = true;
      toast("🎮 手柄已连接：" + (pad.id || "").slice(0, 26));
    }

    const now = performance.now();
    pad.buttons.forEach((b, i) => {
      const a = ACTIONS[i];
      if (!a) return;
      const pressed = b.pressed || b.value > 0.5;
      const was = state.lastButtons[i] || false;
      if (pressed && !was) {
        fire(a);
        state.heldSince[i] = now;
        state.lastRepeat[i] = now;
      } else if (pressed && was && a.repeat) {
        const held = now - (state.heldSince[i] || now);
        if (held > REPEAT_FIRST && now - (state.lastRepeat[i] || 0) > REPEAT_DELAY) {
          fire(a);
          state.lastRepeat[i] = now;
        }
      } else if (!pressed && was) {
        delete state.heldSince[i];
        delete state.lastRepeat[i];
      }
      state.lastButtons[i] = pressed;
    });

    // 左摇杆：上下滚动（带累计阈值，慢慢推也能滚）
    const ay = pad.axes[1] || 0;
    const ax = pad.axes[0] || 0;

    if (Math.abs(ay) > DEADZONE) {
      state.stickAcc += ay * dt * 3.2;
      if (state.stickAcc > 0.9) {
        vertical(1);
        state.stickAcc = 0;
      } else if (state.stickAcc < -0.9) {
        vertical(-1);
        state.stickAcc = 0;
      }
    } else {
      state.stickAcc = 0;
    }

    if (ax < -DEADZONE && !state.stickXLock) {
      cycleNav(-1);
      state.stickXLock = true;
    } else if (ax > DEADZONE && !state.stickXLock) {
      cycleNav(1);
      state.stickXLock = true;
    } else if (Math.abs(ax) < 0.3) {
      state.stickXLock = false;
    }
  }

  let last = performance.now();
  function loop() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    try { tick(dt); } catch (e) { /* 手柄问题不影响阅读 */ }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.addEventListener("gamepadconnected", (e) => {
    state.connectedShown = true;
    toast("🎮 手柄已连接：" + (e.gamepad.id || "").slice(0, 26));
  });
  window.addEventListener("gamepaddisconnected", () => {
    state.connectedShown = false;
    toast("🎮 手柄已断开");
  });

  // 自检钩子（调试用）
  window.__padTest = (action) => {
    if (action === "down") vertical(1);
    else if (action === "up") vertical(-1);
    else if (action === "pageDown") pageJump(1);
    else if (action === "pageUp") pageJump(-1);
    else if (action === "top") topOrBottom(-1);
    else if (action === "nextTab") cycleNav(1);
    else if (action === "prevTab") cycleNav(-1);
    else if (action === "theme") click("themeToggle");
    else if (action === "immersive") click("imBtn");
    else toast("未知动作: " + action);
  };

  console.info(
    "[gamepad v2] 已加载 · 非沉浸：↑↓/A=滚正文，LT/RT=翻页，B=回顶部；沉浸：↑↓=逐段，Esc=B"
  );
})();

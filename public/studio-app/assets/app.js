/* 文案 Studio — application */
(function () {
  'use strict';

  const LS_PROJECT = 'wenan-studio.project.v2';
  const LS_SETTINGS = 'wenan-studio.settings.v2';
  const STAGE_KEY = { 2: 'thesis', 3: 'quotes', 6: 'outline', 7: 'examples', 8: 'draft' };
  const GEN_STAGES = ['thesis', 'quotes', 'outline', 'examples', 'draft'];
  const MOD = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const main = $('#main');
  const rail = $('#rail');
  const assembly = $('#assembly');
  const modalRoot = $('#modalRoot');
  const drawerRoot = $('#drawerRoot');
  const toastRoot = $('#toastRoot');

  let state;
  let settings;
  let ui = {
    step: 1,
    renderedStep: null,
    busy: null,
    busySince: 0,
    busyTimer: null,
    draftMode: 'preview',
    confirmCb: null,
    promptText: ''
  };
  let saveTimer = null;
  let chromeTimer = null;

  /* ------------------------------------------------------------------ */
  /* utils                                                               */
  /* ------------------------------------------------------------------ */
  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function formatTime(ts) { return WS.text.stamp ? WS.text.stamp(ts) : WS.text.time(ts); }
  function pct(n) { return Math.round(n * 100) + '%'; }

  function blankProject() {
    return {
      v: 1,
      id: uid('p'),
      name: '未命名文案',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      brief: Object.assign({}, WS.DEFAULT_BRIEF),
      idea: { text: '', type: '反常识' },
      thesis: { versions: [], currentId: null, hint: '', selection: null },
      quotes: { versions: [], currentId: null, hint: '', selection: [] },
      genre: { value: null },
      style: { value: null, intensity: 2 },
      outline: { versions: [], currentId: null, hint: '', selection: null },
      examples: { versions: [], currentId: null, hint: '', selection: [] },
      draft: { versions: [], currentId: null, hint: '', selection: null },
      stars: { thesis: [], quotes: [], outline: [], examples: [], draft: [] },
      snapshots: [],
      ui: { step: 1 }
    };
  }

  function normalizeStars(raw) {
    const out = { thesis: [], quotes: [], outline: [], examples: [], draft: [] };
    if (!raw || typeof raw !== 'object') return out;
    GEN_STAGES.forEach(k => {
      if (Array.isArray(raw[k])) out[k] = raw[k].filter(x => x && x.id && x.item);
    });
    return out;
  }

  function deriveSelections(p) {
    const cur = k => {
      const s = p[k];
      return (s.versions || []).find(v => v.id === s.currentId) || null;
    };
    const ref = (v, item, itemId) => ({
      versionId: v.id, itemId: itemId || null, hint: v.hint || '', at: v.at || Date.now(), item: clone(item)
    });

    if (p.thesis.selection === undefined) {
      const v = cur('thesis');
      const c = v && v.candidates ? v.candidates.find(x => x.id === v.selectedId) : null;
      p.thesis.selection = c ? ref(v, c, c.id) : null;
    }
    if (p.quotes.selection === undefined) {
      const v = cur('quotes');
      const ids = (v && v.selectedIds) || [];
      p.quotes.selection = v && v.quotes
        ? v.quotes.filter(q => ids.includes(q.id)).map(q => ref(v, q, q.id))
        : [];
    }
    if (p.examples.selection === undefined) {
      const v = cur('examples');
      const ids = (v && v.selectedIds) || [];
      p.examples.selection = v && v.items
        ? v.items.filter(x => ids.includes(x.id)).map(x => ref(v, x, x.id))
        : [];
    }
    if (p.outline.selection === undefined) {
      const v = cur('outline');
      p.outline.selection = v ? ref(v, { sections: clone(v.sections) }, null) : null;
    }
    if (p.draft.selection === undefined) {
      const v = cur('draft');
      p.draft.selection = v ? ref(v, { title: v.title, body: v.body }, null) : null;
    }

    p.thesis.selection = (p.thesis.selection && p.thesis.selection.item) ? p.thesis.selection : null;
    if (!Array.isArray(p.quotes.selection)) p.quotes.selection = [];
    if (!Array.isArray(p.examples.selection)) p.examples.selection = [];
    p.outline.selection = (p.outline.selection && p.outline.selection.item) ? p.outline.selection : null;
    p.draft.selection = (p.draft.selection && p.draft.selection.item) ? p.draft.selection : null;
  }

  function normalizeProject(p) {
    if (!p || typeof p !== 'object') return blankProject();
    const out = Object.assign(blankProject(), p);
    out.brief = Object.assign({}, WS.DEFAULT_BRIEF, p.brief || {});
    out.idea = Object.assign({ text: '', type: '反常识' }, p.idea || {});
    GEN_STAGES.forEach(k => {
      const s = p[k] || {};
      const stage = {
        versions: Array.isArray(s.versions) ? s.versions : [],
        currentId: s.currentId || null,
        hint: typeof s.hint === 'string' ? s.hint : ''
      };
      const hasSelection = Object.prototype.hasOwnProperty.call(s, 'selection');
      if (k === 'quotes' || k === 'examples') {
        stage.selection = hasSelection ? (Array.isArray(s.selection) ? s.selection : []) : undefined;
      } else {
        stage.selection = hasSelection ? (s.selection && typeof s.selection === 'object' ? s.selection : null) : undefined;
      }
      out[k] = stage;
    });
    out.stars = normalizeStars(p.stars);
    out.genre = Object.assign({ value: null }, p.genre || {});
    out.style = Object.assign({ value: null, intensity: 2 }, p.style || {});
    out.snapshots = Array.isArray(p.snapshots) ? p.snapshots : [];
    out.ui = Object.assign({ step: 1 }, p.ui || {});
    out.name = out.name || '未命名文案';
    deriveSelections(out);
    return out;
  }

  function hasContent() {
    return !!(state.idea.text.trim() || state.thesis.versions.length || state.draft.versions.length || state.snapshots.length);
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(LS_SETTINGS);
      if (raw) return Object.assign({ mode: 'demo', baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat', temperature: 0.8 }, JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return { mode: 'demo', baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat', temperature: 0.8 };
  }

  function saveSettings() {
    try { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  function save(immediate) {
    clearTimeout(saveTimer);
    const run = () => {
      state.updatedAt = Date.now();
      try {
        localStorage.setItem(LS_PROJECT, JSON.stringify(state));
        const el = $('#saveState');
        if (el) { el.textContent = '已保存 · ' + formatTime(state.updatedAt); el.classList.remove('dirty'); }
      } catch (e) {
        toast('本地保存失败：存储空间可能已满', 'error');
      }
      // 同步到服务器（按灵感隔离：/api/studio-project/{idea_id}）
      try {
        const apiUrl = window.__IDEA_ID ? ('/api/studio-project/' + window.__IDEA_ID) : '/api/studio-project';
        fetch(apiUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        }).then(r => r.json()).then(res => {
          if (res && res.ok) {
            const el = $('#saveState');
            if (el && (!el.textContent || el.textContent.indexOf('已保存') === 0)) {
              el.textContent = '已保存 · ' + formatTime(state.updatedAt);
            }
          }
        }).catch(() => {});
      } catch (e) { /* ignore */ }
    };
    if (immediate) run();
    else saveTimer = setTimeout(run, 380);
  }

  function saveSoon() {
    const el = $('#saveState');
    if (el) { el.textContent = '编辑中…'; el.classList.add('dirty'); }
    save(false);
  }

  /* ------------------------------------------------------------------ */
  /* model: deps, readiness, summaries                                    */
  /* ------------------------------------------------------------------ */
  function depsFor(stage) {
    const b = state.brief;
    const th = WS.get.thesis(state);
    const qs = WS.get.quotes(state);
    const ex = WS.get.examples(state);
    const ol = WS.get.outline(state);
    /* every prompt carries the author, the reader and the raw idea —
       so all of them belong to every downstream fingerprint */
    const base = [
      state.idea.text.trim(),
      state.idea.type,
      b.role,
      b.audience,
      b.platform,
      b.goal,
      b.taboo
    ];
    switch (stage) {
      case 'thesis':
        return JSON.stringify([base]);
      case 'quotes':
        return JSON.stringify([base, th ? th.text : '']);
      case 'outline':
        return JSON.stringify([
          base,
          th ? th.text : '',
          qs.map(q => q.text),
          state.genre.value,
          state.style.value,
          state.style.intensity
        ]);
      case 'examples':
        return JSON.stringify([
          base,
          th ? th.text : '',
          ol ? ol.sections.map(s => s.title) : []
        ]);
      case 'draft':
        return JSON.stringify([
          base,
          ol ? ol.sections.map(s => [s.title, s.task, s.key]) : [],
          ex.map(e => e.text),
          qs.map(q => q.text),
          state.genre.value,
          state.style.value,
          state.style.intensity
        ]);
      default:
        return '';
    }
  }

  function isStale(stage) {
    const v = WS.get.version(state, stage);
    if (!v) return false;
    if (!v.deps) return false;
    return v.deps !== depsFor(stage);
  }

  /* ------------------------------------------------------------------ */
  /* selection / stars / per-step hint                                    */
  /* ------------------------------------------------------------------ */
  function mkRef(version, item, itemId) {
    return {
      versionId: version.id,
      itemId: itemId || null,
      hint: version.hint || '',
      at: version.at || Date.now(),
      item: clone(item)
    };
  }

  function batchLabel(stage, versionId) {
    const idx = (state[stage].versions || []).findIndex(v => v.id === versionId);
    return idx >= 0 ? 'v' + (idx + 1) : '归档批';
  }

  function isSelected(stage, versionId, itemId) {
    const sel = state[stage] && state[stage].selection;
    if (Array.isArray(sel)) {
      return sel.some(x => x.versionId === versionId && (x.itemId || null) === (itemId || null));
    }
    return !!(sel && sel.versionId === versionId && (sel.itemId || null) === (itemId || null));
  }

  function starsOf(stage) {
    return (state.stars && state.stars[stage]) || [];
  }

  function hasStar(stage, versionId, itemId) {
    return starsOf(stage).some(x => x.versionId === versionId && (x.itemId || null) === (itemId || null));
  }

  function sourceChip(stage, ref) {
    if (!ref || !ref.versionId) return '';
    if (ref.versionId === state[stage].currentId) return '';
    return `<span class="source-chip">来自 ${esc(ref.versionLabel || batchLabel(stage, ref.versionId))}</span>`;
  }

  function hintBox(stage, placeholder, label, sub) {
    const val = (state[stage] && state[stage].hint) || '';
    return `<div class="hint-box">
      <div class="hint-head">
        <span class="hint-label">${esc(label || '本次临时要求')}</span>
        <span class="hint-sub">${esc(sub || '只影响这一步的生成 · 可留空')}</span>
      </div>
      <textarea class="hint-input" rows="2" maxlength="500" data-hint="${stage}" placeholder="${esc(placeholder)}">${esc(val)}</textarea>
      ${settings.mode === 'demo' && val.trim() ? '<p class="hint-demo">演示模式只记录要求；接入模型后才会真正执行。</p>' : ''}
    </div>`;
  }

  function starPoolButton(stage) {
    const n = starsOf(stage).length;
    if (!n) return '';
    return `<button class="star-pool-btn" data-action="open-star-pool" data-stage="${stage}" title="查看跨批次标星">★ ${n}</button>`;
  }

  function selectedStrip(stage) {
    const sel = state[stage] && state[stage].selection;
    if (!Array.isArray(sel) || !sel.length) return '';
    const noun = stage === 'quotes' ? '句' : '个例子';
    const chips = sel.map((ref, i) => {
      const text = stage === 'quotes' ? ref.item.text : ref.item.text;
      const cross = ref.versionId !== state[stage].currentId;
      return `<span class="sel-chip" title="${esc(text)}">
        <span class="sel-text">${esc(WS.text.short(text, 26))}</span>
        ${cross ? `<span class="sel-src">${esc(batchLabel(stage, ref.versionId))}</span>` : ''}
        <button class="sel-x" data-action="remove-selection" data-stage="${stage}" data-index="${i}" aria-label="取消选用">×</button>
      </span>`;
    }).join('');
    return `<div class="selection-strip"><span class="strip-label">当前选用 ${sel.length} ${noun}</span>${chips}</div>`;
  }

  function pinnedThesisNote() {
    const sel = state.thesis.selection;
    const cur = state.thesis.currentId;
    if (!sel || !sel.item || sel.versionId === cur) return '';
    return `<div class="pinned-note">
      <span class="pinned-label">当前选用 · 来自 ${esc(batchLabel('thesis', sel.versionId))}</span>
      <p>${esc(sel.item.text)}</p>
      <button data-action="remove-selection" data-stage="thesis" data-index="0">取消选用</button>
    </div>`;
  }

  function hasIdea() { return state.idea.text.trim().length >= 4; }
  function needsFor(step) {
    switch (step) {
      case 2: return hasIdea() ? [] : [{ label: '第 1 步：写下立意', step: 1 }];
      case 3: return WS.get.thesis(state) ? [] : [{ label: '第 2 步：选定中心思想', step: 2 }];
      case 4: return WS.get.thesis(state) ? [] : [{ label: '第 2 步：选定中心思想', step: 2 }];
      case 5: return state.genre.value ? [] : [{ label: '第 4 步：选择文体', step: 4 }];
      case 6: {
        const miss = [];
        if (!WS.get.thesis(state)) miss.push({ label: '第 2 步：选定中心思想', step: 2 });
        if (!state.genre.value) miss.push({ label: '第 4 步：选择文体', step: 4 });
        if (!state.style.value) miss.push({ label: '第 5 步：选择风格', step: 5 });
        return miss;
      }
      case 7: return WS.get.outline(state) ? [] : [{ label: '第 6 步：生成结构', step: 6 }];
      case 8: {
        const miss = [];
        if (!WS.get.outline(state)) miss.push({ label: '第 6 步：生成结构', step: 6 });
        if (!WS.get.quotes(state).length) miss.push({ label: '第 3 步：勾选金句', step: 3 });
        if (!WS.get.examples(state).length) miss.push({ label: '第 7 步：勾选例子', step: 7 });
        return miss;
      }
      default: return [];
    }
  }
  function canEnter(step) { return needsFor(step).length === 0; }

  function completedCount() {
    let n = 0;
    if (hasIdea()) n++;
    if (WS.get.thesis(state)) n++;
    if (WS.get.quotes(state).length) n++;
    if (state.genre.value) n++;
    if (state.style.value) n++;
    if (WS.get.outline(state)) n++;
    if (WS.get.examples(state).length) n++;
    if (WS.get.draft(state)) n++;
    return n;
  }

  function stepDone(n) {
    switch (n) {
      case 1: return hasIdea();
      case 2: return !!WS.get.thesis(state);
      case 3: return WS.get.quotes(state).length > 0;
      case 4: return !!state.genre.value;
      case 5: return !!state.style.value;
      case 6: return !!WS.get.outline(state);
      case 7: return WS.get.examples(state).length > 0;
      case 8: return !!WS.get.draft(state);
      default: return false;
    }
  }

  function summaryFor(n) {
    switch (n) {
      case 1: return state.idea.text ? state.idea.type + ' · ' + WS.text.short(state.idea.text, 10) : '待输入';
      case 2: {
        const t = WS.get.thesis(state);
        if (t) return WS.text.short(t.text, 12);
        return WS.get.version(state, 'thesis') ? '3 个候选待选' : '待生成';
      }
      case 3: {
        const q = WS.get.quotes(state);
        if (q.length) return '已选 ' + q.length + ' 句';
        return WS.get.version(state, 'quotes') ? '5 句待勾选' : '待生成';
      }
      case 4: return state.genre.value || '待选择';
      case 5: {
        if (!state.style.value) return '待选择';
        const i = WS.INTENSITY[state.style.intensity || 2];
        return state.style.value + ' · ' + i.label;
      }
      case 6: {
        const v = WS.get.outline(state);
        return v ? v.sections.length + ' 段 · ' + v.sections.reduce((s, x) => s + (+x.words || 0), 0) + ' 字' : '待生成';
      }
      case 7: {
        const e = WS.get.examples(state);
        if (e.length) return '已选 ' + e.length + ' 个';
        return WS.get.version(state, 'examples') ? '待勾选' : '待生成';
      }
      case 8: {
        const d = WS.get.draft(state);
        return d ? WS.text.words(d.body) + ' 字' : '待生成';
      }
      default: return '';
    }
  }

  /* ------------------------------------------------------------------ */
  /* render: shell                                                       */
  /* ------------------------------------------------------------------ */
  function render() {
    renderTopbar();
    renderRail();
    renderMain();
    renderAssembly();
    document.title = (state.name || '未命名文案') + ' · 文案 Studio';
  }

  function renderTopbar() {
    const nameInput = $('#projectName');
    if (nameInput && document.activeElement !== nameInput) nameInput.value = state.name;
    const done = completedCount();
    const chip = $('#progressChip');
    if (chip) {
      chip.innerHTML = `<b>${done}</b><span>/8</span>`;
      chip.classList.toggle('ready', done === 8);
    }
    const modeChip = $('#modeChip');
    if (modeChip) {
      modeChip.classList.toggle('api', settings.mode === 'api');
      const label = $('#modeChipText');
      if (label) label.textContent = settings.mode === 'api' ? '已接入 API' : '演示模式';
      modeChip.title = settings.mode === 'api' ? `使用 ${settings.model} 生成` : '本地模板生成，不联网。点击设置';
    }
  }

  function renderRail() {
    const b = state.brief;
    const done = completedCount();
    const items = WS.STEPS.map(s => {
      const stale = STAGE_KEY[s.num] && isStale(STAGE_KEY[s.num]);
      const complete = stepDone(s.num);
      const active = ui.step === s.num;
      const locked = s.num > 1 && !canEnter(s.num);
      const stateIcon = stale ? '<span class="stale-dot"></span>' : (complete ? '✓' : '');
      return `<button class="step-item ${active ? 'is-active' : ''} ${complete ? 'is-done' : ''} ${locked ? 'is-locked' : ''}"
        data-action="goto" data-step="${s.num}" aria-current="${active ? 'step' : 'false'}">
        <span class="step-num">${pad(s.num)}</span>
        <span class="step-copy"><span class="step-title">${s.title}</span><span class="step-value">${esc(summaryFor(s.num))}</span></span>
        <span class="step-state">${stateIcon}</span>
      </button>`;
    }).join('');

    rail.innerHTML = `
      <div class="brief-card" role="button" tabindex="0" data-action="open-brief">
        <span class="brief-head"><span class="label">人设卡 / BRIEF</span><span class="brief-edit">编辑</span></span>
        <p class="brief-role ${b.role ? '' : 'empty'}">${b.role ? esc(b.role) : '你是谁？先写一句'}</p>
        <p class="brief-audience ${b.audience ? '' : 'empty'}">${b.audience ? esc(b.audience) : '写给谁？他们的处境是什么'}</p>
        <span class="brief-foot"><span>全程注入 ${state.idea.text ? '已生效' : '待填写'}</span><span>→</span></span>
      </div>
      <nav class="steps" aria-label="流程步骤">${items}</nav>
      <div class="rail-progress">
        <div class="rail-progress-head"><span>装配进度</span><span><b>${done}</b> / 8</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct(done / 8)}"></div></div>
        <button class="btn btn-ghost rail-snap" data-action="open-snapshots"><span>定稿快照</span><span>${state.snapshots.length} 版 →</span></button>
      </div>`;

    if (window.innerWidth <= 900) {
      requestAnimationFrame(() => {
        const active = rail.querySelector('.step-item.is-active');
        if (!active) return;
        const left = active.offsetLeft - rail.clientWidth / 2 + active.offsetWidth / 2;
        rail.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      });
    }
  }

  function staleBanner(stage, label) {
    if (!isStale(stage)) return '';
    return `<div class="stale-banner">
      <span class="stale-icon">◐</span>
      <span class="stale-text">上游有改动，这版结果基于旧输入。</span>
      <button data-action="regen" data-stage="${stage}">按新输入重跑</button>
    </div>`;
  }

  function versionPill(stage) {
    const s = state[stage];
    if (!s || !s.versions.length) return '';
    const idx = s.versions.findIndex(v => v.id === s.currentId);
    const stale = isStale(stage);
    return `<button class="version-pill ${stale ? 'stale' : ''}" data-action="open-history" data-stage="${stage}" title="查看历史版本">
      <span>v${idx + 1}</span>${stale ? '<span class="dot"></span>' : ''}<span class="caret">▾</span>
    </button>`;
  }

  function head(step, title, desc, stage) {
    const s = WS.STEPS[step - 1];
    return `<header class="step-head" data-num="${pad(step)}">
      <div class="step-eyebrow">STEP ${pad(step)} <span>/ 08</span> · ${s.title}</div>
      <h1 class="step-title-h1">${title}</h1>
      <p class="step-desc">${desc}</p>
      ${stage ? `<div class="step-tools">${starPoolButton(stage)}${versionPill(stage)}</div>` : ''}
    </header>`;
  }

  function footHint() {
    if (settings.mode === 'api') return `<b>API</b> · ${esc(settings.model)} · ${MOD}↵ 执行`;
    return `演示模式 · 本地生成 · ${MOD}↵ 执行`;
  }

  function secondaryFor(step) {
    if (ui.busy) return null;
    switch (step) {
      case 2: return WS.get.version(state, 'thesis') ? { label: '换一批', action: 'gen-thesis' } : null;
      case 3: return WS.get.version(state, 'quotes') ? { label: '换一批', action: 'gen-quotes' } : null;
      case 6: return WS.get.outline(state) ? { label: '换一版', action: 'gen-outline' } : null;
      case 7: return WS.get.version(state, 'examples') ? { label: '换一批', action: 'gen-examples' } : null;
      case 8: return WS.get.draft(state) ? { label: '重新生成', action: 'gen-draft' } : null;
      default: return null;
    }
  }

  function primaryFor(step) {
    const th = WS.get.thesis(state);
    const qs = WS.get.quotes(state);
    const ex = WS.get.examples(state);
    const dr = WS.get.draft(state);
    if (ui.busy) {
      return { label: '生成中…', action: 'noop', disabled: true };
    }
    switch (step) {
      case 1:
        return hasIdea()
          ? { label: '生成 3 个中心思想 →', action: 'start-thesis' }
          : { label: '先写下一句话', action: 'noop', disabled: true };
      case 2:
        if (!WS.get.version(state, 'thesis')) return { label: '生成 3 个候选', action: 'gen-thesis', disabled: !hasIdea() };
        if (!th) return { label: '先选 1 个', action: 'noop', disabled: true };
        return { label: '下一步：金句 →', action: 'next' };
      case 3:
        if (!WS.get.version(state, 'quotes')) return { label: '生成 5 句金句', action: 'gen-quotes', disabled: !th };
        if (!qs.length) return { label: '先勾选 1–2 句', action: 'noop', disabled: true };
        return { label: '下一步：选文体 →', action: 'next' };
      case 4:
        return { label: '下一步：选风格 →', action: 'next', disabled: !state.genre.value };
      case 5:
        return { label: '生成结构 →', action: 'start-outline', disabled: !state.style.value };
      case 6:
        if (!WS.get.outline(state)) return { label: '生成结构', action: 'gen-outline', disabled: !canEnter(6) };
        return { label: '下一步：找例子 →', action: 'next' };
      case 7:
        if (!WS.get.version(state, 'examples')) return { label: '生成例子方向', action: 'gen-examples', disabled: !WS.get.outline(state) };
        if (!ex.length) return { label: '至少选 1 个', action: 'noop', disabled: true };
        return { label: '生成成稿 →', action: 'start-draft' };
      case 8:
        if (!dr) return { label: '生成全文', action: 'gen-draft', disabled: !canEnter(8) };
        return { label: '复制全文', action: 'copy-draft' };
      default:
        return { label: '', action: 'noop', disabled: true };
    }
  }

  function stepFoot(step) {
    const p = primaryFor(step);
    const sec = secondaryFor(step);
    const prev = step > 1
      ? `<button class="btn btn-ghost btn-lg" data-action="prev">← 上一步</button>`
      : `<button class="btn btn-ghost btn-lg" data-action="load-sample">看看示例</button>`;
    return `<footer class="step-foot">
      ${prev}
      <div class="foot-hint">${footHint()}</div>
      <div class="foot-actions">
        ${sec ? `<button class="btn btn-outline btn-lg" data-action="${sec.action}">${sec.label}</button>` : ''}
        <button class="btn btn-primary btn-lg" data-action="${p.action}" ${p.disabled ? 'disabled' : ''}>${p.label}</button>
      </div>
    </footer>`;
  }

  function needState(title, desc, list) {
    return `<div class="empty-state">
      <div class="empty-glyph">未</div>
      <h3>${title}</h3>
      <p>${desc}</p>
      <div class="missing-list">
        ${list.map(x => `<div class="missing-item"><span class="m-dot"></span><b>${x.label}</b><button class="go" data-action="goto" data-step="${x.step}">去完成 →</button></div>`).join('')}
      </div>
    </div>`;
  }

  function genState(stage) {
    const labels = {
      thesis: '正在给这句话找 3 个不同的重心',
      quotes: '正在写 5 种句式的金句',
      outline: '正在按文体和风格排结构',
      examples: '正在找能落地的例子方向',
      draft: '正在把结构、金句和例子装配成稿'
    };
    return `<div class="gen-state">
      <div class="gen-status"><span class="spinner"></span><b>${labels[stage] || '正在生成'}</b><span class="gen-timer" id="genTimer">0.0s</span></div>
      ${stage === 'outline' ? '<div class="skeleton sk-wide"></div><div class="skeleton sk-wide"></div><div class="skeleton sk-wide"></div>'
        : stage === 'draft' ? '<div class="skeleton sk-wide" style="height:300px"></div>'
        : stage === 'examples' ? '<div class="sk-grid"><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div></div>'
        : '<div class="skeleton sk-card"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div>'}
      <p class="gen-status" style="margin-top:14px">这一步的产出会自动进入右侧装配清单。</p>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* render: steps                                                       */
  /* ------------------------------------------------------------------ */
  function renderMain() {
    const top = main.scrollTop;
    let html = '';
    switch (ui.step) {
      case 1: html = renderStep1(); break;
      case 2: html = renderStep2(); break;
      case 3: html = renderStep3(); break;
      case 4: html = renderStep4(); break;
      case 5: html = renderStep5(); break;
      case 6: html = renderStep6(); break;
      case 7: html = renderStep7(); break;
      case 8: html = renderStep8(); break;
      default: html = renderStep1();
    }
    const changed = ui.renderedStep !== ui.step;
    main.innerHTML = html;
    main.scrollTop = top;
    if (changed) {
      const stage = main.firstElementChild;
      if (stage) stage.classList.add('enter');
      ui.renderedStep = ui.step;
    }
    $$('textarea[data-autogrow]', main).forEach(autoGrow);
  }

  function renderStep1() {
    const chars = state.idea.text.length;
    return `<section class="stage" data-step="1">
      ${head(1, '先把那句话，说清楚', '不用完整。一句你真正相信的话，比一段漂亮的废话更有用。')}
      <div class="step-body">
        ${(!state.brief.role || !state.brief.audience) ? `<div class="brief-hint">
          <span class="bh-dot"></span>
          <span>先花 30 秒填好「我是谁、写给谁」，后面 7 步就不用再重复解释。</span>
          <button data-action="open-brief">填写人设卡 →</button>
        </div>` : ''}
        <div class="field">
          <div class="field-label"><span>你真正想说的那句话</span><span class="label-right">01 / INPUT</span></div>
          <textarea class="textarea idea" id="ideaText" maxlength="240"
            placeholder="例：我们不是不够努力，是不敢承认自己已经累了。">${esc(state.idea.text)}</textarea>
          <div class="field-foot"><span>一句人话就行，不用完整</span><span class="counter ${chars > 220 ? 'warn' : ''}" id="ideaCount">${chars} / 240</span></div>
        </div>
        <div class="field">
          <div class="field-label"><span>它属于哪种表达</span><span class="label-right">02 / TONE</span></div>
          <div class="type-grid">
            ${WS.TYPES.map(t => `<div class="type-card ${state.idea.type === t.id ? 'is-selected' : ''}" role="button" tabindex="0"
              data-action="set-type" data-type="${t.id}">
              <span class="type-glyph">${t.glyph}</span>
              <span class="type-name">${t.id}</span>
              <span class="type-desc">${t.desc}</span>
              <span class="type-example">${t.example}</span>
              <span class="type-tick">✓</span>
            </div>`).join('')}
          </div>
        </div>
        ${hintBox('thesis', '例：更犀利一点，面向 30 岁男性；不要用“我们”', '给第一次生成的要求', '只影响中心思想 · 可留空')}
        <div class="note-card"><b>这句立意的生命周期很长。</b> 后面 7 步都会带着它，还有左侧人设卡里的「你是谁、写给谁」。你不用再重复解释。</div>
      </div>
      ${stepFoot(1)}
    </section>`;
  }

  function renderStep2() {
    const miss = needsFor(2);
    if (miss.length) {
      return `<section class="stage" data-step="2">
        ${head(2, '给这句话，找三个说法', '同一个观点，可以有完全不同的重心。选一个最像你想说的。', 'thesis')}
        ${needState('还没有立意', '先回到第 1 步，写下一句你真正想说的话。中心思想是它的第一次推进。', miss)}
        ${stepFoot(2)}
      </section>`;
    }
    const v = WS.get.version(state, 'thesis');
    const sel = state.thesis.selection;
    const hint = hintBox('thesis', '例：更犀利一点，面向 30 岁男性；不要用“我们”');
    let body = hint;
    if (ui.busy === 'thesis') {
      body += genState('thesis');
    } else if (!v) {
      body += `<div class="empty-state">
        <div class="empty-glyph">三</div>
        <h3>同一个观点，三种重心</h3>
        <p>AI 会从不同角度给出 3 个中心思想。选中一个，后面的金句、结构和成稿都会围着它展开。</p>
        <button class="btn btn-primary btn-lg" data-action="gen-thesis">生成 3 个候选</button>
      </div>`;
    } else {
      body += `${staleBanner('thesis')}
        ${pinnedThesisNote()}
        <div class="candidate-list">
          ${v.candidates.map(c => `<div class="candidate ${isSelected('thesis', v.id, c.id) ? 'is-selected' : ''}" role="button" tabindex="0" data-action="select-thesis" data-id="${c.id}">
            <div class="candidate-top"><span class="tag">${esc(c.tag)}</span></div>
            <p class="candidate-text">${esc(c.text)}</p>
            ${c.note ? `<p class="candidate-note"><b>为什么成立</b> ${esc(c.note)}</p>` : ''}
            <button class="star-btn ${hasStar('thesis', v.id, c.id) ? 'is-on' : ''}" data-action="toggle-star" data-stage="thesis" data-version="${v.id}" data-item="${c.id}" aria-label="标星">${hasStar('thesis', v.id, c.id) ? '★' : '☆'}</button>
            <button class="candidate-edit" data-action="edit-thesis" data-id="${c.id}">修改</button>
            <span class="card-tick">✓</span>
          </div>`).join('')}
        </div>
        <p class="selection-note">${sel ? `<b>已选定 1 个</b> · 它就是这篇文章的主张 <button class="link-inline" data-action="remove-selection" data-stage="thesis" data-index="0">取消选用</button>` : '选一个最像你想说的，再往下走；也可以先标星，多抽几批再回来选'}</p>`;
    }
    return `<section class="stage" data-step="2">
      ${head(2, '给这句话，找三个说法', '同一个观点，可以有完全不同的重心。选一个最像你想说的。', 'thesis')}
      <div class="step-body">${body}</div>
      ${stepFoot(2)}
    </section>`;
  }

  function renderStep3() {
    const miss = needsFor(3);
    if (miss.length) {
      return `<section class="stage" data-step="3">
        ${head(3, '留几句能被记住的话', '五种句式，各写一句。挑 1–2 句，它们会成为全文的钉子。', 'quotes')}
        ${needState('还没有中心思想', '金句不是凭空想的，它要长在中心思想上。先回去选定一个说法。', miss)}
        ${stepFoot(3)}
      </section>`;
    }
    const v = WS.get.version(state, 'quotes');
    const sel = state.quotes.selection || [];
    const hint = hintBox('quotes', '例：不要太文艺；要能当标题；避开“余生”“请相信”');
    let body = hint;
    if (ui.busy === 'quotes') {
      body += genState('quotes');
    } else if (!v) {
      body += `<div class="empty-state">
        <div class="empty-glyph">五</div>
        <h3>五种句式，五句候选</h3>
        <p>对仗、反问、数字、比喻、转折。挑 1–2 句最有感觉的，它们会被嵌进成稿，也会成为标题和封面的备选。</p>
        <button class="btn btn-primary btn-lg" data-action="gen-quotes">生成 5 句金句</button>
      </div>`;
    } else {
      body += `${staleBanner('quotes')}
        ${selectedStrip('quotes')}
        <div class="quote-list">
          ${v.quotes.map(q => `<div class="quote-card ${isSelected('quotes', v.id, q.id) ? 'is-selected' : ''}" role="button" tabindex="0" data-action="toggle-quote" data-id="${q.id}">
            <span class="quote-pattern">${esc(q.pattern)}<button class="quote-star ${hasStar('quotes', v.id, q.id) ? 'is-on' : ''}" data-action="toggle-star" data-stage="quotes" data-version="${v.id}" data-item="${q.id}" aria-label="标星">${hasStar('quotes', v.id, q.id) ? '★' : '☆'}</button></span>
            <p class="quote-text">${esc(q.text)}</p>
            <button class="quote-edit" data-action="edit-quote" data-id="${q.id}" aria-label="修改这句">✎</button>
            <span class="quote-check">✓</span>
          </div>`).join('')}
        </div>
        <div class="selection-note">
          <span class="selection-bar"><i style="width:${(sel.length / 2) * 100}%"></i></span>
          <span>${sel.length ? `已选 <b>${sel.length}</b> / 2 句` : '勾选 1–2 句，建议一短一长'} · <span class="star-tip">☆ 标星可跨批次留候选</span></span>
        </div>`;
    }
    return `<section class="stage" data-step="3">
      ${head(3, '留几句能被记住的话', '五种句式，各写一句。挑 1–2 句，它们会成为全文的钉子。', 'quotes')}
      <div class="step-body">${body}</div>
      ${stepFoot(3)}
    </section>`;
  }

  function renderStep4() {
    return `<section class="stage" data-step="4">
      ${head(4, '决定它长成什么样', '文体决定读者怎么走完这篇：跟着论证、跟着清单、跟着故事，还是跟着镜头。')}
      <div class="step-body">
        <div class="genre-grid">
          ${WS.GENRES.map(g => `<div class="genre-card ${state.genre.value === g.id ? 'is-selected' : ''}" role="button" tabindex="0" data-action="set-genre" data-id="${g.id}">
            <span class="genre-name">${g.name}</span>
            <span class="genre-desc">${g.desc}</span>
            <span class="genre-meta">${g.meta}</span>
            <span class="genre-foot">
              <span class="genre-when">适合 ${g.when}</span>
              <span class="bars">${g.bars.map(h => `<i style="height:${h}%"></i>`).join('')}</span>
            </span>
            <span class="card-tick">✓</span>
          </div>`).join('')}
        </div>
        <div class="note-card" style="margin-top:14px"><b>可以随时换。</b> 换文体只会让「结构」和「成稿」标记为待更新，已经写过的内容不会丢。</div>
      </div>
      ${stepFoot(4)}
    </section>`;
  }

  function renderStep5() {
    return `<section class="stage" data-step="5">
      ${head(5, '选一个说话的人', '风格不是模仿口头禅，而是决定句子的长短、温度和判断方式。')}
      <div class="step-body">
        <div class="style-list">
          ${WS.STYLES.map(s => `<div class="style-row ${state.style.value === s.id ? 'is-selected' : ''}" role="button" tabindex="0" data-action="set-style" data-id="${s.id}">
            <div><div class="style-name">${s.name}</div><div class="style-desc">${s.desc}</div></div>
            <div class="style-main">
              <p class="style-sample">「${esc(s.sample)}」</p>
              <div class="style-traits">${s.traits.map(t => `<span class="mini-tag">${t}</span>`).join('')}</div>
            </div>
            <span class="style-check">✓</span>
          </div>`).join('')}
        </div>
        <div class="intensity">
          <div class="intensity-head">
            <div><div class="intensity-title">风格强度</div><div class="intensity-desc">${WS.INTENSITY[state.style.intensity || 2].desc}</div></div>
            <div class="segmented">
              ${[1, 2, 3].map(i => `<button class="${(state.style.intensity || 2) === i ? 'is-active' : ''}" data-action="set-intensity" data-value="${i}">${WS.INTENSITY[i].label}</button>`).join('')}
            </div>
          </div>
          <div class="intensity-scale"><span>只借语感</span><span>更像本人</span></div>
        </div>
        <p class="selection-note" style="margin-top:14px">风格是语言特征参考，生成内容不代表本人观点。</p>
      </div>
      ${stepFoot(5)}
    </section>`;
  }

  function renderStep6() {
    const miss = needsFor(6);
    if (miss.length) {
      return `<section class="stage" data-step="6">
        ${head(6, '把它拆成几段路', '结构是给读者的路线图。每一段只做一件事；标题和任务都可以直接改。', 'outline')}
        ${needState('还差几块拼图', '结构要同时参考中心思想、文体和风格。把这些补齐，大纲才会稳。', miss)}
        ${stepFoot(6)}
      </section>`;
    }
    const v = WS.get.outline(state);
    const sel = state.outline.selection;
    const srcId = (sel && sel.versionId) || state.outline.currentId;
    const srcVer = srcId ? state.outline.versions.find(x => x.id === srcId) : null;
    const hint = hintBox('outline', '例：5 段；第三段放一个反例；开头用一段对话');
    let body = hint;
    if (ui.busy === 'outline') {
      body += genState('outline');
    } else if (!v) {
      body += `<div class="empty-state">
        <div class="empty-glyph">纲</div>
        <h3>四到六段，一段一件事</h3>
        <p>AI 会按「${esc(state.genre.value)} / ${esc(state.style.value)}」生成 5 段左右的结构。生成后，每一段的标题和任务都可以直接改。</p>
        <button class="btn btn-primary btn-lg" data-action="gen-outline">生成结构</button>
      </div>`;
    } else {
      const total = v.sections.reduce((s, x) => s + (+x.words || 0), 0);
      const starred = srcId ? hasStar('outline', srcId, null) : false;
      body += `${staleBanner('outline')}
        <div class="outline-meta">
          <span><b>${v.sections.length}</b> 段</span>
          <span>${esc(state.genre.value)} / ${esc(state.style.value)}</span>
          ${sourceChip('outline', sel)}
          ${srcVer ? `<button class="star-inline ${starred ? 'is-on' : ''}" data-action="toggle-star" data-stage="outline" data-version="${srcId}" aria-label="标星这一版">${starred ? '★ 已标星' : '☆ 标星这一版'}</button>` : ''}
          <span class="outline-total">合计约 ${total} 字</span>
        </div>
        <div class="outline">
          ${v.sections.map((s, i) => `<div class="section-row">
            <div class="section-index">${pad(i + 1)}</div>
            <div class="section-main">
              <input class="section-title" value="${esc(s.title)}" data-oid="${s.id}" data-field="title" aria-label="第 ${i + 1} 段标题">
              <textarea class="section-hint" rows="2" data-oid="${s.id}" data-field="key" aria-label="第 ${i + 1} 段任务" placeholder="这一段写什么、怎么写">${esc(s.key)}</textarea>
              <div class="section-foot"><span class="task-chip task-${s.task}">${s.task}</span><span class="section-words">约 ${s.words} 字</span></div>
            </div>
            <div class="section-tools">
              <button data-action="outline-up" data-id="${s.id}" title="上移" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button data-action="outline-down" data-id="${s.id}" title="下移" ${i === v.sections.length - 1 ? 'disabled' : ''}>↓</button>
              <button data-action="outline-del" data-id="${s.id}" title="删除" ${v.sections.length <= 4 ? 'disabled' : ''}>✕</button>
            </div>
          </div>`).join('')}
        </div>
        <button class="add-section" data-action="outline-add">＋ 加一段</button>`;
    }
    return `<section class="stage" data-step="6">
      ${head(6, '把它拆成几段路', '结构是给读者的路线图。每一段只做一件事；标题和任务都可以直接改。', 'outline')}
      <div class="step-body">${body}</div>
      ${stepFoot(6)}
    </section>`;
  }

  function renderStep7() {
    const miss = needsFor(7);
    if (miss.length) {
      return `<section class="stage" data-step="7">
        ${head(7, '给观点找几个落脚点', '例子不是装饰，是让读者相信“这说的就是我”。', 'examples')}
        ${needState('还没有结构', '例子要挂在大纲的某一段上。先生成结构，再决定去哪儿找例子。', miss)}
        ${stepFoot(7)}
      </section>`;
    }
    const v = WS.get.version(state, 'examples');
    const sel = state.examples.selection || [];
    const hint = hintBox('examples', '例：只要职场和家庭的例子；不要名人案例；要一个反例');
    let body = hint;
    if (ui.busy === 'examples') {
      body += genState('examples');
    } else if (!v) {
      body += `<div class="empty-state">
        <div class="empty-glyph">例</div>
        <h3>三个能看见的画面</h3>
        <p>AI 会按大纲给出 3–5 个取材方向，不是编好的故事，而是告诉你“去哪儿找、找什么”。</p>
        <button class="btn btn-primary btn-lg" data-action="gen-examples">生成例子方向</button>
      </div>`;
    } else {
      body += `${staleBanner('examples')}
        ${selectedStrip('examples')}
        <div class="example-grid">
          ${v.items.map(x => `<div class="example-card ${isSelected('examples', v.id, x.id) ? 'is-selected' : ''}" role="button" tabindex="0" data-action="toggle-example" data-id="${x.id}">
            <span class="example-kind">${esc(x.kind)}</span>
            <p class="example-text">${esc(x.text)}</p>
            <p class="example-use">${esc(x.use)}</p>
            <button class="star-btn example-star ${hasStar('examples', v.id, x.id) ? 'is-on' : ''}" data-action="toggle-star" data-stage="examples" data-version="${v.id}" data-item="${x.id}" aria-label="标星">${hasStar('examples', v.id, x.id) ? '★' : '☆'}</button>
            <span class="card-tick">✓</span>
          </div>`).join('')}
          <button class="add-example" data-action="add-example"><span class="plus">＋</span><span>我有自己的例子</span></button>
        </div>
        <p class="selection-note">${sel.length ? `已选 <b>${sel.length}</b> 个 · 建议 2–3 个，一个私人、一个公共、一个反例` : '至少选 1 个，建议 2–3 个'} · <span class="star-tip">☆ 标星可跨批次留候选</span></p>`;
    }
    return `<section class="stage" data-step="7">
      ${head(7, '给观点找几个落脚点', '例子不是装饰，是让读者相信“这说的就是我”。', 'examples')}
      <div class="step-body">${body}</div>
      ${stepFoot(7)}
    </section>`;
  }

  function inlineMd(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function renderBody(body) {
    const lines = String(body || '').split(/\n/);
    let html = '';
    let buf = [];
    const flush = () => {
      if (buf.length) { html += `<p>${inlineMd(buf.join(' '))}</p>`; buf = []; }
    };
    lines.forEach(line => {
      const t = line.trim();
      if (!t) { flush(); return; }
      if (t.startsWith('## ')) { flush(); html += `<h2>${inlineMd(t.slice(3))}</h2>`; return; }
      if (t.startsWith('# ')) { flush(); html += `<h2>${inlineMd(t.slice(2))}</h2>`; return; }
      if (t.startsWith('> ')) { flush(); html += `<blockquote><p>${inlineMd(t.slice(2))}</p></blockquote>`; return; }
      if (/^[-*]\s+/.test(t)) { flush(); html += `<p>· ${inlineMd(t.replace(/^[-*]\s+/, ''))}</p>`; return; }
      buf.push(t);
    });
    flush();
    return html;
  }

  function renderStep8() {
    const miss = needsFor(8);
    if (miss.length) {
      return `<section class="stage" data-step="8">
        ${head(8, '装配成稿', '大纲、金句、例子已经就位。生成后可以直接改，也可以回到任何一版。', 'draft')}
        ${needState('还差几样东西', '成稿不是凭空写的，它由结构、金句和例子装配而成。把这些补齐再回来。', miss)}
        ${stepFoot(8)}
      </section>`;
    }
    const v = WS.get.draft(state);
    const ol = WS.get.outline(state);
    const sel = state.draft.selection;
    const srcId = (sel && sel.versionId) || state.draft.currentId;
    const srcVer = srcId ? state.draft.versions.find(x => x.id === srcId) : null;
    const starred = srcId ? hasStar('draft', srcId, null) : false;
    const hint = hintBox('draft', '例：控制在 900 字；第二段加一个具体场景；结尾不要喊口号');
    let body = hint;
    if (ui.busy === 'draft') {
      body += genState('draft');
    } else if (!v) {
      body += `<div class="empty-draft">
        <h3>${esc(WS.get.thesis(state) ? '所有零件都齐了' : '可以开始装配了')}</h3>
        <p>结构、金句、例子会一起进入提示词。生成后可以直接在纸上改，也可以随时回到上一版。</p>
        <div class="assembly-preview">
          <span>结构 <b>${ol ? ol.sections.length : 0}</b> 段</span>
          <span>金句 <b>${WS.get.quotes(state).length}</b> 句</span>
          <span>例子 <b>${WS.get.examples(state).length}</b> 个</span>
          <span>风格 <b>${esc(state.style.value)}</b></span>
        </div>
        <button class="btn btn-primary btn-lg" data-action="gen-draft">生成全文</button>
      </div>`;
    } else {
      const words = WS.text.words(v.body);
      const mode = ui.draftMode === 'edit' ? 'edit' : 'preview';
      body += `${staleBanner('draft')}
        ${sourceChip('draft', sel)}
        <div class="draft-toolbar">
          <div class="segmented">
            <button class="${mode === 'preview' ? 'is-active' : ''}" data-action="draft-mode" data-mode="preview">预览</button>
            <button class="${mode === 'edit' ? 'is-active' : ''}" data-action="draft-mode" data-mode="edit">编辑</button>
          </div>
          <span class="draft-stats" id="draftStats">${words} 字 · 约 ${WS.text.readMinutes(v.body)} 分钟</span>
          <div class="draft-actions">
            ${srcVer ? `<button class="btn btn-ghost btn-sm ${starred ? 'star-action is-on' : 'star-action'}" data-action="toggle-star" data-stage="draft" data-version="${srcId}">${starred ? '★ 已标星' : '☆ 标星'}</button>` : ''}
            <button class="btn btn-ghost btn-sm" data-action="save-draft-version" title="把当前编辑存成一个可恢复的版本">存为版本</button>
            <button class="btn btn-ghost btn-sm" data-action="copy-draft">复制</button>
            <button class="btn btn-ghost btn-sm" data-action="download-md">下载 .md</button>
          </div>
        </div>
        <div class="paper">
          <textarea class="paper-title-input" id="draftTitle" rows="1" data-autogrow spellcheck="false" aria-label="文章标题">${esc(v.title)}</textarea>
          ${mode === 'preview'
            ? renderBody(v.body)
            : `<textarea class="draft-editor" id="draftEditor" spellcheck="false">${esc(v.body)}</textarea>
               <div class="editor-hint">用 ## 标记小标题，&gt; 标记金句引用</div>`}
        </div>`;
    }
    return `<section class="stage" data-step="8">
      ${head(8, '装配成稿', '大纲、金句、例子已经就位。生成后可以直接改，也可以回到任何一版。', 'draft')}
      <div class="step-body">${body}</div>
      ${stepFoot(8)}
    </section>`;
  }

  /* ------------------------------------------------------------------ */
  /* render: assembly                                                    */
  /* ------------------------------------------------------------------ */
  function assemblyRow(n) {
    const stage = STAGE_KEY[n];
    const stale = stage && isStale(stage);
    const done = stepDone(n);
    return `<button class="assembly-row ${done ? '' : 'is-empty'} ${stale ? 'is-stale' : ''}" data-action="goto" data-step="${n}">
      <span class="assembly-idx">${pad(n)}</span>
      <span class="assembly-body"><span class="assembly-label">${WS.STEPS[n - 1].title}</span><span class="assembly-value">${esc(summaryFor(n))}</span></span>
      <span class="assembly-ok">${stale ? '!' : done ? '✓' : '○'}</span>
    </button>`;
  }

  function renderAssembly() {
    const done = completedCount();
    const genre = WS.GENRES.find(g => g.id === state.genre.value);
    const target = genre ? genre.words : 1000;
    const draft = WS.get.draft(state);
    const actual = draft ? WS.text.words(draft.body) : 0;
    const rows = [1, 2, 3, 4, 5, 6, 7, 8].map(assemblyRow).join('');
    const statLabel = draft ? 'DRAFT / 当前成稿' : 'TARGET / 目标';
    assembly.innerHTML = `
      <div class="assembly-head">
        <div class="assembly-title"><h2>本次装配</h2><span class="assembly-count">${done} / 8</span></div>
        <button class="icon-btn assembly-close" data-action="toggle-assembly" aria-label="关闭装配清单">✕</button>
      </div>
      <p class="assembly-sub">每一步的产出都会注入下一步。不用重复说“我是谁、写给谁”。</p>
      <div class="assembly-list">${rows}</div>
      <div class="assembly-actions">
        <button class="btn btn-soft" data-action="open-prompt">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 2h7l3 3v9H3V2Z" stroke="currentColor" stroke-width="1.2"/><path d="M9 2v4h4M5 9h6M5 11.5h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
          查看注入的上下文
        </button>
        <span class="prompt-meta">8 个字段会一起送进模型</span>
      </div>
      <div class="assembly-foot">
        <div class="assembly-stat">
          <div class="stat-label">${statLabel}</div>
          <div class="stat-value">${draft ? actual : target}<span>字</span></div>
          <div class="stat-sub">${draft ? `成稿 ${actual} 字 · 目标 ${target} 字` : `文体目标 ${target} 字 · 成稿后在这里核对`}</div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* navigation                                                          */
  /* ------------------------------------------------------------------ */
  function go(step) {
    step = Math.max(1, Math.min(8, step));
    ui.step = step;
    state.ui.step = step;
    document.body.classList.remove('show-assembly');
    save(false);
    render();
    main.scrollTop = 0;
    if (window.innerWidth <= 900) window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------ */
  /* generation                                                          */
  /* ------------------------------------------------------------------ */
  function busyStart(stage) {
    ui.busy = stage;
    ui.busySince = Date.now();
    clearInterval(ui.busyTimer);
    ui.busyTimer = setInterval(() => {
      const el = $('#genTimer');
      if (el) el.textContent = ((Date.now() - ui.busySince) / 1000).toFixed(1) + 's';
    }, 120);
  }
  function busyStop() {
    ui.busy = null;
    clearInterval(ui.busyTimer);
    ui.busyTimer = null;
  }

  function missingMessage(stage) {
    const map = {
      thesis: '先写下至少 4 个字的立意',
      quotes: '先选定一个中心思想',
      outline: '先选定中心思想、文体和风格',
      examples: '先生成结构',
      draft: '需要结构、至少 1 句金句和 1 个例子'
    };
    return map[stage] || '前置条件还没完成';
  }

  function stageReady(stage) {
    switch (stage) {
      case 'thesis': return hasIdea();
      case 'quotes': return !!WS.get.thesis(state);
      case 'outline': return !!WS.get.thesis(state) && !!state.genre.value && !!state.style.value;
      case 'examples': return !!WS.get.outline(state);
      case 'draft': return !!WS.get.outline(state) && WS.get.quotes(state).length > 0 && WS.get.examples(state).length > 0;
      default: return false;
    }
  }

  async function generate(stage) {
    if (ui.busy) { toast('正在生成，请稍等'); return false; }
    if (!stageReady(stage)) { toast(missingMessage(stage), 'error'); return false; }
    busyStart(stage);
    renderMain();
    const hintUsed = (state[stage].hint || '').trim();
    const depsUsed = depsFor(stage);
    try {
      let data;
      if (settings.mode === 'api') {
        data = await WS.api.generate(stage, state, settings);
      } else {
        /* build the demo batch against the inputs at click time,
           then hold the skeleton for a moment */
        data = WS.mock[stage](state);
        await sleep(620 + Math.random() * 520);
      }
      addVersion(stage, data, { hint: hintUsed, deps: depsUsed });
      busyStop();
      if (stage === 'draft') ui.draftMode = 'preview';
      save(true);
      render();
      const vn = state[stage].versions.length;
      toast(stage === 'draft' ? '成稿已生成 · 可直接编辑' : `已生成 v${vn} · 旧版可在历史里找回`);
      return true;
    } catch (err) {
      busyStop();
      renderMain();
      toast(err && err.message ? err.message : '生成失败，请重试', 'error');
      return false;
    }
  }

  function addVersion(stage, data, meta) {
    const version = {
      id: uid('v'), at: Date.now(), source: settings.mode === 'api' ? 'api' : 'ai',
      deps: (meta && meta.deps) || depsFor(stage),
      hint: meta && typeof meta.hint === 'string' ? meta.hint : (state[stage].hint || '').trim()
    };
    if (stage === 'thesis') {
      version.candidates = data.candidates.map(c => ({ id: uid('c'), text: c.text, tag: c.tag || '角度', note: c.note || '' }));
      version.selectedId = null;
    } else if (stage === 'quotes') {
      version.quotes = data.quotes.map(q => ({ id: uid('q'), pattern: q.pattern || '句式', text: q.text }));
      version.selectedIds = [];
    } else if (stage === 'outline') {
      version.sections = data.sections.map(s => ({ id: uid('s'), title: s.title, task: s.task || '共鸣', words: +s.words || 180, key: s.key || '' }));
    } else if (stage === 'examples') {
      version.items = data.items.map(x => ({ id: uid('e'), kind: x.kind || '个人经历', text: x.text, use: x.use || '' }));
      version.selectedIds = [];
    } else if (stage === 'draft') {
      version.title = data.title || '未命名成稿';
      version.body = data.body || '';
    }
    state[stage].versions.push(version);
    state[stage].currentId = version.id;

    if (stage === 'outline') {
      state.outline.selection = mkRef(version, { sections: clone(version.sections) }, null);
    } else if (stage === 'draft') {
      state.draft.selection = mkRef(version, { title: version.title, body: version.body }, null);
    }

    if (state[stage].versions.length > 16) {
      const keep = state[stage].versions.slice(-16);
      state[stage].versions = keep;
      if (!keep.some(v => v.id === state[stage].currentId)) state[stage].currentId = keep[keep.length - 1].id;
    }
  }

  /* ------------------------------------------------------------------ */
  /* actions                                                             */
  /* ------------------------------------------------------------------ */
  function selectThesis(id) {
    const v = WS.get.version(state, 'thesis');
    if (!v) return;
    const c = v.candidates.find(x => x.id === id);
    if (!c) return;
    state.thesis.selection = mkRef(v, c, c.id);
    saveSoon();
    render();
  }

  function toggleQuote(id) {
    const v = WS.get.version(state, 'quotes');
    if (!v) return;
    const q = v.quotes.find(x => x.id === id);
    if (!q) return;
    const sel = state.quotes.selection || (state.quotes.selection = []);
    const idx = sel.findIndex(x => x.versionId === v.id && x.itemId === q.id);
    if (idx >= 0) sel.splice(idx, 1);
    else {
      if (sel.length >= 2) { toast('最多选 2 句，先取消一句'); return; }
      sel.push(mkRef(v, q, q.id));
    }
    saveSoon();
    render();
  }

  function toggleExample(id) {
    const v = WS.get.version(state, 'examples');
    if (!v) return;
    const item = v.items.find(x => x.id === id);
    if (!item) return;
    const sel = state.examples.selection || (state.examples.selection = []);
    const idx = sel.findIndex(x => x.versionId === v.id && x.itemId === item.id);
    if (idx >= 0) sel.splice(idx, 1);
    else sel.push(mkRef(v, item, item.id));
    saveSoon();
    render();
  }

  function removeSelection(stage, index) {
    if (!state[stage]) return;
    if (Array.isArray(state[stage].selection)) state[stage].selection.splice(index, 1);
    else state[stage].selection = null;
    saveSoon();
    render();
  }

  function syncStarSnapshot(stage, versionId, itemId, item) {
    const star = starsOf(stage).find(x => x.versionId === versionId && (x.itemId || null) === (itemId || null));
    if (star) star.item = clone(item);
  }

  function toggleStar(stage, versionId, itemId) {
    const v = state[stage].versions.find(x => x.id === versionId);
    if (!v) { toast('这一批已经不在历史里了'); return; }
    let item = null;
    if (stage === 'thesis') item = (v.candidates || []).find(x => x.id === itemId);
    else if (stage === 'quotes') item = (v.quotes || []).find(x => x.id === itemId);
    else if (stage === 'examples') item = (v.items || []).find(x => x.id === itemId);
    else if (stage === 'outline') item = { sections: clone(v.sections || []) };
    else if (stage === 'draft') item = { title: v.title || '', body: v.body || '' };
    if (!item) return;

    const stars = state.stars[stage];
    const idx = stars.findIndex(x => x.versionId === versionId && (x.itemId || null) === (itemId || null));
    if (idx >= 0) {
      stars.splice(idx, 1);
      toast('已取消标星');
    } else {
      stars.push({
        id: uid('st'), stage, versionId, itemId: itemId || null,
        at: Date.now(), hint: v.hint || '', versionLabel: batchLabel(stage, versionId),
        item: clone(item)
      });
      toast('已标星 · 在标星池里可以跨批次选用');
    }
    saveSoon();
    render();
  }

  function useStar(stage, starId) {
    const star = starsOf(stage).find(x => x.id === starId);
    if (!star) return;
    const ref = {
      versionId: star.versionId, itemId: star.itemId || null,
      hint: star.hint || '', at: star.at, item: clone(star.item),
      versionLabel: star.versionLabel
    };
    if (stage === 'thesis') {
      state.thesis.selection = ref;
    } else if (stage === 'quotes' || stage === 'examples') {
      const sel = state[stage].selection || (state[stage].selection = []);
      const idx = sel.findIndex(x => x.versionId === star.versionId && (x.itemId || null) === (star.itemId || null));
      if (idx >= 0) sel.splice(idx, 1);
      else {
        if (stage === 'quotes' && sel.length >= 2) { toast('最多选 2 句，先取消一句'); return; }
        sel.push(ref);
      }
    } else {
      state[stage].selection = ref;
      state[stage].hint = star.hint || '';
      if (state[stage].versions.some(v => v.id === star.versionId)) {
        state[stage].currentId = star.versionId;
      }
    }
    save(true);
    render();
    openStarPool(stage);
  }

  function unstar(stage, starId) {
    state.stars[stage] = starsOf(stage).filter(x => x.id !== starId);
    save(true);
    render();
    openStarPool(stage);
  }

  function openStarPool(stage) {
    const names = { thesis: '中心思想', quotes: '金句', outline: '结构', examples: '例子', draft: '成稿' };
    const stars = starsOf(stage).slice().sort((a, b) => b.at - a.at);
    const contentOf = star => {
      if (stage === 'thesis') return `<p class="star-item-text">${esc(star.item.text)}</p>`;
      if (stage === 'quotes') return `<p class="star-item-text">${esc(star.item.pattern)} · ${esc(star.item.text)}</p>`;
      if (stage === 'examples') return `<p class="star-item-text"><span class="mini-tag">${esc(star.item.kind)}</span> ${esc(star.item.text)}</p>`;
      if (stage === 'outline') {
        const secs = (star.item.sections || []).map(s => s.title).join(' / ');
        return `<p class="star-item-text">${(star.item.sections || []).length} 段 · ${esc(secs)}</p>`;
      }
      return `<p class="star-item-text">${esc(star.item.title || '未命名')} · ${WS.text.words(star.item.body || '')} 字</p>
        <p class="star-item-snippet">${esc(WS.text.short(star.item.body || '', 90))}</p>`;
    };
    const selected = star => {
      if (stage === 'thesis' || stage === 'outline' || stage === 'draft') {
        const sel = state[stage].selection;
        return !!(sel && sel.versionId === star.versionId && (sel.itemId || null) === (star.itemId || null));
      }
      return (state[stage].selection || []).some(x => x.versionId === star.versionId && (x.itemId || null) === (star.itemId || null));
    };
    const list = stars.length ? stars.map(star => {
      const on = selected(star);
      return `<div class="star-item">
        <div class="star-item-head">
          <span class="star-item-source">${esc(star.versionLabel || batchLabel(stage, star.versionId))} · ${formatTime(star.at)}</span>
          ${star.hint ? `<span class="star-item-hint">要求：${esc(WS.text.short(star.hint, 26))}</span>` : ''}
        </div>
        ${contentOf(star)}
        <div class="star-item-actions">
          <button class="btn btn-sm ${on ? 'btn-soft' : 'btn-outline'}" data-action="use-star" data-stage="${stage}" data-id="${star.id}">${on ? ((stage === 'quotes' || stage === 'examples') ? '取消选用' : '已选用') : '选用'}</button>
          <button class="btn btn-ghost btn-sm" data-action="unstar" data-stage="${stage}" data-id="${star.id}">取消标星</button>
        </div>
      </div>`;
    }).join('') : '<div class="empty-mini">还没有标星。在候选卡、金句、结构或成稿上点 ☆，就会进入这里。</div>';

    openModal({
      title: '标星池 · ' + names[stage],
      eyebrow: 'STARRED / 跨批次短名单',
      desc: '标星不改变当前选用；在这里选用后，当前步骤才会切换过去。',
      wide: true,
      body: `<div class="star-list">${list}</div>`,
      foot: `<button class="btn" data-action="close-modal">关闭</button>`
    });
  }

  function moveSection(id, dir) {
    const v = WS.get.outline(state);
    if (!v) return;
    const i = v.sections.findIndex(s => s.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= v.sections.length) return;
    const tmp = v.sections[i];
    v.sections[i] = v.sections[j];
    v.sections[j] = tmp;
    syncOutlineVersion();
    saveSoon();
    render();
  }

  function syncOutlineVersion() {
    const sel = state.outline.selection;
    if (!sel) return;
    const ver = state.outline.versions.find(v => v.id === sel.versionId);
    if (ver) {
      ver.sections = clone(sel.item.sections);
      ver.edited = true;
    }
    syncStarSnapshot('outline', sel.versionId, null, sel.item);
  }

  function syncDraftVersion() {
    const sel = state.draft.selection;
    if (!sel) return;
    const ver = state.draft.versions.find(v => v.id === sel.versionId);
    if (ver) {
      ver.title = sel.item.title;
      ver.body = sel.item.body;
      ver.edited = true;
    }
    syncStarSnapshot('draft', sel.versionId, null, sel.item);
  }

  function addSection() {
    const v = WS.get.outline(state);
    if (!v) return;
    if (v.sections.length >= 6) { toast('结构最多 6 段，先删一段再加'); return; }
    v.sections.push({ id: uid('s'), title: '新的一段', task: '共鸣', words: 180, key: '' });
    syncOutlineVersion();
    saveSoon();
    render();
  }

  function delSection(id) {
    const v = WS.get.outline(state);
    if (!v) return;
    if (v.sections.length <= 4) { toast('至少保留 4 段'); return; }
    v.sections = v.sections.filter(s => s.id !== id);
    syncOutlineVersion();
    saveSoon();
    render();
  }

  /* ------------------------------------------------------------------ */
  /* drafts / export helpers                                             */
  /* ------------------------------------------------------------------ */
  function plainDraft() {
    const d = WS.get.draft(state);
    if (!d) return '';
    const body = d.body
      .replace(/^##\s+/gm, '')
      .replace(/^>\s+/gm, '')
      .replace(/\*\*/g, '');
    return `${d.title}\n\n${body}`;
  }

  function safeName(s) {
    return String(s || '文案').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 40) || '文案';
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg || '已复制');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(okMsg || '已复制'); }
      catch (_) { toast('复制失败，请手动选择文本', 'error'); }
      ta.remove();
    }
  }

  function saveDraftVersion() {
    const v = WS.get.draft(state);
    if (!v) { toast('还没有成稿'); return; }
    const nv = {
      id: uid('v'), at: Date.now(), source: 'edit', deps: depsFor('draft'),
      hint: (state.draft.hint || '').trim(),
      title: v.title, body: v.body
    };
    state.draft.versions.push(nv);
    state.draft.currentId = nv.id;
    if (state.draft.versions.length > 16) state.draft.versions = state.draft.versions.slice(-16);
    state.draft.selection = mkRef(nv, { title: nv.title, body: nv.body }, null);
    save(true);
    render();
    toast('当前编辑已存为 v' + state.draft.versions.length);
  }

  function syncThesisEdits(v, c) {
    const sel = state.thesis.selection;
    if (sel && sel.versionId === v.id && sel.itemId === c.id) sel.item = clone(c);
    syncStarSnapshot('thesis', v.id, c.id, c);
  }

  function syncQuoteEdits(v, q) {
    const sel = state.quotes.selection || [];
    const ref = sel.find(x => x.versionId === v.id && x.itemId === q.id);
    if (ref) ref.item = clone(q);
    syncStarSnapshot('quotes', v.id, q.id, q);
  }

  function copyDraft() {
    const d = WS.get.draft(state);
    if (!d) { toast('还没有成稿'); return; }
    copyText(plainDraft(), '全文已复制');
  }

  function downloadDraft(kind) {
    const d = WS.get.draft(state);
    if (!d) { toast('还没有成稿'); return; }
    if (kind === 'md') {
      const md = `# ${d.title}\n\n${d.body}\n\n---\n\n由「文案 Studio」导出 · ${WS.text.date(Date.now())}\n`;
      download(safeName(d.title) + '.md', md, 'text/markdown;charset=utf-8');
    } else {
      download(safeName(d.title) + '.txt', plainDraft(), 'text/plain;charset=utf-8');
    }
    toast('已开始下载');
  }

  function exportProject() {
    const data = { app: '文案Studio', version: 1, exportedAt: new Date().toISOString(), project: state };
    download(safeName(state.name) + '.wenan.json', JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
    toast('项目已导出');
  }

  function importProject() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          const p = data.project || data;
          if (!p || !p.idea || !p.brief) throw new Error('缺少字段');
          state = normalizeProject(p);
          ui.step = state.ui.step || 1;
          save(true);
          closeModal();
          render();
          toast('项目已导入');
        } catch (e) {
          toast('导入失败：文件不是有效的项目 JSON', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  /* ------------------------------------------------------------------ */
  /* modal + drawer                                                      */
  /* ------------------------------------------------------------------ */
  function openModal(opts) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal ${opts.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.title)}">
        <div class="modal-head">
          <div>
            ${opts.eyebrow ? `<div class="label">${esc(opts.eyebrow)}</div>` : ''}
            <h2>${esc(opts.title)}</h2>
            ${opts.desc ? `<p>${opts.desc}</p>` : ''}
          </div>
          <button class="modal-close" data-action="close-modal" aria-label="关闭">✕</button>
        </div>
        <div class="modal-body">${opts.body || ''}</div>
        ${opts.foot ? `<div class="modal-foot">${opts.foot}</div>` : ''}
      </div>`;
    modalRoot.classList.add('is-open');
    document.body.classList.add('modal-open');
    setTimeout(() => {
      const target = modalRoot.querySelector('input:not([type=hidden]),textarea,select');
      if (target) target.focus();
    }, 40);
  }

  function closeModal() {
    modalRoot.classList.remove('is-open');
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    ui.confirmCb = null;
  }

  function confirmDialog(opts) {
    ui.confirmCb = opts.onConfirm;
    openModal({
      title: opts.title,
      desc: opts.desc || '',
      eyebrow: opts.eyebrow || '请确认',
      body: '',
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-action">${esc(opts.confirmLabel || '确认')}</button>`
    });
  }

  function openDrawer(html) {
    drawerRoot.innerHTML = html;
    drawerRoot.classList.add('is-open');
    document.body.classList.add('modal-open');
  }

  function closeDrawer() {
    drawerRoot.classList.remove('is-open');
    drawerRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function toast(msg, type) {
    if (!toastRoot) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' is-error' : '');
    el.innerHTML = `<span class="toast-dot"></span><span>${esc(msg)}</span>`;
    toastRoot.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(4px)';
      el.style.transition = 'opacity .2s, transform .2s';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  /* ------------------------------------------------------------------ */
  /* specific modals                                                     */
  /* ------------------------------------------------------------------ */
  function openBrief() {
    const b = state.brief;
    openModal({
      title: '人设卡',
      eyebrow: 'BRIEF / 全程注入',
      desc: '写一次，8 个步骤共用。它决定 AI 用什么身份、对谁说话。',
      body: `<div class="form-row">
          <label>我是谁</label>
          <input class="input" id="briefRole" value="${esc(b.role)}" placeholder="例：做了 8 年品牌、后来独立做内容的人">
          <p class="hint">不是职位，是你在这篇文章里的可信身份。</p>
        </div>
        <div class="form-row">
          <label>写给谁</label>
          <textarea class="textarea" id="briefAudience" placeholder="例：25–35 岁，在一线城市工作 3–8 年，想停下来又不敢的人">${esc(b.audience)}</textarea>
          <p class="hint">越具体越好：年龄、处境、他们此刻的念头。</p>
        </div>
        <div class="form-grid">
          <div class="form-row"><label>发布在哪</label><select class="select" id="briefPlatform">${WS.PLATFORMS.map(p => `<option ${b.platform === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
          <div class="form-row"><label>这次想达成什么</label><select class="select" id="briefGoal">${WS.GOALS.map(g => `<option ${b.goal === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <label>语气禁区</label>
          <input class="input" id="briefTaboo" value="${esc(b.taboo)}" placeholder="例：不要爹味，不要“赋能”“抓手”">
          <p class="hint">写你不想要的东西，往往比写你想要的更有用。</p>
        </div>`,
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="save-brief">保存，应用到全流程</button>`
    });
  }

  function saveBrief() {
    state.brief = {
      role: ($('#briefRole') || {}).value ? $('#briefRole').value.trim() : '',
      audience: ($('#briefAudience') || {}).value ? $('#briefAudience').value.trim() : '',
      platform: ($('#briefPlatform') || {}).value || '公众号',
      goal: ($('#briefGoal') || {}).value || '让人转发',
      taboo: ($('#briefTaboo') || {}).value ? $('#briefTaboo').value.trim() : ''
    };
    save(true);
    closeModal();
    render();
    toast('人设卡已更新 · 已有结果会标记为待更新');
  }

  function openSettings() {
    const s = settings;
    openModal({
      title: '生成方式',
      eyebrow: 'SETTINGS',
      desc: '演示模式开箱即用；接入你自己的模型后，每一步都会真实调用 AI。',
      wide: true,
      body: `<div class="form-row">
          <label>模式</label>
          <div class="inline-toggle">
            <button class="choice ${s.mode === 'demo' ? 'is-active' : ''}" data-action="set-mode" data-mode="demo">演示模式</button>
            <button class="choice ${s.mode === 'api' ? 'is-active' : ''}" data-action="set-mode" data-mode="api">接入模型</button>
          </div>
        </div>
        <div class="api-fields" id="apiFields" ${s.mode === 'api' ? '' : 'hidden'}>
          <div class="form-row">
            <label>API 地址</label>
            <input class="input" id="apiBase" value="${esc(s.baseUrl)}" placeholder="https://api.deepseek.com/v1" spellcheck="false">
            <p class="hint">兼容 OpenAI Chat Completions 格式，通常以 /v1 结尾。</p>
          </div>
          <div class="form-grid">
            <div class="form-row"><label>模型</label><input class="input" id="apiModel" value="${esc(s.model)}" placeholder="deepseek-chat" spellcheck="false"></div>
            <div class="form-row"><label>温度</label><select class="select" id="apiTemp">
              ${[0.4, 0.7, 0.8, 1.0].map(t => `<option value="${t}" ${(+s.temperature === t) ? 'selected' : ''}>${t}${t === 0.8 ? '（推荐）' : ''}</option>`).join('')}
            </select></div>
          </div>
          <div class="form-row">
            <label>API Key</label>
            <input class="input" id="apiKey" type="password" value="${esc(s.apiKey)}" placeholder="sk-..." autocomplete="off" spellcheck="false">
            <p class="hint">只存在这台电脑的浏览器里，不会写进项目文件，也不会随导出泄露。</p>
          </div>
          <div class="form-row" style="display:flex;align-items:center;gap:10px">
            <button class="btn btn-outline" data-action="test-api">测试连接</button>
            <span class="hint" id="apiTestResult"></span>
          </div>
        </div>
        <p class="disclaimer">浏览器直连接口需要对方允许跨域（CORS）。若被拦截，可改用自建代理地址。风格名仅作语言特征参考，生成内容不代表本人观点。<br><br>
          <b>本地数据</b>　<button class="btn btn-ghost btn-sm" data-action="new-project">新建空白项目</button>
          <button class="btn btn-ghost btn-sm" data-action="reset-data">清空全部本地数据</button>
        </p>`,
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="save-settings">保存设置</button>`
    });
  }

  function saveSettingsFromModal() {
    const mode = ($('.inline-toggle .choice.is-active') || {}).dataset ? $('.inline-toggle .choice.is-active').dataset.mode : settings.mode;
    settings = {
      mode: mode || 'demo',
      baseUrl: (($('#apiBase') || {}).value || '').trim(),
      apiKey: (($('#apiKey') || {}).value || '').trim(),
      model: (($('#apiModel') || {}).value || '').trim() || 'deepseek-chat',
      temperature: parseFloat((($('#apiTemp') || {}).value) || '0.8')
    };
    saveSettings();
    closeModal();
    renderTopbar();
    toast(settings.mode === 'api' ? '已接入 API · 下次生成走模型' : '已切换回演示模式');
  }

  async function testApi() {
    const draft = {
      baseUrl: (($('#apiBase') || {}).value || '').trim(),
      apiKey: (($('#apiKey') || {}).value || '').trim(),
      model: (($('#apiModel') || {}).value || '').trim(),
      temperature: 0.8
    };
    const out = $('#apiTestResult');
    if (out) { out.textContent = '连接中…'; out.style.color = 'var(--muted)'; }
    try {
      const reply = await WS.api.test(draft);
      if (out) { out.textContent = '连接成功 · 模型回复：' + reply; out.style.color = 'var(--green)'; }
    } catch (e) {
      if (out) { out.textContent = e.message || '连接失败'; out.style.color = 'var(--accent)'; }
    }
  }

  function openHistory(stage) {
    const s = state[stage];
    if (!s || !s.versions.length) return;
    const items = s.versions.slice().reverse().map((v, revIdx) => {
      const idx = s.versions.indexOf(v);
      const current = v.id === s.currentId;
      return `<button class="history-item ${current ? 'is-current' : ''}" data-action="restore-version" data-stage="${stage}" data-id="${v.id}">
        <span class="history-v">v${idx + 1}</span>
        <span class="history-main">
          <span class="history-title">${formatTime(v.at)} · ${v.source === 'api' ? '模型生成' : v.source === 'edit' ? '手动编辑' : '本地生成'}${v.edited ? ' · 已编辑' : ''}${v.hint ? ' · 要求：' + esc(WS.text.short(v.hint, 18)) : ''}</span>
          <span class="history-sub">${esc(versionSummary(stage, v))}</span>
        </span>
        <span class="history-tag">${current ? '当前' : '恢复'}</span>
      </button>`;
    }).join('');
    openModal({
      title: '历史版本',
      eyebrow: 'VERSION HISTORY',
      desc: '每次生成都会留档，连同当时的临时要求。中心思想 / 金句 / 例子可以跨批次保留；大纲和成稿会切到选定版本。',
      body: `<div class="history-list">${items}</div>`,
      wide: true,
      foot: `<button class="btn" data-action="close-modal">关闭</button>`
    });
  }

  function versionSummary(stage, v) {
    if (stage === 'thesis') return v.candidates[0] ? v.candidates[0].text : '3 个候选';
    if (stage === 'quotes') return v.quotes[0] ? `${v.quotes.length} 句 · ${v.quotes[0].text}` : '5 句';
    if (stage === 'outline') return `${v.sections.length} 段 · ${v.sections.map(s => s.title).slice(0, 3).join(' / ')}`;
    if (stage === 'examples') return v.items[0] ? `${v.items.length} 个方向 · ${v.items[0].text}` : '';
    if (stage === 'draft') return `${WS.text.words(v.body)} 字 · ${v.title}`;
    return '';
  }

  function restoreVersion(stage, id) {
    const s = state[stage];
    const v = s && s.versions.find(x => x.id === id);
    if (!v) return;
    s.currentId = id;
    s.hint = v.hint || '';
    if (stage === 'outline') {
      state.outline.selection = mkRef(v, { sections: clone(v.sections) }, null);
    } else if (stage === 'draft') {
      state.draft.selection = mkRef(v, { title: v.title, body: v.body }, null);
    }
    save(true);
    closeModal();
    render();
    toast(stage === 'outline' || stage === 'draft' ? '已恢复该版本' : '已切回该批次 · 当前选用未变');
  }

  function openSnapshots() {
    const list = state.snapshots.length
      ? state.snapshots.map(sn => `<div class="snapshot-item">
          <div class="snapshot-main">
            <div class="snapshot-name">${esc(sn.name)}</div>
            <div class="snapshot-meta">${WS.text.date(sn.at)} · ${esc(sn.meta || '')}</div>
          </div>
          <div class="snapshot-actions">
            <button class="btn btn-ghost btn-sm" data-action="restore-snapshot" data-id="${sn.id}">恢复</button>
            <button class="btn btn-ghost btn-sm" data-action="delete-snapshot" data-id="${sn.id}">删除</button>
          </div>
        </div>`).join('')
      : '<div class="empty-mini">还没有快照。把满意的整版状态存下来，之后随时能回来。</div>';
    openModal({
      title: '定稿快照',
      eyebrow: 'SNAPSHOT',
      desc: '快照保存 8 步的全部选择、版本指针和成稿，和之后的修改互不影响。',
      body: `<div class="snapshot-form">
          <input class="input" id="snapshotName" placeholder="给这一版起个名字，例：温柔版 / 给老板看的版本">
          <button class="btn btn-primary" data-action="save-snapshot">存快照</button>
        </div>
        ${list}`,
      wide: true,
      foot: `<button class="btn" data-action="close-modal">关闭</button>`
    });
  }

  function saveSnapshot() {
    const input = $('#snapshotName');
    const name = (input && input.value.trim()) || `${state.name} · v${state.snapshots.length + 1}`;
    const snapState = clone(state);
    delete snapState.snapshots;
    const g = WS.get.draft(state);
    const meta = g ? `${WS.text.words(g.body)} 字 · ${state.style.value || '未选风格'}` : `${completedCount()}/8 步`;
    state.snapshots.unshift({ id: uid('sn'), name, at: Date.now(), meta, state: snapState });
    if (state.snapshots.length > 12) state.snapshots = state.snapshots.slice(0, 12);
    save(true);
    renderRail();
    openSnapshots();
    toast('快照已保存');
  }

  function restoreSnapshot(id) {
    const sn = state.snapshots.find(x => x.id === id);
    if (!sn) return;
    confirmDialog({
      title: '恢复这个快照？',
      desc: `「${esc(sn.name)}」会替换当前 8 步的全部内容。当前未存快照的修改会丢失。`,
      confirmLabel: '恢复',
      onConfirm: () => {
        const keeps = state.snapshots;
        state = normalizeProject(clone(sn.state));
        state.snapshots = keeps;
        ui.step = state.ui.step || 8;
        ui.renderedStep = null;
        save(true);
        closeModal();
        render();
        toast('已恢复到快照');
      }
    });
  }

  function deleteSnapshot(id) {
    state.snapshots = state.snapshots.filter(x => x.id !== id);
    save(true);
    openSnapshots();
    toast('快照已删除');
  }

  function openExport() {
    const hasDraft = !!WS.get.draft(state);
    openModal({
      title: '导出',
      eyebrow: 'EXPORT',
      desc: '成稿可以带走，项目也可以带走。',
      body: `<div class="export-options">
          <button class="export-option" data-action="export-feishu" ${hasDraft ? '' : 'disabled'}><b>📤 导出到飞书</b><span>直接生成飞书文档，链接自动存回灵感</span></button>
          <button class="export-option" data-action="copy-draft" ${hasDraft ? '' : 'disabled'}><b>复制全文</b><span>标题 + 正文，直接粘到编辑器</span></button>
          <button class="export-option" data-action="download-md" ${hasDraft ? '' : 'disabled'}><b>下载 Markdown</b><span>保留小标题和金句引用</span></button>
          <button class="export-option" data-action="download-txt" ${hasDraft ? '' : 'disabled'}><b>下载纯文本</b><span>去掉标记，适合公众号后台</span></button>
          <button class="export-option" data-action="export-json"><b>导出项目 JSON</b><span>含 8 步全部版本，可换机继续</span></button>
          <button class="export-option" data-action="import-json"><b>导入项目 JSON</b><span>恢复别人的流程或自己的旧项目</span></button>
        </div>
        <p class="export-note">项目文件不包含 API Key。导出的成稿末尾会带一行来源标记，可在正文里自行删除。</p>`,
      foot: `<button class="btn" data-action="close-modal">关闭</button>`
    });
  }

  function openPrompt() {
    const stage = STAGE_KEY[ui.step] || (ui.step === 1 ? 'thesis' : 'outline');
    const p = WS.prompts.build(stage, state);
    ui.promptText = `【SYSTEM】\n${p.system}\n\n【USER】\n${p.user}`;
    const stageName = { thesis: '中心思想', quotes: '金句', outline: '结构', examples: '例子', draft: '成稿' }[stage] || '';
    openDrawer(`<div class="drawer-backdrop" data-action="close-drawer"></div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="注入的上下文">
        <div class="drawer-head">
          <div><div class="label">PROMPT / ${esc(stageName)}</div><h3>注入的上下文</h3></div>
          <button class="drawer-close" data-action="close-drawer" aria-label="关闭">✕</button>
        </div>
        <div class="drawer-body">
          <p class="drawer-note">${settings.mode === 'demo'
            ? '演示模式下，这段提示词只做展示，不会发送。接入模型后，它会原样送出。'
            : '这是本次真实发送给模型的提示词。'}</p>
          <div class="prompt-block"><div class="prompt-label">SYSTEM</div><pre>${esc(p.system)}</pre></div>
          <div class="prompt-block"><div class="prompt-label">USER</div><pre>${esc(p.user)}</pre></div>
        </div>
        <div class="drawer-foot">
          <button class="btn btn-outline" data-action="copy-prompt">复制这套提示词</button>
          <button class="btn" data-action="close-drawer">关闭</button>
        </div>
      </aside>`);
  }

  function editThesis(id) {
    const v = WS.get.version(state, 'thesis');
    if (!v) return;
    const c = v.candidates.find(x => x.id === id);
    if (!c) return;
    openModal({
      title: '修改中心思想',
      eyebrow: 'EDIT',
      desc: '只会改这一句，不会重新生成整组。',
      body: `<div class="form-row"><textarea class="textarea" id="editText" style="min-height:130px">${esc(c.text)}</textarea></div>`,
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="save-thesis-edit" data-id="${id}">保存</button>`
    });
  }

  function editQuote(id) {
    const v = WS.get.version(state, 'quotes');
    if (!v) return;
    const q = v.quotes.find(x => x.id === id);
    if (!q) return;
    openModal({
      title: '修改金句',
      eyebrow: q.pattern,
      body: `<div class="form-row"><textarea class="textarea" id="editText" style="min-height:100px">${esc(q.text)}</textarea></div>`,
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="save-quote-edit" data-id="${id}">保存</button>`
    });
  }

  function addExample() {
    const v = WS.get.version(state, 'examples');
    if (!v) return;
    openModal({
      title: '加一个自己的例子',
      eyebrow: 'YOUR MATERIAL',
      desc: '自己的素材永远比 AI 编的更有说服力。',
      body: `<div class="form-grid">
          <div class="form-row"><label>类型</label><select class="select" id="exKind">${['个人经历', '社会观察', '历史典故', '数据', '反例'].map(k => `<option>${k}</option>`).join('')}</select></div>
          <div class="form-row"><label>用在哪</label><input class="input" id="exUse" placeholder="例：第 3 段 · 做反例"></div>
        </div>
        <div class="form-row"><label>一句话素材</label><textarea class="textarea" id="exText" placeholder="例：前同事小周每天准点走，两年后跳去了更好的平台"></textarea></div>`,
      foot: `<button class="btn" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="save-example">加入并勾选</button>`
    });
  }

  function saveExample() {
    const v = WS.get.version(state, 'examples');
    if (!v) return;
    const text = (($('#exText') || {}).value || '').trim();
    if (!text) { toast('先写一句话素材'); return; }
    const item = {
      id: uid('e'),
      kind: ($('#exKind') || {}).value || '个人经历',
      text,
      use: (($('#exUse') || {}).value || '').trim()
    };
    v.items.push(item);
    state.examples.selection = state.examples.selection || [];
    state.examples.selection.push(mkRef(v, item, item.id));
    save(true);
    closeModal();
    render();
    toast('已加入素材并勾选');
  }

  /* ------------------------------------------------------------------ */
  /* sample / reset                                                      */
  /* ------------------------------------------------------------------ */
  function stampDeps() {
    GEN_STAGES.forEach(k => {
      const v = WS.get.version(state, k);
      if (v) v.deps = depsFor(k);
    });
  }

  function loadSample(silent) {
    state = normalizeProject(WS.sampleProject());
    ui.step = 1;
    ui.renderedStep = null;
    stampDeps();
    save(true);
    closeModal();
    render();
    if (!silent) toast('示例已载入 · 可以按步骤重跑一遍');
  }

  function requestSample() {
    if (!hasContent()) { loadSample(); return; }
    confirmDialog({
      title: '载入示例？',
      desc: '当前项目会被示例替换。建议先存一个快照，或导出项目 JSON。',
      confirmLabel: '载入示例',
      danger: true,
      onConfirm: () => loadSample()
    });
  }

  function newProject() {
    confirmDialog({
      title: '新建空白项目？',
      desc: '当前项目的 8 步内容会被清空。可以先存快照。',
      confirmLabel: '新建',
      danger: true,
      onConfirm: () => {
        state = blankProject();
        ui.step = 1;
        ui.renderedStep = null;
        save(true);
        closeModal();
        render();
        toast('已新建空白项目');
      }
    });
  }

  function resetData() {
    confirmDialog({
      title: '清空全部本地数据？',
      desc: '项目、快照、API 设置都会被删除，无法恢复。',
      confirmLabel: '全部清空',
      danger: true,
      onConfirm: () => {
        try { localStorage.removeItem(LS_PROJECT); localStorage.removeItem(LS_SETTINGS); } catch (e) { /* ignore */ }
        settings = loadSettings();
        state = blankProject();
        ui.step = 1;
        ui.renderedStep = null;
        closeModal();
        render();
        toast('已清空');
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* event handlers                                                      */
  /* ------------------------------------------------------------------ */
  function onClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target || target.disabled) return;
    const action = target.dataset.action;
    if (!action || action === 'noop') return;

    switch (action) {
      case 'goto': go(+target.dataset.step); break;
      case 'prev': go(ui.step - 1); break;
      case 'next': go(ui.step + 1); break;
      case 'set-type':
        state.idea.type = target.dataset.type;
        saveSoon();
        render();
        break;
      case 'set-genre':
        state.genre.value = target.dataset.id;
        saveSoon();
        render();
        break;
      case 'set-style':
        state.style.value = target.dataset.id;
        saveSoon();
        render();
        break;
      case 'set-intensity':
        state.style.intensity = +target.dataset.value;
        saveSoon();
        render();
        break;
      case 'select-thesis': selectThesis(target.dataset.id); break;
      case 'toggle-quote': toggleQuote(target.dataset.id); break;
      case 'toggle-example': toggleExample(target.dataset.id); break;
      case 'toggle-star': toggleStar(target.dataset.stage, target.dataset.version, target.dataset.item || null); break;
      case 'open-star-pool': openStarPool(target.dataset.stage); break;
      case 'use-star': useStar(target.dataset.stage, target.dataset.id); break;
      case 'unstar': unstar(target.dataset.stage, target.dataset.id); break;
      case 'remove-selection': removeSelection(target.dataset.stage, +target.dataset.index || 0); break;
      case 'outline-up': moveSection(target.dataset.id, -1); break;
      case 'outline-down': moveSection(target.dataset.id, 1); break;
      case 'outline-del': delSection(target.dataset.id); break;
      case 'outline-add': addSection(); break;
      case 'start-thesis':
        if (!hasIdea()) { toast('先写下一句立意'); break; }
        go(2);
        generate('thesis');
        break;
      case 'gen-thesis': generate('thesis'); break;
      case 'gen-quotes': generate('quotes'); break;
      case 'gen-outline': generate('outline'); break;
      case 'gen-examples': generate('examples'); break;
      case 'start-outline':
        if (!state.style.value) { toast('先选一个风格'); break; }
        go(6);
        generate('outline');
        break;
      case 'start-draft':
        if (!WS.get.examples(state).length) { toast('至少选 1 个例子'); break; }
        go(8);
        generate('draft');
        break;
      case 'gen-draft': generate('draft'); break;
      case 'regen': generate(target.dataset.stage); break;
      case 'copy-draft': copyDraft(); break;
      case 'save-draft-version': saveDraftVersion(); break;
      case 'download-md': downloadDraft('md'); closeModal(); break;
      case 'download-txt': downloadDraft('txt'); closeModal(); break;
      case 'draft-mode':
        ui.draftMode = target.dataset.mode;
        renderMain();
        break;
      case 'open-history': openHistory(target.dataset.stage); break;
      case 'restore-version': restoreVersion(target.dataset.stage, target.dataset.id); break;
      case 'open-brief': openBrief(); break;
      case 'save-brief': saveBrief(); break;
      case 'open-settings': openSettings(); break;
      case 'save-settings': saveSettingsFromModal(); break;
      case 'test-api': testApi(); break;
      case 'set-mode': {
        $$('.inline-toggle .choice').forEach(b => b.classList.toggle('is-active', b === target));
        const fields = $('#apiFields');
        if (fields) fields.hidden = target.dataset.mode !== 'api';
        break;
      }
      case 'open-snapshots': openSnapshots(); break;
      case 'save-snapshot': saveSnapshot(); break;
      case 'restore-snapshot': restoreSnapshot(target.dataset.id); break;
      case 'delete-snapshot': deleteSnapshot(target.dataset.id); break;
      case 'open-export': openExport(); break;
      case 'export-json': exportProject(); closeModal(); break;
      case 'export-feishu': exportToFeishu(); break;
      case 'import-json': importProject(); break;
      case 'copy-prompt': copyText(ui.promptText, '提示词已复制'); break;
      case 'open-prompt': openPrompt(); break;
      case 'close-drawer': closeDrawer(); break;
      case 'close-modal': closeModal(); break;
      case 'confirm-action': {
        const cb = ui.confirmCb;
        ui.confirmCb = null;
        closeModal();
        if (cb) cb();
        break;
      }
      case 'edit-thesis': editThesis(target.dataset.id); break;
      case 'edit-quote': editQuote(target.dataset.id); break;
      case 'save-thesis-edit': {
        const v = WS.get.version(state, 'thesis');
        const c = v && v.candidates.find(x => x.id === target.dataset.id);
        const el = $('#editText');
        if (c && el && el.value.trim()) {
          c.text = el.value.trim();
          v.edited = true;
          syncThesisEdits(v, c);
          save(true); closeModal(); render(); toast('已修改');
        }
        break;
      }
      case 'save-quote-edit': {
        const v = WS.get.version(state, 'quotes');
        const q = v && v.quotes.find(x => x.id === target.dataset.id);
        const el = $('#editText');
        if (q && el && el.value.trim()) {
          q.text = el.value.trim();
          v.edited = true;
          syncQuoteEdits(v, q);
          save(true); closeModal(); render(); toast('已修改');
        }
        break;
      }
      case 'add-example': addExample(); break;
      case 'save-example': saveExample(); break;
      case 'load-sample': requestSample(); break;
      case 'new-project': newProject(); break;
      case 'reset-data': resetData(); break;
      case 'toggle-assembly':
        document.body.classList.toggle('show-assembly');
        break;
      case 'toggle-export': openExport(); break;
      default: break;
    }
  }

  function onInput(e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'projectName') {
      state.name = t.value.slice(0, 40);
      saveSoon();
      document.title = (state.name || '未命名文案') + ' · 文案 Studio';
      return;
    }
    if (t.id === 'ideaText') {
      state.idea.text = t.value;
      const c = $('#ideaCount');
      if (c) {
        c.textContent = t.value.length + ' / 240';
        c.classList.toggle('warn', t.value.length > 220);
      }
      saveSoon();
      refreshChromeSoon();
      return;
    }
    if (t.dataset && t.dataset.hint) {
      if (!state[t.dataset.hint]) return;
      state[t.dataset.hint].hint = t.value;
      saveSoon();
      return;
    }
    if (t.id === 'draftTitle') {
      const d = WS.get.draft(state);
      if (d) {
        d.title = t.value;
        syncDraftVersion();
        saveSoon();
        refreshChromeSoon();
      }
      autoGrow(t);
      return;
    }
    if (t.id === 'draftEditor') {
      const d = WS.get.draft(state);
      if (d) {
        d.body = t.value;
        syncDraftVersion();
        const stats = $('#draftStats');
        if (stats) stats.textContent = `${WS.text.words(t.value)} 字 · 约 ${WS.text.readMinutes(t.value)} 分钟`;
        saveSoon();
        refreshChromeSoon();
      }
      autoGrow(t);
      return;
    }
    if (t.dataset && t.dataset.oid && t.dataset.field) {
      const v = WS.get.outline(state);
      if (!v) return;
      const s = v.sections.find(x => x.id === t.dataset.oid);
      if (!s) return;
      s[t.dataset.field] = t.value;
      syncOutlineVersion();
      if (t.dataset.field === 'key') autoGrow(t);
      saveSoon();
      refreshChromeSoon();
      return;
    }
    if (t.id === 'exText' || t.id === 'exUse' || t.id === 'briefAudience' || t.id === 'briefRole' || t.id === 'briefTaboo') {
      // modal fields are read on save
    }
  }

  function refreshChromeSoon() {
    clearTimeout(chromeTimer);
    chromeTimer = setTimeout(() => {
      renderRail();
      renderAssembly();
      renderTopbar();
    }, 320);
  }

  function autoGrow(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(el.scrollHeight, 44) + 'px';
  }

  function onKeydown(e) {
    const isTyping = /INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || '');
    if (e.key === 'Escape') {
      if (drawerRoot.classList.contains('is-open')) { closeDrawer(); return; }
      if (modalRoot.classList.contains('is-open')) { closeModal(); return; }
      document.body.classList.remove('show-assembly');
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (modalRoot.classList.contains('is-open')) {
        const btn = modalRoot.querySelector('.modal-foot .btn-primary');
        if (btn) btn.click();
        return;
      }
      const btn = $('.step-foot .btn-primary');
      if (btn && !btn.disabled) btn.click();
      return;
    }
    if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      go(ui.step + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (!isTyping && (e.key === 'Enter' || e.key === ' ')) {
      const el = document.activeElement;
      if (el && el.getAttribute && el.getAttribute('role') === 'button' && el.dataset.action) {
        e.preventDefault();
        el.click();
      }
    }
  }

  function setTopbarVar() {
    const bar = $('.topbar');
    if (!bar) return;
    document.documentElement.style.setProperty('--topbar-h', bar.offsetHeight + 'px');
  }

  function onWindowResize() {
    if (window.innerWidth > 1180) document.body.classList.remove('show-assembly');
    setTopbarVar();
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */

  // ── 灵感参考面板 ───────────────────────────────────
  function loadIdeaPanel(ideaId) {
    const panel = document.getElementById('ideaPanel');
    const body = document.getElementById('ideaPanelBody');
    if (!panel || !body) return;
    fetch('/api/idea-info?id=' + encodeURIComponent(ideaId))
      .then(r => r.json())
      .then(d => {
        if (!d || !d.ok || !d.data) return;
        const it = d.data;
        const meta = [];
        if (it.status) meta.push('<span>' + esc(it.status) + '</span>');
        if (it.priority) meta.push('<span>' + esc(it.priority) + '优先</span>');
        if (it.domain) meta.push('<span>' + esc(it.domain) + '</span>');
        if (it.kind) meta.push('<span>' + esc(it.kind) + '</span>');
        body.innerHTML =
          '<div class="idea-panel-idea">' + esc(it.idea || '') + '</div>' +
          (meta.length ? '<div class="idea-panel-meta">' + meta.join('') + '</div>' : '') +
          (it.nextAction ? '<div class="idea-panel-next">' + esc(it.nextAction) + '</div>' : '') +
          (it.docUrl ? '<a class="idea-panel-link" href="' + esc(it.docUrl) + '" target="_blank" rel="noreferrer">📄 打开素材文档 ↗</a>' : '');
        panel.hidden = false;
        panel.classList.add('collapsed');
        const tg = document.getElementById('ideaPanelToggle');
        if (tg) {
          tg.textContent = '展开灵感';
          tg.onclick = () => {
            panel.classList.toggle('collapsed');
            tg.textContent = panel.classList.contains('collapsed') ? '展开灵感' : '收起';
          };
        }
        // 如果立意还是空，自动填进第 1 步
        if (it.idea && !state.idea.text) {
          state.idea.text = it.idea;
          try { render(); } catch (e) {}
        }
      })
      .catch(() => {});
  }

  function init() {
    settings = loadSettings();

    // 从 URL 读灵感 id（Studio = 某条灵感的编辑界面）
    const qs = new URLSearchParams(location.search);
    const ideaId = String(qs.get('idea') || '').replace(/[^A-Za-z0-9_\-]/g, '');
    window.__IDEA_ID = ideaId || null;
    // localStorage key 按灵感隔离（不同灵感不串）
    const LS_KEY = ideaId ? (LS_PROJECT + '.' + ideaId) : LS_PROJECT;

    let saved = null;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { saved = null; }
    state = saved ? normalizeProject(saved) : blankProject();

    // 从服务器拉这条灵感的文案数据（按 idea 隔离）
    try {
      const apiUrl = ideaId ? ('/api/studio-project/' + ideaId) : '/api/studio-project';
      fetch(apiUrl).then(r => r.json()).then(d => {
        if (d && d.ok && d.data && typeof d.data === 'object') {
          const srv = d.data;
          let changed = false;
          ['thesis', 'quotes', 'outline', 'examples', 'draft'].forEach(k => {
            const sv = srv[k];
            const lv = state[k];
            const svN = (sv && Array.isArray(sv.versions)) ? sv.versions.length : 0;
            const lvN = (lv && Array.isArray(lv.versions)) ? lv.versions.length : 0;
            if (svN > lvN) { state[k] = sv; changed = true; }
          });
          if (srv.brief && !saved) { state.brief = Object.assign({}, state.brief, srv.brief); changed = true; }
          if (srv.idea && !saved) { state.idea = srv.idea; changed = true; }
          if (srv.genre && !state.genre.value && srv.genre.value) { state.genre = srv.genre; changed = true; }
          if (srv.style && !state.style.value && srv.style.value) { state.style = srv.style; changed = true; }
          if (changed) {
            try { stampDeps(); } catch (e) {}
            try { render(); } catch (e) {}
            try { toast('已从服务器加载这条灵感的文案'); } catch (e) {}
          }
        }
      }).catch(() => {});
    } catch (e) { /* ignore */ }

    const params = new URLSearchParams(location.search);
    const hash = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    if (params.get('demo') === '1') {
      state = normalizeProject(WS.sampleProject());
      stampDeps();
    }
    const stepParam = parseInt(params.get('step') || hash.get('step'), 10);
    if (stepParam >= 1 && stepParam <= 8) {
      ui.step = stepParam;
    } else {
      ui.step = Math.min(8, Math.max(1, state.ui && state.ui.step ? state.ui.step : 1));
    }
    ui.renderedStep = null;

    render();
    if (stepParam >= 1) main.scrollTop = 0;
    setTopbarVar();

    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', onWindowResize);

    const nameInput = $('#projectName');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        state.name = nameInput.value.slice(0, 40);
        saveSoon();
        document.title = (state.name || '未命名文案') + ' · 文案 Studio';
      });
      nameInput.addEventListener('blur', () => {
        if (!nameInput.value.trim()) { nameInput.value = '未命名文案'; state.name = '未命名文案'; saveSoon(); }
      });
    }

    window.__studio = {
      get state() { return state; },
      get settings() { return settings; },
      go,
      render,
      loadSample,
      generate,
      step: () => ui.step
    };

    // 从灵感库跳进来时，加载并显示灵感参考
    if (ideaId) loadIdeaPanel(ideaId);
    window.__ready = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

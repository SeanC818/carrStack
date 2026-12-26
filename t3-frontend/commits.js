(() => {
  const HELPER = "http://127.0.0.1:47321";
  const REFRESH_MS = 5 * 60 * 1000;
  const WEEKS = 26;
  const COLORS = ["#0e4429", "#006d32", "#26a641", "#39d353"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const style = document.createElement("style");
  style.textContent = `
    #t3-contrib{--soft:color-mix(in srgb,currentColor 55%,transparent);flex:none;margin:4px 12px 8px;font-size:11px;color:inherit}
    #t3-contrib .t3c-title{font-size:12px;font-weight:500;margin-bottom:8px}
    #t3-contrib .t3c-grid{display:grid;grid-template-columns:var(--label) repeat(${WEEKS},var(--cell));grid-template-rows:14px repeat(7,var(--cell));gap:var(--gap)}
    #t3-contrib .t3c-day{grid-column:1;font-size:9px;line-height:var(--cell);color:var(--soft)}
    #t3-contrib .t3c-month{grid-row:1;width:0;overflow:visible;font-size:9px;line-height:1;white-space:nowrap;color:var(--soft)}
    #t3-contrib .t3c-cell{width:var(--cell);height:var(--cell);border-radius:2px;background:color-mix(in srgb,currentColor 7%,transparent)}
    #t3-contrib .t3c-cell:hover{box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 45%,transparent)}
    #t3-contrib .t3c-legend{display:flex;align-items:center;justify-content:flex-end;gap:3px;margin-top:8px;font-size:9px;color:var(--soft)}
    #t3-contrib .t3c-legend i{width:9px;height:9px;border-radius:2px;background:color-mix(in srgb,currentColor 7%,transparent)}
    #t3-contrib .t3c-legend span{margin:0 3px}
    #t3-contrib .t3c-msg{color:var(--soft);padding:4px 0}
    #t3-contrib .t3l{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
    #t3-contrib .t3l:empty{display:none}
    #t3-contrib .t3l-row{display:grid;grid-template-columns:16px 1fr 1fr;gap:8px;align-items:center}
    #t3-contrib .t3l-icon{width:16px;height:16px;object-fit:contain}
    #t3-contrib .t3l-mask{background:currentColor;-webkit-mask:var(--icon) center/contain no-repeat;mask:var(--icon) center/contain no-repeat}
    #t3-contrib .t3l-chip{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:4px;height:26px;padding:0 9px;border-radius:7px;overflow:hidden;background:color-mix(in srgb,currentColor 5.5%,transparent);color:inherit;text-decoration:none;font-size:12px;white-space:nowrap}
    #t3-contrib .t3l-chip:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
    #t3-contrib .t3l-label{color:var(--soft)}
    #t3-contrib .t3l-fill{position:absolute;inset:0 auto 0 0;z-index:-1;background:color-mix(in srgb,currentColor 10%,transparent)}
    #t3-contrib .t3l-pace{position:absolute;inset-block:0;width:1px;z-index:-1;background:linear-gradient(currentColor 0 6px,transparent 6px calc(100% - 6px),currentColor calc(100% - 6px));opacity:.5}
    #t3-contrib .t3l-pct{font-weight:500;font-variant-numeric:tabular-nums}
    #t3-contrib .t3l-chip[data-low] .t3l-pct{color:#f87171}
    section[aria-label="Usage limits"]{display:none!important}
  `;
  document.head.appendChild(style);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const panel = el("section");
  panel.id = "t3-contrib";
  const limitsBox = el("div", "t3l");
  const body = el("div");
  panel.append(limitsBox, body);

  let data = null;

  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const levelOf = (count, max) => (count ? Math.min(3, Math.floor(((count - 1) / Math.max(max, 1)) * 4)) : -1);

  const render = () => {
    if (!data) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - start.getDay() - (WEEKS - 1) * 7);
    const max = Math.max(1, ...Object.values(data.days));
    const todayKey = dayKey(today);

    const grid = el("div", "t3c-grid");
    [[1, "Mon"], [3, "Wed"], [5, "Fri"]].forEach(([dow, text]) => {
      const label = el("span", "t3c-day", text);
      label.style.gridRow = String(dow + 2);
      grid.append(label);
    });

    let total = 0;
    let lastLabelWeek = -4;
    let lastMonth = -1;
    for (let week = 0; week < WEEKS; week++) {
      for (let dow = 0; dow < 7; dow++) {
        const date = new Date(start);
        date.setDate(start.getDate() + week * 7 + dow);
        const cell = el("div", "t3c-cell");
        cell.style.gridColumn = String(week + 2);
        cell.style.gridRow = String(dow + 2);
        if (date > today) {
          cell.style.visibility = "hidden";
        } else {
          const key = dayKey(date);
          const count = data.days[key] ?? 0;
          total += count;
          const level = levelOf(count, max);
          if (level >= 0) {
            cell.style.background = COLORS[level];
            cell.dataset.l = String(level);
          }
          if (key === todayKey) cell.dataset.today = "";
          cell.title = `${count || "No"} contribution${count === 1 ? "" : "s"} on ${MONTHS[date.getMonth()]} ${date.getDate()}`;
        }
        grid.append(cell);
        if (dow === 0 && date.getMonth() !== lastMonth) {
          lastMonth = date.getMonth();
          if (week - lastLabelWeek >= 3 && week < WEEKS - 2) {
            const label = el("span", "t3c-month", MONTHS[lastMonth]);
            label.style.gridColumn = `${week + 2} / span 3`;
            grid.append(label);
            lastLabelWeek = week;
          }
        }
      }
    }

    const title = el("div", "t3c-title", `${total.toLocaleString()} contributions in the last 6 months`);
    title.title = `${data.repos} repositories`;

    const legend = el("div", "t3c-legend");
    legend.append(el("span", "", "Less"), el("i"));
    COLORS.forEach((color) => {
      const i = el("i");
      i.style.background = color;
      legend.append(i);
    });
    legend.append(el("span", "", "More"));

    body.replaceChildren(title, grid, legend);
    fit();
  };

  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    const width = panel.clientWidth;
    if (!width) return;
    const label = Math.round(22 * dpr);
    const gap = Math.max(2, Math.round(3 * dpr));
    const cell = Math.max(4, Math.floor((width * dpr - label - gap * WEEKS) / WEEKS));
    panel.style.setProperty("--label", `${label / dpr}px`);
    panel.style.setProperty("--gap", `${gap / dpr}px`);
    panel.style.setProperty("--cell", `${cell / dpr}px`);
  };
  new ResizeObserver(fit).observe(panel);
  window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener("change", fit);

  const ICONS = { claudeAgent: "/icons/claudeAgent.svg", codex: "/icons/codex.svg", antigravity: "/icons/antigravity.png" };
  const MASKED = new Set(["codex"]);
  const ORDER = ["claudeAgent", "codex", "antigravity"];

  const until = (iso) => {
    const ms = Date.parse(iso) - Date.now();
    if (!Number.isFinite(ms) || ms <= 0) return "now";
    const mins = Math.round(ms / 60000);
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    return hours < 24 ? `${hours}h ${mins % 60}m` : `${Math.floor(hours / 24)}d ${hours % 24}h`;
  };

  const chip = (win, fallback) => {
    const link = el("a", "t3l-chip");
    link.href = "/#/usage";
    if (!win) {
      link.append(el("span", "t3l-label", fallback), el("span", "t3l-pct", "–"));
      return link;
    }
    const left = Math.max(0, Math.min(100, Math.round(100 - (win.usedPercent ?? 0))));
    const fill = el("span", "t3l-fill");
    fill.style.width = `${left}%`;
    link.append(fill);
    const duration = (win.windowDurationMins ?? 0) * 60000;
    const resets = Date.parse(win.resetsAt);
    if (duration && Number.isFinite(resets)) {
      const pace = Math.max(0, Math.min(100, ((resets - Date.now()) / duration) * 100));
      const tick = el("span", "t3l-pace");
      tick.style.left = `clamp(3px, ${pace}%, calc(100% - 4px))`;
      link.append(tick);
    }
    if (left <= 10) link.dataset.low = "";
    link.append(el("span", "t3l-label", win.label ?? fallback), el("span", "t3l-pct", `${left}%`));
    link.title = `${win.label ?? fallback}: ${left}% left${win.resetsAt ? ` · resets in ${until(win.resetsAt)}` : ""}`;
    return link;
  };

  const renderLimits = () => {
    const providers = [...(window.__t3Limits?.values() ?? [])]
      .filter((p) => p.enabled && p.installed && p.windows.length)
      .sort((a, b) => (ORDER.indexOf(a.driver) + 1 || 99) - (ORDER.indexOf(b.driver) + 1 || 99));
    limitsBox.replaceChildren(
      ...providers.map((p) => {
        const row = el("div", "t3l-row");
        row.title = p.displayName;
        const src = ICONS[p.driver];
        let icon;
        if (src && MASKED.has(p.driver)) {
          icon = el("span", "t3l-icon t3l-mask");
          icon.style.setProperty("--icon", `url("${src}")`);
        } else if (src) {
          icon = el("img", "t3l-icon");
          icon.src = src;
          icon.alt = p.displayName;
        } else {
          icon = el("span", "t3l-icon", p.displayName.slice(0, 1));
        }
        const session = p.windows.find((w) => w.kind === "session") ?? p.windows[0];
        const weekly = p.windows.find((w) => w.kind === "weekly") ?? p.windows.find((w) => w !== session);
        row.append(icon, chip(session, "Session"), chip(weekly, "Weekly"));
        return row;
      }),
    );
  };

  window.addEventListener("t3-limits", renderLimits);
  setInterval(renderLimits, 60000);
  renderLimits();

  const message = (text) => body.replaceChildren(el("div", "t3c-msg", text));

  const refresh = async (force = false) => {
    try {
      const res = await fetch(`${HELPER}/contributions${force ? "?refresh=1" : ""}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      data = await res.json();
      render();
    } catch {
      if (!data) message("Contributions helper not running");
    }
  };

  const mount = () => {
    const inner = document.querySelector('[data-slot="sidebar-inner"]');
    if (!inner) return;
    const footer = inner.querySelector('[data-slot="sidebar-footer"]');
    if (footer) {
      if (panel.nextElementSibling !== footer) footer.before(panel);
    } else if (panel.parentElement !== inner) {
      inner.appendChild(panel);
    }
  };

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      mount();
    }, 250);
  }).observe(document.body, { childList: true, subtree: true });

  message("Loading…");
  mount();
  window.addEventListener("focus", () => refresh());
  setInterval(() => refresh(), REFRESH_MS);
  refresh();
})();

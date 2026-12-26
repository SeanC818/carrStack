(() => {
  const Native = window.WebSocket;
  const PART = 30;
  const BASE_ID = 1900000000;
  const providers = new Map();
  window.__t3Limits = providers;
  let nextId = BASE_ID;

  const isLocal = (url) => {
    try {
      const parsed = new URL(String(url), location.href);
      return /^(127\.0\.0\.1|localhost|\[::1\])$/.test(parsed.hostname) && parsed.pathname === "/ws";
    } catch {
      return false;
    }
  };

  const collect = (value) => {
    let changed = false;
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== "object") return;
      if (typeof node.instanceId === "string") {
        const previous = providers.get(node.instanceId);
        const windows = Array.isArray(node.usageLimits?.windows) ? node.usageLimits.windows : previous?.windows;
        if (windows) {
          providers.set(node.instanceId, {
            instanceId: node.instanceId,
            driver: node.driver ?? previous?.driver ?? node.instanceId,
            displayName: node.displayName ?? previous?.displayName ?? node.instanceId,
            enabled: node.enabled ?? previous?.enabled ?? true,
            installed: node.installed ?? previous?.installed ?? true,
            windows,
          });
          changed = true;
        }
      }
      for (const key in node) if (key !== "models" && key !== "skills" && key !== "slashCommands") walk(node[key]);
    };
    walk(value);
    if (changed) window.dispatchEvent(new Event("t3-limits"));
  };

  class TappedWebSocket extends Native {
    constructor(url, protocols) {
      super(url, protocols);
      if (!isLocal(url)) return;
      const id = nextId++;
      const prefixes = [`{"_tag":"Chunk","requestId":${id},`, `{"_tag":"Exit","requestId":${id},`];
      let owner = null;
      let buffer = "";

      this.addEventListener("open", () => {
        super.send(
          JSON.stringify({
            _tag: "Request",
            id,
            tag: "subscribeServerConfig",
            payload: {
              omitKeybindings: true,
              usageLimitsCommand: true,
              workspaceSnapshotsOnDemand: true,
              providerCatalogsOnDemand: true,
              providerStatusDeltas: true,
              checkStampDeltas: true,
            },
            headers: [],
          }),
        );
      });

      this.addEventListener("message", (event) => {
        if (typeof event.data !== "string") return;
        const isPart = event.data.charCodeAt(0) === PART;
        const text = isPart ? event.data.slice(1) : event.data;
        if (owner === null) owner = prefixes.some((prefix) => text.startsWith(prefix)) ? "tap" : "app";
        if (owner === "app") {
          if (!isPart) owner = null;
          return;
        }
        event.stopImmediatePropagation();
        buffer += text;
        if (isPart) return;
        const frame = buffer;
        buffer = "";
        owner = null;
        try {
          const message = JSON.parse(frame);
          if (message._tag === "Chunk") super.send(JSON.stringify({ _tag: "Ack", requestId: id }));
          collect(message);
        } catch {}
      });
    }
  }

  window.WebSocket = TappedWebSocket;
})();

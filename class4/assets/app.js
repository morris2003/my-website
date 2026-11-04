(() => {
  "use strict";

  // ---- 複製 prompt ----
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      // file:// 或舊瀏覽器沒有 Clipboard API 時，改用暫存 textarea
      const area = document.createElement("textarea");
      area.value = text; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }
  document.addEventListener("click", async (event) => {
    const button = event.target.closest(".copy-btn");
    if (!button) return;
    const text = button.closest(".prompt-card")?.querySelector("code")?.textContent || "";
    const ok = await copyText(text);
    button.textContent = ok ? "已複製" : "請手動選取";
    button.classList.toggle("copied", ok);
    clearTimeout(button._timer);
    button._timer = setTimeout(() => { button.textContent = "複製"; button.classList.remove("copied"); }, 1600);
  });

  // ---- 截圖放大：符合視窗、滾輪／按鈕縮放、拖曳移動、雙擊切換、雙指縮放 ----
  const box = document.querySelector(".lightbox");
  const stage = box.querySelector(".lightbox-stage");
  const boxImg = stage.querySelector("img");
  const boxCap = box.querySelector(".lightbox-caption");
  const closeBtn = box.querySelector(".lightbox-close");
  let lastFocus = null;
  let fit = 1, scale = 1, tx = 0, ty = 0;
  const MAX = 6;
  function apply() { boxImg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; }
  function computeFit() {
    const w = boxImg.naturalWidth || 1, h = boxImg.naturalHeight || 1;
    fit = Math.min(stage.clientWidth / w, stage.clientHeight / h);
  }
  function reset() { computeFit(); scale = fit; tx = (stage.clientWidth - boxImg.naturalWidth * scale) / 2; ty = (stage.clientHeight - boxImg.naturalHeight * scale) / 2; apply(); }
  function zoomAt(factor, cx, cy) {
    const next = Math.min(Math.max(scale * factor, fit * 0.5), Math.max(MAX, fit * 2));
    const k = next / scale;
    tx = cx - (cx - tx) * k; ty = cy - (cy - ty) * k; scale = next; apply();
  }
  function center() { return [stage.clientWidth / 2, stage.clientHeight / 2]; }
  function openBox(trigger) {
    lastFocus = trigger;
    const img = trigger.querySelector("img");
    boxImg.src = img.src;
    boxImg.alt = img.alt || "";
    boxCap.textContent = trigger.dataset.caption || "";
    box.hidden = false;
    document.body.style.overflow = "hidden";
    if (boxImg.complete) reset(); else boxImg.onload = reset;
    closeBtn.focus();
  }
  function closeBox() {
    box.hidden = true;
    boxImg.removeAttribute("src");
    document.body.style.overflow = "";
    lastFocus?.focus();
  }
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".shot-link");
    if (!trigger) return;
    event.preventDefault();
    openBox(trigger);
  });
  box.addEventListener("click", (event) => {
    if (event.target === box || event.target === stage || event.target.closest(".lightbox-close")) { closeBox(); return; }
    const tool = event.target.closest("[data-zoom]");
    if (!tool) return;
    const mode = tool.dataset.zoom;
    if (mode === "fit") reset(); else zoomAt(mode === "in" ? 1.4 : 1 / 1.4, ...center());
  });
  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    const r = stage.getBoundingClientRect();
    zoomAt(event.deltaY < 0 ? 1.15 : 1 / 1.15, event.clientX - r.left, event.clientY - r.top);
  }, { passive: false });
  stage.addEventListener("dblclick", (event) => {
    const r = stage.getBoundingClientRect();
    if (scale > fit * 1.05) reset(); else zoomAt(2.2, event.clientX - r.left, event.clientY - r.top);
  });
  // 拖曳與雙指縮放（Pointer Events，滑鼠與觸控共用）
  const pointers = new Map();
  let pinchDist = 0;
  stage.addEventListener("pointerdown", (event) => {
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    const prev = pointers.get(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 1) {
      tx += event.clientX - prev[0]; ty += event.clientY - prev[1]; apply();
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = stage.getBoundingClientRect();
      if (pinchDist) zoomAt(dist / pinchDist, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      pinchDist = dist;
    }
  });
  function endPointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (!pointers.size) stage.classList.remove("dragging");
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  window.addEventListener("resize", () => { if (!box.hidden) reset(); });
  document.addEventListener("keydown", (event) => {
    if (box.hidden) return;
    if (event.key === "+" || event.key === "=") zoomAt(1.4, ...center());
    else if (event.key === "-") zoomAt(1 / 1.4, ...center());
    else if (event.key === "0") reset();
  });

  // ---- 手機版目錄 ----
  const toc = document.querySelector("#toc");
  const toggle = document.querySelector(".menu-toggle");
  function setToc(open) {
    toc.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "關閉課程目錄" : "開啟課程目錄");
  }
  toggle.addEventListener("click", () => setToc(!toc.classList.contains("open")));
  toc.addEventListener("click", (event) => { if (event.target.closest("a")) setToc(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!box.hidden) closeBox(); else setToc(false);
  });

  // ---- 目前章節高亮 ----
  const links = new Map([...toc.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove("active"));
        links.get(entry.target.id)?.classList.add("active");
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".lesson-section").forEach((section) => observer.observe(section));
  }

  // ---- 驗收清單：勾選只存在這個瀏覽器 ----
  const KEY = "lesson4-checks";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { saved = {}; }
  const boxes = [...document.querySelectorAll(".checklist input")];
  boxes.forEach((input) => { input.checked = Boolean(saved[input.dataset.key]); });
  function persist() {
    const data = Object.fromEntries(boxes.map((input) => [input.dataset.key, input.checked]));
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 無痕模式等情況下不儲存 */ }
  }
  boxes.forEach((input) => input.addEventListener("change", persist));
  // 每個清單的「清除勾選」只清自己那一組
  document.querySelectorAll(".reset-checks").forEach((btn) => btn.addEventListener("click", () => {
    btn.closest(".block").querySelectorAll(".checklist input").forEach((input) => { input.checked = false; });
    persist();
  }));
})();

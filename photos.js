// Hero photo stack: drag or toss either photo; a click (or Enter) sends the top photo to the back.
(() => {
  const stack = document.querySelector(".photos");
  if (!stack) return;
  const hero = stack.closest(".hero");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = [...stack.querySelectorAll(".photo")].map((el, i) => ({
    el, x: 0, y: 0, vx: 0, vy: 0, rot: i ? 3 : -6, dx: i ? 0 : -22, dy: i ? 0 : 14,
  }));
  let z = cards.length;
  cards.forEach((c, i) => { c.el.style.zIndex = i + 1; draw(c); });

  function draw(c, lift = 0) {
    c.el.style.transform =
      `translate(${c.x + c.dx}px, ${c.y + c.dy}px) rotate(${c.rot}deg) scale(${1 + lift})`;
  }

  // Keep a card inside the hero band so it can't be lost off screen.
  function clamp(c) {
    const h = hero.getBoundingClientRect();
    const r = c.el.getBoundingClientRect();
    let hit = false;
    if (r.left < h.left) { c.x += h.left - r.left; c.vx = Math.abs(c.vx) * 0.5; hit = true; }
    if (r.right > h.right) { c.x -= r.right - h.right; c.vx = -Math.abs(c.vx) * 0.5; hit = true; }
    if (r.top < h.top) { c.y += h.top - r.top; c.vy = Math.abs(c.vy) * 0.5; hit = true; }
    if (r.bottom > h.bottom) { c.y -= r.bottom - h.bottom; c.vy = -Math.abs(c.vy) * 0.5; hit = true; }
    return hit;
  }

  function top() { return cards.reduce((a, b) => (+a.el.style.zIndex > +b.el.style.zIndex ? a : b)); }

  // Send the top photo behind the other with a quick slide out and back.
  function swap() {
    const c = top();
    const fig = c.el.firstElementChild;
    const back = () => { c.el.style.zIndex = Math.min(...cards.map((k) => +k.el.style.zIndex)) - 1; };
    if (calm || !fig.animate) { back(); return; }
    fig.animate(
      [{ transform: "none" }, { transform: "translate(70%, -6%) rotate(8deg)" }],
      { duration: 180, easing: "ease-out" },
    ).onfinish = () => {
      back();
      fig.animate(
        [{ transform: "translate(70%, -6%) rotate(8deg)" }, { transform: "none" }],
        { duration: 220, easing: "ease-in-out" },
      );
    };
  }

  cards.forEach((c) => {
    let start, last, moved, raf;
    c.el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      cancelAnimationFrame(raf);
      c.el.setPointerCapture(e.pointerId);
      c.el.classList.add("dragging");
      start = { px: e.clientX, py: e.clientY, x: c.x, y: c.y };
      last = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }];
      moved = false;
      draw(c, 0.03);
    });
    c.el.addEventListener("pointermove", (e) => {
      if (!start) return;
      const mx = e.clientX - start.px, my = e.clientY - start.py;
      if (!moved && Math.hypot(mx, my) > 5) { moved = true; c.el.style.zIndex = ++z; }
      c.x = start.x + mx; c.y = start.y + my;
      last.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
      if (last.length > 5) last.shift();
      clamp(c);
      draw(c, 0.03);
    });
    const end = (e) => {
      if (!start) return;
      start = null;
      c.el.classList.remove("dragging");
      draw(c);
      if (!moved) { swap(); return; }
      if (calm) return;
      const a = last[0], b = last[last.length - 1];
      const dt = Math.max(b.t - a.t, 1);
      c.vx = ((b.x - a.x) / dt) * 16; c.vy = ((b.y - a.y) / dt) * 16;
      const spin = c.vx * 0.15;
      const step = () => {
        c.vx *= 0.92; c.vy *= 0.92;
        c.x += c.vx; c.y += c.vy;
        c.rot = Math.max(-15, Math.min(15, c.rot + spin * Math.hypot(c.vx, c.vy) / 60));
        clamp(c);
        draw(c);
        if (Math.hypot(c.vx, c.vy) > 0.3) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    c.el.addEventListener("pointerup", end);
    c.el.addEventListener("pointercancel", end);
  });

  stack.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swap(); }
  });
  addEventListener("resize", () => cards.forEach((c) => { clamp(c); draw(c); }));
})();

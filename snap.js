const page = document.querySelector(".snap");
if (page) {
  document.body.classList.add("js");
  const panels = [...page.querySelectorAll(".panel")];
  const dots = [...document.querySelectorAll("[data-dot]")];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeId = panels[0] ? panels[0].id : "";

  const setActive = (id) => {
    activeId = id;
    dots.forEach((dot) => {
      if (dot.dataset.dot === id) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  };

  const visibleHeight = (panel) => {
    const rect = panel.getBoundingClientRect();
    return Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  };

  const syncActive = () => {
    let best = panels[0];
    let bestVisible = -1;
    panels.forEach((panel) => {
      const visible = visibleHeight(panel);
      if (visible > bestVisible) {
        best = panel;
        bestVisible = visible;
      }
    });
    if (best) setActive(best.id);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRect.height > 48) {
          entry.target.classList.add("is-in");
        }
      });
      syncActive();
    }, { threshold: [0, 0.15, 0.35, 0.55, 0.75, 1] });
    panels.forEach((panel) => observer.observe(panel));
  } else {
    panels.forEach((panel) => panel.classList.add("is-in"));
  }

  if (reduce) panels.forEach((panel) => panel.classList.add("is-in"));

  window.addEventListener("scroll", syncActive, { passive: true });
  syncActive();

  window.addEventListener("keydown", (event) => {
    if (document.querySelector(".film[open]")) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const current = Math.max(0, panels.findIndex((panel) => panel.id === activeId));
    const panel = panels[current];
    const rect = panel.getBoundingClientRect();
    let next = current;
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      if (rect.bottom > window.innerHeight + 2) return;
      next = Math.min(panels.length - 1, current + 1);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      if (rect.top < -2) return;
      next = Math.max(0, current - 1);
    } else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = panels.length - 1;
    else return;
    event.preventDefault();
    panels[next].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}

const film = document.querySelector(".film");
const watch = document.querySelector(".film-link");
if (watch && film?.showModal) {
  const player = film.querySelector("video");
  watch.setAttribute("aria-haspopup", "dialog");
  watch.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    film.showModal();
    player.src = watch.href;
    player.play().catch(() => { /* Native controls remain available. */ });
  });
  film.addEventListener("click", (event) => {
    if (event.target === film) film.close();
  });
  film.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  });
  player.addEventListener("error", () => {
    if (film.open && player.hasAttribute("src")) {
      film.close();
      window.location.assign(watch.href);
    }
  });
}

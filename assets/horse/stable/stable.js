(() => {
  const script = document.currentScript;
  const asset = name => new URL(name, script.src).href;
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = asset("stable.css");
  document.head.append(css);

  const panels = document.querySelector(".horse-state-grid");
  const log = document.getElementById("divLog");
  if (log && panels) log.after(panels);

  const run = new Audio(asset("run.wav"));
  const pet = new Audio(asset("pet.wav"));
  run.loop = true;
  run.volume = 0.32;
  pet.volume = 0.55;
  const track = document.getElementById("gallopTrack");
  function syncRun() {
    if (track.classList.contains("running") && !document.hidden) {
      if (run.paused) run.play().catch(() => {});
    } else if (!run.paused) {
      run.pause();
      run.currentTime = 0;
    }
  }
  if (track) {
    new MutationObserver(syncRun).observe(track, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", syncRun);
  }

  const scene = document.querySelector("header svg.stable-scene");
  const outline = scene?.querySelector("#horseOriginal path");
  if (outline) {
    const target = outline.cloneNode(false);
    target.setAttribute("class", "pet-target");
    target.setAttribute("fill", "transparent");
    target.setAttribute("role", "button");
    target.setAttribute("aria-label", "Pet the horse");
    target.setAttribute("tabindex", "0");
    scene.setAttribute("role", "group");
    scene.append(target);
    function neigh() {
      pet.currentTime = 0;
      pet.play().catch(() => {});
    }
    target.addEventListener("click", neigh);
    target.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!event.repeat) neigh();
      }
    });
  }
})();


/* hOrSe Layout C */
(() => {
    const main = document.getElementById("divMain");
    const panels = document.querySelector(".horse-state-grid");
    const storage = document.querySelectorAll("#divSystemState > details.horse-storage");
    if (!main || !panels || storage.length !== 2) return;

    const cards = Array.from(panels.children);
    const displays = ["cpuDisplay", "pcbDisplay", "processQueueDisplay"];
    if (!displays.every(id => cards.some(card => card.querySelector("#" + id)))) return;

    // Move the existing elements so the OS keeps updating the same displays.
    for (const id of displays) {
        const card = cards.find(item => item.querySelector("#" + id));
        card.style.gridArea = id;
        main.append(card);
    }

    for (const details of storage) {
        details.style.gridArea = details.querySelector("#memoryDisplay") ? "memory" : "disk";
        main.append(details);
    }

    panels.remove();
    const oldContainer = document.getElementById("divSystemState");
    if (oldContainer && !oldContainer.children.length) oldContainer.hidden = true;
    main.classList.add("horse-layout-c");
})();

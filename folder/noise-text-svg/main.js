// Split into spans exactly like their structure, keep aria-label as the real text
function split(el) {
  const text = el.dataset.text;
  el.setAttribute("aria-label", text);
  el.innerHTML =
    `<span class="split-line-mask --line-mask" aria-hidden="true"><span class="split-line --line" aria-hidden="true">` +
    [...text].map((ch, i) =>
      `<span class="split-char --char" aria-hidden="true" style="animation-delay:${i * 45}ms">${ch}</span>`
    ).join("") +
    `</span></span>`;
}

const heads = document.querySelectorAll(".case-name");
heads.forEach(split);

const filters = {
  sm: document.getElementById("text-distort-sm"),
  md: document.getElementById("text-distort-md"),
  lg: document.getElementById("text-distort-lg"),
};

// global override: slider drives every filter's fine-grain pass
const scale = document.getElementById("scale");
const freq = document.getElementById("freq");
const blur = document.getElementById("blur");

function tune() {
  for (const id in filters) {
    const f = filters[id];
    const maps = f.querySelectorAll("feDisplacementMap");
    const base = id === "sm" ? 1 : id === "md" ? 2 : 3;
    maps[0].setAttribute("scale", scale.value * base / 3);
    maps[1]?.setAttribute("scale", scale.value / 2);
    if (maps[1]) {
      const t = maps[1].previousElementSibling;
      const v = freq.value;
      t.setAttribute("baseFrequency", v);
      const a = t.querySelector("animate"); // keep SMIL values in sync
      if (a) a.setAttribute("values", `${v};${(+v * 1.15).toFixed(2)};${v}`);
    }
    f.querySelector("feGaussianBlur").setAttribute("stdDeviation", blur.value);
  }
  document.getElementById("scaleOut").value = scale.value;
  document.getElementById("freqOut").value = freq.value;
  document.getElementById("blurOut").value = blur.value;
}
scale.addEventListener("input", tune);
freq.addEventListener("input", tune);
blur.addEventListener("input", tune);

document.getElementById("segs").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  document.querySelectorAll("#segs button").forEach(x => x.classList.toggle("on", x === b));
  heads.forEach(h => {
    h.style.setProperty("--filter-size",
      b.dataset.f === "none" ? "none" : `var(--text-distort-${h.dataset.filter || b.dataset.f})`);
  });
});

document.getElementById("crawl").addEventListener("change", e => {
  document.querySelectorAll("animate.crawl").forEach(a => {
    e.target.checked ? a.beginElement?.() : a.endElement?.();
  });
});

document.getElementById("replay").addEventListener("click", () => {
  heads.forEach(h => split(h));
});

tune();

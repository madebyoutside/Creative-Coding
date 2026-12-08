// Starting values = propagande.studio at a 1024px-wide window.
// scale and blur are multiplied by (window width / 1024), like the site.
const F = {
  sm: { f1: 0.08, f2: 1.8, scale: 0.6, blur: 0.3, op: "over" },
  md: { f1: 0.04, f2: 1.2, scale: 1.2, blur: 0.6, op: "atop" },
  lg: { f1: 0.02, f2: 0.9, scale: 2.3, blur: 2.0, op: "atop" },
};

// slider ranges
const SLIDERS = [
  { key: "f1",    label: "turbulence", min: 0,   max: 0.3, step: 0.005 },
  { key: "f2",    label: "grain",      min: 0,   max: 3,   step: 0.05 },
  { key: "scale", label: "scale",      min: 0,   max: 10,  step: 0.1 },
  { key: "blur",  label: "blur",       min: 0,   max: 5,   step: 0.1 },
];

function filterSVG(id, v, k) {
  const s = v.scale * k, b = v.blur * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none;">
  <filter id="text-distort-${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="turbulence" baseFrequency="${v.f1}" numOctaves="2" result="turbulence"/>
    <feDisplacementMap in="SourceGraphic" in2="turbulence" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="displacement"/>
    <feGaussianBlur in="displacement" stdDeviation="${b}" result="blur"/>
    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -2" result="round"/>
    <feComposite in="SourceGraphic" in2="round" operator="${v.op}" result="composite"/>
    <feTurbulence type="turbulence" baseFrequency="${v.f2}" numOctaves="2" result="turbulence2"/>
    <feDisplacementMap in="composite" in2="turbulence2" scale="${s}" xChannelSelector="R" yChannelSelector="G"/>
  </filter></svg>`;
}

function render() {
  const k = Math.max(1, window.innerWidth / 1024); // same as site: width/1024, never below 1
  document.getElementById("teleports").innerHTML =
    Object.entries(F).map(([id, v]) => filterSVG(id, v, k)).join("");
  document.getElementById("factor").textContent = `width factor ×${k.toFixed(3)}`;
}

// build the slider columns
const cols = document.getElementById("cols");
for (const id in F) {
  const col = document.createElement("div");
  col.className = "col";
  col.innerHTML = `<h4>${id}</h4>` + SLIDERS.map(s => `
    <label>${s.label}
      <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${F[id][s.key]}" data-id="${id}" data-key="${s.key}">
      <output>${F[id][s.key]}</output>
    </label>`).join("");
  cols.appendChild(col);
}
cols.addEventListener("input", e => {
  const i = e.target;
  F[i.dataset.id][i.dataset.key] = +i.value;
  i.nextElementSibling.value = i.value;
  render();
});

render();
addEventListener("resize", render);

const root = document.documentElement;
document.getElementById("toggle").onclick = e => {
  const on = root.dataset.textFilters !== "on";
  if (on) root.dataset.textFilters = "on"; else delete root.dataset.textFilters;
  e.target.textContent = `Filters: ${on ? "ON" : "OFF"}`;
};

import { stages } from "./stages.js";
import "./hud.css";

// 16×16 픽셀 아이콘. 장착 무기는 입구의 선택대와 같은 그림을 쓴다.
const icons = {
  coin: '<path fill="#c67827" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#ffd34b" d="M5 2h6v2h2v7h-2v2H5v-2H3V4h2z"/><path fill="#fff5b0" d="M4 4h3v3H4z"/><path fill="#df8b1d" d="M8 5h2v6H8z"/>',
  gem: '<path fill="#25c0d3" d="M8 0l6 6v4l-6 6-6-6V6z"/><path fill="#90ffff" d="M8 1v13L4 7z"/><path fill="#1a74ad" d="M8 15l3-8h3z"/>',
  skull: '<path fill="#ffdfbf" d="M5 2h6v1h2v2h1v6h-3v3H5v-3H2V5h1V3h2z"/><path fill="#312431" d="M4 6h3v3H4zm5 0h3v3H9zm-3 6h1v2H6zm3 0h1v2H9z"/>',
  heart: '<path fill="#ec4054" d="M2 2h4v1h1v1h2V3h1V2h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h2z"/><path fill="#ffd4bf" d="M2 4h3v2H2z"/>',
  skill: '<path fill="#85efff" d="M5 9l7-8h3v3l-8 7z"/><path stroke="#f9c46d" stroke-width="2" d="M3 7l6 6m-3-3l-5 5"/>',
  dash: '<path fill="#c2a3ff" d="M1 14V8l3-3 11-4-3 5-7 2 7-1-3 4H5l3 1-4 3z"/><path fill="#fbebff" d="M2 8l2-3 11-4-2 2z"/>',
  gate: '<path fill="#968999" d="M1 15V6h2V4h2V2h6v2h2v2h2v9h-4V8H9V6H7v2H5v7z"/><path fill="#e9c79c" d="M6 2h4v3H6zM1 8h4v2H1zm10 0h4v2h-4z"/>',
  shadow: '<path fill="#bb83ff" d="M8 0l5 4 3 11H0L3 4z"/><path fill="#291339" d="M8 4l4 3v6H4V7z"/><path fill="#fff" d="M5 8h2v2H5zm4 0h2v2H9z"/>',
};
icons.commander = icons.skull + '<path fill="#ffbc47" d="M2 0l4 2 2-2 2 2 4-2-1 4H3z"/>';

function icon(key) {
  return `<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">${icons[key]}</svg>`;
}

export function initHud() {
  for (const node of document.querySelectorAll("[data-icon]")) {
    node.innerHTML = icon(node.dataset.icon);
  }
}

export function showStage(current) {
  const route = document.getElementById("route");
  route.replaceChildren();
  const first = Math.max(0, current - 1);
  for (let n = first; n <= Math.min(first + 2, stages.length); n++) {
    const stage = stages[n - 1];
    const node = document.createElement("li");
    const kind = stage?.role ? stage.theme : "gate";
    const label = kind === "shadow" ? "분신" : kind === "commander" ? "중간보스" : "";
    node.className = kind;
    node.title = stage?.name ?? "던전 입구";
    if (n === current) node.setAttribute("aria-current", "step");
    node.innerHTML = `<div>${icon(kind)}<b>${n || "입구"}</b></div><small>${label}</small>`;
    route.append(node);
  }
  const location = current ? current + "스테이지" : "입구";
  const name = stages[current - 1]?.name ?? "던전 입구";
  document.getElementById("stage-title").textContent = location;
  document.getElementById("stage-name").textContent = name;
  document.title = current ? `${location} · ${name}` : name;
}

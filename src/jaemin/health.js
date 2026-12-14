export function createHealth() {
  const health = { value: 100, max: 100 };
  renderHealth(health);
  return health;
}

export function renderHealth({ value, max }) {
  const bar = document.getElementById("hp");
  const hp = Math.min(max, Math.max(0, value));
  const extra = Math.max(0, hp - 100);
  bar.style.setProperty("--charge", Math.min(100, hp) + "%");
  bar.style.setProperty("--extra", extra + "%");
  bar.setAttribute("aria-valuemax", max);
  bar.setAttribute("aria-valuenow", hp);
  bar.title = `기본 체력 ${Math.min(hp, 100)} · 추가 체력 ${extra}`;
  document.getElementById("hp-text").textContent = `${hp} / ${max}`;
}

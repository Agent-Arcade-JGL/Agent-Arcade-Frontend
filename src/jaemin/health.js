const healthSlots = 5;
export function createHealth(room, label) {
  const bar = document.createElement("div");
  bar.className = "health-bar";
  bar.setAttribute("role", "meter");
  bar.setAttribute("aria-label", label);
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", String(healthSlots));
  bar.setAttribute("aria-valuenow", String(healthSlots));
  const cells = Array.from({ length: healthSlots }, () => {
    const cell = document.createElement("span");
    cell.className = "filled";
    bar.append(cell);
    return cell;
  });
  room.append(bar);
  return { value: healthSlots, bar, cells };
}

// 기본 체력보다 많은 부분은 왼쪽부터 파란색으로 덮는다.
export function renderHealth(health) {
  health.cells.forEach((cell, index) => {
    cell.className = index < health.value - healthSlots ? "filled bonus"
      : index + 1 <= health.value ? "filled"
      : index < health.value ? "partial" : "";
    if (cell.className === "partial") cell.style.setProperty("--fill", `${(health.value - index) * 100}%`);
  });
  health.bar.setAttribute("aria-valuenow", String(health.value));
}

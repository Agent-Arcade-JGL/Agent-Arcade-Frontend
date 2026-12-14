export function movementInput() {
  const movementKeys = new Map([
    ["ArrowUp", "up"], ["KeyW", "up"],
    ["ArrowLeft", "left"], ["KeyA", "left"],
    ["ArrowDown", "down"], ["KeyS", "down"],
    ["ArrowRight", "right"], ["KeyD", "right"],
  ]);
  const heldKeys = new Set();

  document.addEventListener("keydown", (event) => {
    if (!movementKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    // 입력을 초기화한 뒤에는 새로 누른 키만 이동을 시작한다.
    if (!event.repeat) heldKeys.add(event.code);
  });
  window.addEventListener("keyup", (event) => {
    heldKeys.delete(event.code);
    // macOS에서는 Command 조합 중 다른 키의 keyup이 생략될 수 있다.
    if (event.key === "Meta") heldKeys.clear();
  }, true);
  window.addEventListener("blur", () => heldKeys.clear());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) heldKeys.clear();
  });
  window.addEventListener("contextmenu", (event) => {
    if (!event.defaultPrevented) heldKeys.clear();
  });
  return () => [...heldKeys].map(key => movementKeys.get(key));
}

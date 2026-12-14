export function movementInput() {
  const movementKeys = new Map([
    ["ArrowUp", "up"], ["KeyW", "up"],
    ["ArrowLeft", "left"], ["KeyA", "left"],
    ["ArrowDown", "down"], ["KeyS", "down"],
    ["ArrowRight", "right"], ["KeyD", "right"],
  ]);
  const heldKeys = new Set();

  let dashRequested = false;
  function clearInput() {
    heldKeys.clear();
    dashRequested = false;
  }

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === "Space") {
      event.preventDefault();
      if (!event.repeat) dashRequested = true;
      return;
    }
    if (!movementKeys.has(event.code)) return;
    event.preventDefault();
    // 입력을 초기화한 뒤에는 새로 누른 키만 이동을 시작한다.
    if (!event.repeat) heldKeys.add(event.code);
  });
  window.addEventListener("keyup", (event) => {
    heldKeys.delete(event.code);
    // macOS에서는 Command 조합 중 다른 키의 keyup이 생략될 수 있다.
    if (event.key === "Meta") clearInput();
  }, true);
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInput();
  });
  window.addEventListener("contextmenu", (event) => {
    if (!event.defaultPrevented) clearInput();
  });
  return () => {
    const dash = dashRequested;
    dashRequested = false;
    return { dash, directions: [...heldKeys].map(key => movementKeys.get(key)) };
  };
}

import { tileSize } from "./actors.js";

const distance = 1.5;
const duration = 150;

const cooldown = 2000;
const fadeTime = 280;

export function createDash(scene, player, position, canStand) {
  const bar = document.getElementById("dash-bar");
  const label = document.getElementById("dash-cooldown");
  const ghosts = [0x9985eb, 0xac9aff, 0xacaeff, 0xc1d8ff].map(color => ({
    color,
    sprite: scene.add.image(0, 0, "walk").setVisible(false),
    born: 0,
  }));
  let capacity = 1;
  let fullAt = 0;

  function setCapacity(count) {
    capacity = count;
    bar.classList.toggle("double", count === 2);
    fullAt = 0;
  }

  let active = false;
  let dx, dy, traveled, elapsed;
  let nextGhost = ghosts.length;

  function reset() {
    active = false;
    nextGhost = ghosts.length;
    player.setRotation(0);
    for (const { sprite } of ghosts) sprite.setVisible(false);
  }

  function start(facing, now) {
    // 충전 중인 칸의 남은 시간 뒤에 다음 칸의 2초를 더한다.
    if (fullAt - now > (capacity - 1) * cooldown) return;
    fullAt = Math.max(fullAt, now) + cooldown;
    nextGhost = 0;
    const x = Number(facing.includes("right")) - Number(facing.includes("left"));
    const y = Number(facing.includes("down")) - Number(facing.includes("up"));
    const length = Math.hypot(x, y);
    dx = x / length;
    dy = y / length;
    active = true;
    elapsed = traveled = 0;
  }

  function move(delta) {
    elapsed += delta;
    const target = distance * Math.min(1, elapsed / duration);
    // 프레임이 느려져도 얇은 모서리와 벽을 건너뛰지 않는다.
    while (target - traveled > 1e-8) {
      const step = Math.min(.04, target - traveled);
      const x = position.x + dx * step;
      const y = position.y + dy * step;
      if (!canStand(x, y)) {
        active = false;
        return;
      }
      position.x = x;
      position.y = y;
      traveled += step;
    }
    if (elapsed >= duration) active = false;
  }

  function draw(now) {
    const left = Math.max(0, fullAt - now);
    const available = capacity - Math.ceil(left / cooldown);
    const next = left - (capacity - available - 1) * cooldown;
    const count = capacity === 2 ? `${available}/2` : "";
    const text = left ? `${count} ${(Math.ceil(next / 100) / 10).toFixed(1)}초`.trim()
                      : count || "준비";
    if (left || label.textContent !== text) {
      bar.style.setProperty("--charge", (1 - left / (capacity * cooldown)) * 100 + "%");
      bar.dataset.available = available;
    }
    if (label.textContent !== text) label.textContent = text;

    player.setRotation(active ? dx * .23 : 0);
    // 지나간 자리에 해당 프레임을 남긴다. 이후 무기와 방향이 바뀌어도 잔상은 고정된다.
    while (nextGhost < ghosts.length && traveled > nextGhost * distance / ghosts.length) {
      const offset = traveled - nextGhost * distance / ghosts.length;
      const ghost = ghosts[nextGhost++];
      ghost.born = now;
      ghost.sprite.setTexture(player.texture.key, player.frame.name)
        .setOrigin(player.originX, player.originY).setScale(player.scaleX)
        .setFlipX(player.flipX).setRotation(dx * .23)
        .setPosition((position.x - dx * offset) * tileSize, (position.y - dy * offset) * tileSize)
        .setTint(ghost.color).setVisible(true);
    }
    for (const { sprite, born } of ghosts) {
      if (!sprite.visible) continue;
      const life = 1 - (now - born) / fadeTime;
      if (life <= 0) sprite.setVisible(false);
      else sprite.setAlpha(.7 * life * life);
    }
  }

  return { setCapacity, start, move, draw, reset, get active() { return active; } };
}

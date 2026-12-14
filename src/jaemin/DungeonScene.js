import { createDash } from "./dash.js";
import Phaser from "phaser";
import { startingRoom, entranceSpawnX, stages } from "./stages.js";
import { paintCrypt } from "./crypt.js";
import { createHealth, renderHealth } from "./health.js";
import { movementInput } from "./input.js";
import { createCombat } from "./combat.js";
import { weapons } from "./weapons.js";
import { tileSize, playerHeight, views, loadActors, placeInhabitants, pose } from "./actors.js";

export class DungeonScene extends Phaser.Scene {
  preload() {
    loadActors(this);
  }

  create() {
    this.tick = startDungeon(this);
  }

  update(time, delta) {
    this.tick(time, delta);
  }
}

function startDungeon(scene) {
  let stageIndex = -1;
  let dungeon = startingRoom;
  let columns = dungeon[0].length;
  let rows = dungeon.length;
  let gateX = columns - 1;
  let gateY = Math.floor(rows / 2);
  const room = document.getElementById("dungeon");
  // 방 크기에 맞춰 격자, 입구 좌표와 캐릭터 크기를 함께 변경한다.
  function renderRoom(map) {
    dash.reset();
    dungeon = map;
    columns = map[0].length;
    rows = map.length;
    gateX = columns - 1;
    gateY = Math.floor(rows / 2);
    const atEntrance = map === startingRoom;
    if (atEntrance) map[gateY][gateX] = ".";
    room.classList.toggle("starting-room", atEntrance);
    room.style.aspectRatio = `${columns} / ${rows}`;
    room.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    room.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
    scene.scale.resize(columns * tileSize, rows * tileSize);

    room.querySelectorAll(".tile, .crypt").forEach(tile => tile.remove());
    const tiles = [];
    map.forEach((row, y) => {
      row.forEach((cell, x) => {
        // 묘실의 바닥과 장애물은 캔버스에 그리고 통로만 별도 요소로 둔다.
        if (!atEntrance && (y !== gateY || (x !== gateX && (x !== 0 || stageIndex === 0)))) return;
        const tile = document.createElement("div");
        if (!atEntrance) {
          tile.style.gridArea = `${y+1} / ${x+1}`;
          if (x === 0) tile.classList.add("passage");
        }
        tile.classList.add("tile");
        if (x === gateX && y === gateY) {
          tile.classList.add("exit-gate");
          if (!atEntrance) tile.classList.add("open");
        } else if (cell === "#") {
          tile.classList.add("wall");
          if (x === gateX && Math.abs(y - gateY) === 1) tile.classList.add("torch");
        } else if (atEntrance && y === gateY && x >= Math.floor(entranceSpawnX)) {
          tile.classList.add("approach");
        }
        tiles.push(tile);
      });
    });
    room.prepend(...tiles);
    if (!atEntrance) paintCrypt(room, stages[stageIndex], stageIndex);
  }

  const playerPosition = { x: entranceSpawnX, y: gateY + 0.7 };

  const player = scene.add.sprite(0, 0, "walk").setDepth(1);
  const enemies = scene.add.group();
  function placeOnFloor(element, x, y) {
    element.style.left = `${x / columns * 100}%`;
    element.style.top = `${y / rows * 100}%`;
  }
  const playerHealth = createHealth(room, "플레이어 체력");
  const frameCount = 4;

  let facing;
  const readInput = movementInput();
  const dash = createDash(scene, player, playerPosition, canStand, playerHealth.bar);
  function showFacing(direction) {
    facing = direction;
  }
  function placePlayer() {
    // 위쪽 벽 근처에서도 체력과 쿨타임 막대가 화면 밖으로 잘리지 않게 한다.
    const barY = (playerPosition.y - playerHeight - 0.12) / rows * 100;
    playerHealth.bar.style.left = `${playerPosition.x / columns * 100}%`;
    playerHealth.bar.style.top = `max(10px, calc(${barY}% - ${combat.weapon ? 12 : 6}px))`;
    player.setPosition(playerPosition.x * tileSize, playerPosition.y * tileSize);
  }

  const tilesPerFrame = 0.36;
  let walkDistance = 0;

  function drawIdle() {
    drawMotion("walk", 1, views[facing]);
  }

  function drawMotion(motion, column, view) {
    pose(player, combat.weapon, combat.spearAway, motion, column, view);
  }

  const playTime = document.getElementById("play-time");
  const stageStatus = document.getElementById("stage-status");
  const attackInterval = document.getElementById("attack-interval");
  const attackDamageDisplay = document.getElementById("attack-damage");
  const stageTitle = document.getElementById("stage-title");
  const stageGuide = document.getElementById("stage-guide");
  let startedAt = null;
  const stats = document.querySelector(".dungeon-stats");
  // 입장 전까지는 선택을 바꿀 수 있고, 입장 후에는 장착 상태를 유지한다.
  const weaponButtons = [...room.querySelectorAll("[data-weapon]")];
  const equippedWeapon = document.getElementById("equipped-weapon");

  const dummies = [];
  const combat = createCombat({
    room, playerPosition, playerHealth, stageStatus, dummies,
    placeOnFloor, drawMotion, drawIdle,
    getMap: () => dungeon,
    onAttack(now) {
      if (dungeon !== startingRoom) startedAt ??= now;
    },
  });

  function updateWeaponInfo() {
    const weapon = weapons[combat.weapon];
    attackInterval.textContent = `${weapon.interval / 1000}초`;
    attackDamageDisplay.textContent = combat.attackStats(false).damage;
    document.getElementById("skill-name").textContent =
      `${weapon.name} (피해 ${combat.attackStats(true).damage} · ${weapon.cooldown / 1000}초)`;
  }

  function selectWeapon(button) {
    if (dungeon !== startingRoom) return;
    if (combat.weapon === button.dataset.weapon) return;
    combat.equip(button.dataset.weapon);
    // 시작 방에서만 무기를 바꿀 수 있으므로 선택 시 최대 체력으로 시작한다.
    playerHealth.value = weapons[combat.weapon].health;
    updateWeaponInfo();
    playerHealth.bar.setAttribute("aria-valuemax", String(playerHealth.value));
    renderHealth(playerHealth);
    document.getElementById("skill-controls").hidden = !combat.weapon;
    playerHealth.bar.setAttribute("data-skill", "ready");
    placePlayer();
    drawIdle();
    for (const option of weaponButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    equippedWeapon.textContent = combat.weapon;
    stageStatus.textContent = `${combat.weapon} 선택 완료 · 오른쪽 아치로 들어가세요.`;
  }

  weaponButtons.forEach(button => {
    button.addEventListener("click", () => selectWeapon(button));
  });
  document.addEventListener("keydown", event => {
    if (dungeon !== startingRoom || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const button = weaponButtons[Number(event.key) - 1];
    if (button) selectWeapon(button);
  });

  // 전투 정보를 숨기고 시작 타일에서 입구를 바라보며 시작한다.
  function startAtEntrance() {
    renderRoom(startingRoom);
    stats.style.display = "none";
    stageTitle.textContent = "스테이지 0 · 던전 입구";
    stageGuide.textContent = "무기 선택 (1·2·3) · 아래쪽 허수아비로 연습하세요. 칼과 창은 가까이서 사용하세요.";
    room.setAttribute("aria-label", "스테이지 0. 왼쪽에 무기 선택대, 아래쪽에 허수아비 세 개, 오른쪽 중앙에 던전 입구가 있습니다.");
    playerPosition.x = entranceSpawnX;
    playerPosition.y = gateY + 0.7; // 발을 타일 아래 경계에서 0.3칸 위에 둔다.
    for (const dx of [0, 2, 4]) {
      const element = document.getElementById("dummy-template").content.firstElementChild.cloneNode(true);
      const dummy = { x: columns / 2 + dx, y: gateY + 3, element };
      placeOnFloor(element, dummy.x, dummy.y);
      room.append(element);
      dummies.push(dummy);
    }
    showFacing("right");
    placePlayer();
  }

  function enterDungeon() {
    combat.equip(combat.weapon);
    for (const dummy of dummies) dummy.element.remove();
    dummies.length = 0;
    stats.style.display = "";
    enterStage(0);
  }

  function enterStage(index) {
    const returning = index < stageIndex;
    if (stageIndex >= 0) combat.clearAttack();
    stageIndex = index;
    const stage = stages[index];
    renderRoom(stage.map);
    placeInhabitants(scene, enemies, index);
    const role = stage.role ? ` 〔${stage.role}〕` : "";
    stageTitle.textContent = document.title = `스테이지 ${index + 1} · ${stage.name}${role}`;
    room.setAttribute("aria-label", `${stage.name}, 21×17 ${stage.role ? "일대일 결투장" : "지하 묘실"}`);
    stageStatus.textContent = "";
    stageGuide.textContent = index === stages.length - 1
      ? "마지막 결투장입니다. 왼쪽 통로로 돌아갈 수 있습니다."
      : index === 0 ? "오른쪽 통로가 다음 방으로 이어집니다."
      : "왼쪽은 이전 방, 오른쪽은 다음 방으로 이어집니다.";
    const startX = stage.role ? 4.5 : 1.5;
    playerPosition.x = returning ? columns - startX : startX;
    playerPosition.y = gateY + (stage.role ? 0.5 : 0.7);
    walkDistance = 0;
    showFacing(returning ? "left" : "right");
    drawIdle();
    placePlayer();
  }

  function updateRoomTransition() {
    if (Math.floor(playerPosition.y) !== gateY) return;
    const x = Math.floor(playerPosition.x);
    if (dungeon === startingRoom) {
      if (x !== gateX) return;
      if (!combat.weapon) {
        playerPosition.x = gateX - 0.5;
        stageStatus.textContent = "던전에 들어가기 전에 무기를 하나 선택하세요.";
        return;
      }
      enterDungeon();
      return;
    }
    if (combat.spearAway) return;
    if (x === 0 && stageIndex > 0) enterStage(stageIndex - 1);
    else if (x === gateX) {
      if (stageIndex + 1 < stages.length) enterStage(stageIndex + 1);
      else stageStatus.textContent = "마지막 방입니다.";
    }
  }

  // 던전 안에서 처음 이동하거나 공격한 시점부터 시간을 잰다.
  function updatePlayTime(now) {
    if (startedAt === null) return;
    const elapsed = Math.floor(Math.max(0, now - startedAt) / 1000);
    const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const seconds = String(elapsed % 60).padStart(2, "0");
    const label = `${minutes}:${seconds}`;
    if (playTime.textContent !== label) playTime.textContent = label;
  }

  // 발 주변의 작은 사각형이 바닥에만 닿을 때 이동할 수 있다.
  function canStand(x, y) {
    const left = Math.floor(x - 0.22);
    const right = Math.floor(x + 0.22);
    const top = Math.floor(y - 0.16);
    const bottom = Math.floor(y + 0.16);
    return dungeon[top]?.[left] === "." && dungeon[top]?.[right] === "." &&
      dungeon[bottom]?.[left] === "." && dungeon[bottom]?.[right] === ".";
  }

  const speed = 4.5; // 초당 이동 거리, 타일 단위
  function update(now, delta) {
    if (!playerHealth.value) return;
    const seconds = Math.min(delta / 1000, 0.05);
    const { directions, dash: requested } = readInput();
    const dx = Number(directions.includes("right")) - Number(directions.includes("left"));
    const dy = Number(directions.includes("down")) - Number(directions.includes("up"));

    const oldX = playerPosition.x;
    const oldY = playerPosition.y;
    if (!dash.active && (dx || dy)) {
      const horizontal = dx > 0 ? "right" : "left";
      const vertical = dy > 0 ? "down" : "up";
      // 가로·세로 입력이 동시에 있으면 두 방향을 합쳐 대각선 자세를 고른다.
      showFacing(dx && dy ? `${vertical}-${horizontal}` : dx ? horizontal : vertical);
    }
    if (requested && !dash.active) dash.start(facing, now);
    if (dungeon !== startingRoom && (dx || dy || dash.active)) startedAt ??= now;
    if (dash.active) {
      dash.move(delta);
    } else if (dx || dy) {
      // 대각선 속도를 맞추고, 한 축이 벽에 막혀도 다른 축으로는 이동한다.
      const distance = speed * seconds / Math.hypot(dx, dy);
      const x = oldX + dx * distance;
      const y = oldY + dy * distance;
      if (canStand(x, oldY)) playerPosition.x = x;
      if (canStand(playerPosition.x, y)) playerPosition.y = y;
    }

    const moved = Math.hypot(playerPosition.x - oldX, playerPosition.y - oldY);
    if (combat.update(seconds, now)) {
      walkDistance = 0;
    } else if (dash.active) {
      drawMotion("walk", 2, views[facing]);
      walkDistance = 0;
    } else if (moved) {
      const view = views[facing];
      drawMotion("walk", Math.floor(walkDistance / tilesPerFrame), view);
      walkDistance = (walkDistance + moved) % (tilesPerFrame * frameCount);
    } else {
      walkDistance = 0;
      drawIdle();
    }
    dash.draw(now);
    updateRoomTransition();
    updatePlayTime(now);
    if (moved) placePlayer();
  }

  startAtEntrance();
  drawIdle();
  return update;
}

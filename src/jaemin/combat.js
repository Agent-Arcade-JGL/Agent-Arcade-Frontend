import { attackViews, playerHeight } from "./actors.js";
import { basicAttack, upgradedAttack, attackTiers, weapons } from "./weapons.js";

export function createCombat({
  room, playerPosition, playerHealth, stageStatus, dummies,
  placeOnFloor, drawMotion, drawIdle, onAttack, getMap,
}) {
  const attackTier = 1;
  let selectedWeapon = null;

  function attackStats(skill) {
    const weapon = weapons[selectedWeapon];
    const stats = skill ? weapon.skill : weapon.basic;
    const multiplier = attackTiers[attackTier - 1].multiplier;
    return { ...stats, damage: Math.round(stats.damage * multiplier * 100) / 100 };
  }

  function hasSkill() {
    return selectedWeapon !== null;
  }

  let thrownSpear = null;
  const pickupHint = document.getElementById("pickup-hint");
  const skillCooldown = () => weapons[selectedWeapon].cooldown;
  let skillReadyAt = 0;
  const skillBar = document.getElementById("skill-bar");
  const cooldownLabel = document.getElementById("skill-cooldown");
  const swing = document.createElement("div");
  swing.className = "sword-swing";
  swing.hidden = true;
  swing.setAttribute("aria-hidden", "true");
  room.append(swing);
  let attack;
  let wave;
  const arrows = [];

  room.addEventListener("contextmenu", event => {
    if (hasSkill()) event.preventDefault();
  });

  room.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".weapon-rack") || !selectedWeapon || !playerHealth.value) return;
    if (thrownSpear) return;
    const skill = hasSkill() && event.button === 2;
    if (event.pointerType !== "mouse" || (event.button !== 0 && !skill) || attack) return;
    const rect = room.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    // 화면 좌표를 타일 좌표로 바꾼 뒤 클릭 지점의 각도를 구한다.
    const dummy = dummies.find(target => target.element.contains(event.target));
    const targetX = dummy?.x ?? (event.clientX - rect.left) / rect.width * getMap()[0].length;
    const targetY = dummy?.y ?? (event.clientY - rect.top) / rect.height * getMap().length;
    const dx = targetX - playerPosition.x;
    const dy = targetY - playerPosition.y;
    const length = Math.hypot(dx, dy);
    if (!length) return;

    const angle = Math.atan2(dy, dx);
    const sector = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
    const now = performance.now();
    if (skill && now < skillReadyAt) return;
    onAttack(now);
    attack = {
      started: now, view: attackViews[sector],
      sector, skill, weapon: selectedWeapon, targetX, targetY,
      timing: { ...(attackTier === 1 ? basicAttack : upgradedAttack), duration: weapons[selectedWeapon].interval },
      tier: attackTiers[attackTier - 1], stats: attackStats(skill),
      dx: dx / length, dy: dy / length, angle, released: false,
    };
  });

  // 준비, 당기기, 조준, 발사, 복귀 순으로 재생한다.
  function drawBow(age, now) {
    const progress = age / attack.timing.duration;
    const column = progress < 0.15 ? 0 : progress < 0.32 ? 1 :
      progress < 0.52 ? 2 : progress < 0.75 ? 3 : 4;
    drawMotion("attack", column, attack.view);
    if (column < 3 || attack.released) return;
    attack.released = true;
    const element = document.createElement("div");
    const piercing = attack.skill;
    if (piercing) startSkillCooldown(now);
    element.className = piercing ? "bow-arrow piercing" : "bow-arrow";
    element.setAttribute("aria-hidden", "true");
    element.style.width = `${(piercing ? 1.15 : 0.85) / getMap()[0].length * 100}%`;
    element.style.height = `${(piercing ? 0.32 : 0.23) / getMap().length * 100}%`;
    element.style.setProperty("--angle", `${attack.angle}rad`);
    element.style.setProperty("--arrow-color", attack.tier.core);
    room.append(element);
    arrows.push({
      element, x: playerPosition.x, y: playerPosition.y,
      startX: playerPosition.x, startY: playerPosition.y,
      dx: attack.dx, dy: attack.dy, hit: new Set(),
      piercing, traveled: 0, ...attack.stats,
    });
  }

  // 연속 발사해도 앞서 쏜 화살은 계속 이동한다.
  function updateArrows(seconds, now) {
    for (let i = arrows.length - 1; i >= 0; i--) {
      const arrow = arrows[i];
      const step = Math.min(arrow.speed * seconds, arrow.range - arrow.traveled);
      const x = arrow.x + arrow.dx * step;
      const y = arrow.y + arrow.dy * step;
      const wall = getMap()[Math.floor(y)]?.[Math.floor(x)] !== ".";
      // 관통 화살도 같은 대상에게는 한 번만 피해를 준다.
      if (!wall) hitSegment(arrow, step, now, !arrow.piercing);
      arrow.traveled += step;
      if (wall || arrow.traveled >= arrow.range || (!arrow.piercing && arrow.hit.size)) {
        arrow.element.remove();
        arrows.splice(i, 1);
        continue;
      }
      arrow.x = x;
      arrow.y = y;
      placeOnFloor(arrow.element, x, y - playerHeight * 0.32);
    }
  }

  function drawSword(age, now) {
    const { timing, view, skill, angle } = attack;
    const column = age < timing.swing ? 0 : age < timing.followThrough ? 1 : 2;
    drawMotion("attack", column, view);
    if (!column) return;

    if (!skill) {
      const phase = (age - timing.swing) / (timing.duration - timing.swing);
      swing.hidden = false;
      swing.style.width = `${2 * attack.stats.range / getMap()[0].length * 100}%`;
      swing.style.setProperty("--sweep", `${angle + (phase - 0.2) * 1.65}rad`);
      swing.style.opacity = 1 - phase;
      placeOnFloor(swing, playerPosition.x, playerPosition.y - playerHeight * 0.32);
    }

    if (attack.released) return;
    attack.released = true;
    if (skill) {
      launchWave(now);
      return;
    }

    // 클릭 방향의 120도 안에서 가장 가까운 한 대상만 벤다.
    let closest = null;
    let nearest = attack.stats.range;
    for (const dummy of dummies) {
      const x = dummy.x - playerPosition.x;
      const y = dummy.y - playerPosition.y;
      const distance = Math.hypot(x, y);
      if (distance > nearest || x * attack.dx + y * attack.dy < distance * 0.5) continue;
      closest = dummy;
      nearest = distance;
    }
    if (closest) damageTarget(closest, { dx: attack.dx, dy: attack.dy, ...attack.stats }, now);
  }

  function startSkillCooldown(now) {
    skillReadyAt = now + skillCooldown();
    skillBar.setAttribute("data-skill", "charging");
  }

  function launchWave(now) {
    startSkillCooldown(now);
    wave?.element.remove();
    const element = document.createElement("div");
    element.className = "sword-wave";
    element.style.setProperty("--wave-core", attack.tier.core);
    element.style.setProperty("--wave-edge", attack.tier.edge);
    element.setAttribute("aria-hidden", "true");
    element.style.width = `${0.55 / getMap()[0].length * 100}%`;
    element.style.height = `${0.95 / getMap().length * 100}%`;
    element.style.setProperty("--wave-angle", `${attack.angle}rad`);
    room.append(element);
    // 검기를 발사할 때의 데미지를 유지한다.
    wave = { element, dx: attack.dx, dy: attack.dy, ...attack.stats,
      startX: playerPosition.x, startY: playerPosition.y,
      x: playerPosition.x, y: playerPosition.y, traveled: 0, hit: new Set() };
  }

  // 기본 찌르기와 일반 화살은 진행 방향에서 가장 먼저 닿는 대상만 맞힌다.
  function hitSegment(strike, step, now, singleHit = false) {
    const available = dummies;
    const targets = singleHit ? [...available].sort((a, b) =>
      (a.x - b.x) * strike.dx + (a.y - b.y) * strike.dy) : available;
    for (const dummy of targets) {
      if (singleHit && strike.hit.size) break;
      if (strike.hit.has(dummy)) continue;
      const offsetX = dummy.x - strike.x;
      const offsetY = dummy.y - strike.y;
      // 충돌 여유 폭과 관계없이 무기별 최대 사거리를 지킨다.
      if (strike.range && Math.hypot(dummy.x - strike.startX, dummy.y - strike.startY) > strike.range) continue;
      const along = Math.max(0, Math.min(step, offsetX * strike.dx + offsetY * strike.dy));
      if (Math.hypot(offsetX - along * strike.dx, offsetY - along * strike.dy) > 0.48) continue;
      strike.hit.add(dummy);
      damageTarget(dummy, strike, now);
    }
  }

  function damageTarget(dummy, strike) {
    showHit(dummy.x, dummy.y - 0.55);
    dummy.element.animate([
      { rotate: "0deg" }, { rotate: "12deg" }, { rotate: "-7deg" }, { rotate: "0deg" },
    ], { duration: 260 });
    stageStatus.textContent = `${selectedWeapon} 명중 · 피해 ${strike.damage}`;
  }

  // 준비 → 빠르게 뻗기 → 짧게 멈추기 → 회수. 창은 캐릭터 손에 붙어 있다.
  function drawThrust(age, now) {
    const progress = age / attack.timing.duration;
    const column = progress < 0.12 ? 0 : progress < 0.30 ? 1 :
      progress < 0.37 ? 2 : progress < 0.44 ? 3 :
      progress < 0.62 ? 4 : progress < 0.74 ? 3 : progress < 0.86 ? 2 : 0;
    drawMotion("attack", column, attack.view);
    if (progress < 0.44 || attack.released) return;

    // 최대 연장 시점에 한 번만, 화면에 그린 8방향과 같은 방향으로 판정한다.
    attack.released = true;
    const angle = attack.sector * Math.PI / 4;
    hitSegment({
      x: playerPosition.x, y: playerPosition.y,
      dx: Math.cos(angle), dy: Math.sin(angle),
      ...attack.stats, hit: new Set(),
      startX: playerPosition.x, startY: playerPosition.y,
    }, attack.stats.range, now, true);
  }

  // 던지는 순간부터 회수할 때까지 플레이어를 빈손으로 표시한다.
  function drawThrow(age, now) {
    const phase = age / attack.timing.duration;
    if (phase >= 0.44 && !attack.released) {
      attack.released = true;
      // 준비 동작 중 이동해도 클릭한 지점을 향해 현재 위치에서 던진다.
      const { x, y } = playerPosition;
      const dx = attack.targetX - x;
      const dy = attack.targetY - y;
      const distance = Math.hypot(dx, dy);
      if (!distance) return;
      startSkillCooldown(now);
      const element = document.createElement("div");
      element.className = "thrown-spear";
      element.style.width = `${1.3 / getMap()[0].length * 100}%`;
      element.style.setProperty("--angle", `${Math.atan2(dy, dx)}rad`);
      element.setAttribute("aria-hidden", "true");
      room.append(element);
      thrownSpear = {
        element, x, y, startX: x, startY: y, dx: dx / distance, dy: dy / distance,
        ...attack.stats, range: Math.min(distance, attack.stats.range),
        hit: new Set(), traveled: 0, landed: false,
      };
      pickupHint.textContent = " · 창을 던졌습니다";
    }
    if (attack.released && !thrownSpear) drawIdle();
    else drawMotion("attack", phase < 0.3 ? 1 : 3, attack.view);
  }

  function updateThrownSpear(seconds, now) {
    const spear = thrownSpear;
    if (!spear) return;
    if (spear.landed) {
      if (Math.hypot(playerPosition.x - spear.x, playerPosition.y - spear.y) <= 0.65) {
        spear.element.remove();
        thrownSpear = null;
        pickupHint.textContent = "";
        if (!skillReadyAt) {
          skillBar.setAttribute("data-skill", "ready");
          cooldownLabel.textContent = "준비";
        }
        drawIdle();
      }
      return;
    }

    // 창은 착지할 때까지 관통하며 같은 적은 한 번만 맞힌다.
    const step = Math.min(seconds * spear.speed, spear.range - spear.traveled);
    const x = spear.x + spear.dx * step;
    const y = spear.y + spear.dy * step;
    const wall = getMap()[Math.floor(y)]?.[Math.floor(x)] !== ".";
    if (!wall) {
      hitSegment(spear, step, now);
      spear.x = x;
      spear.y = y;
      spear.traveled += step;
    }
    if (wall || spear.traveled >= spear.range) {
      spear.landed = true;
      spear.element.classList.add("landed");
      pickupHint.textContent = " · 금색 원으로 이동해 창을 회수하세요";
    }
    const lift = spear.landed ? 0 : 0.38 + 0.3 * Math.sin(Math.PI * spear.traveled / spear.range);
    placeOnFloor(spear.element, spear.x, spear.y - lift);
  }

  function updateWave(seconds, now) {
    if (!wave) return;
    const step = Math.min(wave.speed * seconds, wave.range - wave.traveled);
    const x = wave.x + wave.dx * step;
    const y = wave.y + wave.dy * step;
    if (getMap()[Math.floor(y + wave.dy * 0.2)]?.[Math.floor(x + wave.dx * 0.2)] !== ".") {
      wave.element.remove();
      wave = null;
      return;
    }
    hitSegment(wave, step, now);
    wave.traveled += step;
    if (wave.traveled >= wave.range) {
      wave.element.remove();
      wave = null;
      return;
    }
    wave.x = x;
    wave.y = y;
    wave.element.style.left = `${x / getMap()[0].length * 100}%`;
    wave.element.style.top = `${y / getMap().length * 100}%`;
    wave.element.style.opacity = Math.min(1, (wave.range - wave.traveled) / 0.5);
  }

  function showHit(x, y, color = "#fff2ae") {
    const spark = document.createElement("div");
    spark.className = "hit-spark";
    spark.style.width = `${0.65 / getMap()[0].length * 100}%`;
    spark.style.setProperty("--hit-color", color);
    placeOnFloor(spark, x, y);
    room.append(spark);
    spark.animate([
      { scale: 0.65, opacity: 1 },
      { scale: 1.25, opacity: 0 },
    ], { duration: 170, easing: "ease-out" }).onfinish = () => spark.remove();
  }

  function clearAttack() {
    wave?.element.remove();
    wave = null;
    for (const arrow of arrows) arrow.element.remove();
    arrows.length = 0;
    attack = null;
    swing.hidden = true;
  }

  function equip(weapon) {
    clearAttack();
    selectedWeapon = weapon;
    thrownSpear?.element.remove();
    thrownSpear = null;
    pickupHint.textContent = "";
    skillReadyAt = 0;
    cooldownLabel.textContent = "준비";
    skillBar.style.setProperty("--charge", "100%");
    skillBar.setAttribute("data-skill", "ready");
  }

  function update(seconds, now) {
    if (attack && now - attack.started >= attack.timing.duration) {
      swing.hidden = true;
      attack = null;
    }
    if (attack) {
      const age = now - attack.started;
      if (attack.weapon === "창") {
        if (attack.skill) drawThrow(age, now);
        else drawThrust(age, now);
      } else if (attack.weapon === "활") {
        drawBow(age, now);
      } else {
        drawSword(age, now);
      }
    }
    if (skillReadyAt) {
      const remaining = Math.max(0, skillReadyAt - now);
      const charge = 1 - remaining / skillCooldown();
      skillBar.style.setProperty("--charge", `${charge * 100}%`);
      const secondsLeft = Math.ceil(remaining / 100) / 10;
      const label = secondsLeft > 0 ? `${secondsLeft.toFixed(1)}초` : thrownSpear ? "회수 필요" : "준비";
      if (cooldownLabel.textContent !== label) cooldownLabel.textContent = label;
      if (!remaining) {
        skillReadyAt = 0;
        if (!thrownSpear) skillBar.setAttribute("data-skill", "ready");
      }
    }
    updateWave(seconds, now);
    updateArrows(seconds, now);
    updateThrownSpear(seconds, now);
    return Boolean(attack);
  }

  return {
    update, clearAttack, equip, attackStats,
    get spearAway() { return Boolean(thrownSpear); },
    get weapon() { return selectedWeapon; },
  };
}

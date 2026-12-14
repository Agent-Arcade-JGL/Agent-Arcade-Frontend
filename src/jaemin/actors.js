import { inhabitants } from "./stages.js";

export const tileSize = 64;
export const playerHeight = 1.2;
const sheets = {
  walk: [128, 128], "walk-diagonal": [128, 128], attack: [208, 128],
  unarmed: [128, 128], "spear-walk": [320, 352], "spear-attack": [320, 352],
  "bow-walk": [192, 192], "bow-attack": [192, 192],
};
const monsters = {
  검사: "skeleton-swordsman", 방패병: "skeleton-guard", 창병: "skeleton-spearman",
  궁수: "skeleton-archer", 마법사: "skeleton-mage", 기사단장: "skeleton-commander",
  분신: "smiling-knight-side",
};

export function loadActors(scene) {
  const images = import.meta.glob([
    "./assets/player/smiling-knight-*.png",
    "./assets/monsters/skeleton-*.png",
    "./assets/bosses/skeleton-commander.png",
    "!./assets/monsters/skeleton-lineup.png",
    "!./assets/player/smiling-knight-back.png",
  ], { eager: true, query: "?url", import: "default" });
  const url = name => {
    const folder = name.startsWith("smiling-knight") ? "player"
      : name === "skeleton-commander" ? "bosses" : "monsters";
    return images[`./assets/${folder}/${name}.png`];
  };
  for (const [key, [frameWidth, frameHeight]] of Object.entries(sheets)) {
    scene.load.spritesheet(key, url("smiling-knight-" + key), { frameWidth, frameHeight });
  }
  for (const [kind, name] of Object.entries(monsters)) scene.load.image(kind, url(name));
}

export function placeInhabitants(scene, group, index) {
  group.clear(true, true);
  for (const [kind, positions] of Object.entries(inhabitants[index])) {
    for (const [x, y] of positions) {
      const sprite = group.create((x + .5) * tileSize, (y + .9) * tileSize, kind);
      sprite.setOrigin(.5, 1).setScale((kind === "기사단장" ? 2.2 : playerHeight) * tileSize / sprite.height);
      if (kind === "분신") sprite.setTintFill(0x271931);
    }
  }
}

export const views = {
  down: { row: 0 }, up: { row: 1 }, left: { row: 2 }, right: { row: 2, flip: true },
  "down-left": { row: 3 }, "down-right": { row: 3, flip: true },
  "up-left": { row: 4 }, "up-right": { row: 4, flip: true },
};
export const attackViews = ["right", "down-right", "down", "down-left", "left",
  "up-left", "up", "up-right"].map(key => views[key]);

export function pose(sprite, weapon, thrown, motion, column, view) {
  let key = motion;
  let row = view.row;
  let foot = 128;
  if (weapon === "창" && thrown) {
    key = "unarmed";
    if (motion === "attack") column = 4;
  } else if (weapon === "창") {
    key = "spear-" + motion;
    foot = 208;
  } else if (weapon === "활") {
    key = "bow-" + motion;
    foot = 152;
  } else if (motion === "walk" && row >= 3) {
    key = "walk-diagonal";
    row -= 3;
  }
  const [width, height] = sheets[key];
  const stride = sprite.scene.textures.get(key).getSourceImage().width / width;
  sprite.setTexture(key, row * stride + column).setFlipX(Boolean(view.flip))
    .setOrigin(.5, foot / height).setScale(playerHeight * tileSize / 128);
}

import necromancerUrl from "./assets/bosses/necromancer-hover.png";
import rosterUrl from "./assets/monsters/skeleton-roster.png";
import { inhabitants } from "./stages.js";

export const tileSize = 64;
export const playerHeight = 1.2;
const bossHeight = 2.2;
const necromancerHeight = 3.5;
const sheets = {
  walk: [128, 128], "walk-diagonal": [128, 128], attack: [208, 128],
  unarmed: [128, 128], "spear-walk": [320, 352], "spear-attack": [320, 352],
  "bow-walk": [192, 192], "bow-attack": [192, 192],
};
// 시트의 각 프레임 [왼쪽, 위, 너비, 높이, 발 중심 X]. 01-2는 검사 외형만 다르다.
const skeletonFrames = {
  검사:       [60,  80, 326, 312, 236],
  검사01_2:   [504, 40, 326, 352, 680],
  방패병:     [940, 26, 316, 368, 1085],
  창병:       [1336, 24, 380, 370, 1552],
  궁수:       [70, 462, 326, 372, 231],
  마법사:     [470, 466, 384, 368, 675],
  기사단장:   [876, 448, 442, 386, 1091],
};

export function loadActors(scene) {
  const images = import.meta.glob([
    "./assets/player/smiling-knight-*.png",
    "!./assets/player/smiling-knight-back.png",
  ], { eager: true, query: "?url", import: "default" });
  const url = name => images[`./assets/player/${name}.png`];
  for (const [key, [frameWidth, frameHeight]] of Object.entries(sheets)) {
    scene.load.spritesheet(key, url("smiling-knight-" + key), { frameWidth, frameHeight });
  }
  scene.load.image("분신", url("smiling-knight-side"));
  scene.load.image("네크로맨서", necromancerUrl);
  scene.load.image("skeletons", rosterUrl);
}

export function placeInhabitants(scene, group, index) {
  group.clear(true, true);
  const sheet = scene.textures.get("skeletons");
  if (!sheet.has("검사")) {
    for (const [name, [x, y, w, h]] of Object.entries(skeletonFrames)) {
      sheet.add(name, 0, x, y, w, h);
    }
  }
  for (const [kind, positions] of Object.entries(inhabitants[index])) {
    for (const [x, y, variant] of positions) {
      const frame = variant ?? kind;
      const bounds = skeletonFrames[frame];
      const sprite = group.create((x + .5) * tileSize, (y + .9) * tileSize,
        bounds ? "skeletons" : kind, bounds ? frame : undefined);
      const foot = bounds ? (bounds[4] - bounds[0]) / bounds[2] : .5;
      const height = kind === "네크로맨서" ? necromancerHeight
        : kind === "기사단장" ? bossHeight : playerHeight;
      sprite.setOrigin(foot, 1).setScale(height * tileSize / sprite.height);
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

// 강화 공격은 준비 자세를 짧게 하고 베는 자세를 더 길게 보여 준다.
export const basicAttack = { swing: 95, followThrough: 175 };
export const upgradedAttack = { swing: 50, followThrough: 170 };
// 단계별 데미지와 검기의 중심색·테두리색을 여기서 조정한다.
export const attackTiers = [
  { multiplier: 1, core: "#f2fcff", edge: "#82bee8" },
  { multiplier: 1.5, core: "#b2ffcd", edge: "#27bd70" },
  { multiplier: 2, core: "#9aeaff", edge: "#397ded" },
  { multiplier: 2.5, core: "#ead6ff", edge: "#a365ed" },
  { multiplier: 3, core: "#fff2b0", edge: "#f6a83d" },
];
// 사거리는 타일, 투사체 속도는 초당 타일, 재사용 대기시간은 밀리초 단위다.
export const weapons = {
  칼: {
    health: 150, dashCharges: 1, interval: 450, cooldown: 5000, name: "검기",
    basic: { damage: 1, range: 1.2, knockback: 0.4 },
    skill: { damage: 2, range: 2.5, knockback: 0.8, speed: 8 },
  },
  창: {
    health: 125, dashCharges: 1, interval: 700, cooldown: 5000, name: "창 던지기",
    basic: { damage: 1.5, range: 2, knockback: 0.5 },
    skill: { damage: 3, range: 4, knockback: 0.7, speed: 10 },
  },
  활: {
    health: 100, dashCharges: 2, interval: 300, cooldown: 4000, name: "관통 화살",
    basic: { damage: 0.6, range: 4, knockback: 0.1, speed: 12 },
    skill: { damage: 1.5, range: 6, knockback: 0.3, speed: 12 },
  },
};

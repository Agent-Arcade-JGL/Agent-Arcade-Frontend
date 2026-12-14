# 재민 던전

저장소 루트에서 처음 설치할 때 `npm ci`를 실행한다. 이후 `npm run dev`로 Vite를 시작하면 `/notebooks/jaemin.html`이 열린다. HTML을 파일로 직접 열면 모듈이 로드되지 않는다.

`npm run build`는 이 던전을 대상으로 `dist/notebooks/jaemin.html`과 `dist/assets/`를 생성한다. `npm run preview`로 빌드를 확인한다.

| 파일 | 변경할 내용 |
| --- | --- |
| main.js | Phaser 게임 설정 |
| DungeonScene.js | 입구와 방 전환, 이동과 충돌, 플레이 시간 |
| stages.js | 스테이지 지형, 장애물과 몬스터 좌표 |
| crypt.js | 묘실 배경과 조명 그리기 |
| actors.js | PNG 로딩, 방향별 프레임, 몬스터 배치 |
| input.js | 이동 키와 포커스 처리 |
| combat.js | 공격 판정, 투사체, 창 회수, 재사용 대기시간 |
| weapons.js | 무기별 체력, 피해량, 사거리와 공격 속도 |
| health.js | 100까지 빨간 체력 막대, 초과분은 금색으로 표시 |
| dash.js | 대시 이동, 잔상, 2초당 한 번씩 순차 충전 |
| hud.js, hud.css | 상단 상태창, 스테이지 경로, 현재 위치 |
| game.css | 입구 타일과 공격 효과 |

게임 좌표는 타일 단위이며 캐릭터의 발을 기준으로 한다. Phaser는 캐릭터와 몬스터를 투명 캔버스에 렌더링한다. 묘실 배경은 별도의 Canvas 2D에 그리고, 버튼과 허수아비 및 공격 효과는 HTML과 CSS를 사용한다. 원본 PNG는 `src/jaemin/assets/`에서 관리한다.

- `player/` 플레이어와 무기별 동작 시트
- `monsters/` 일반 몬스터와 라인업
- `bosses/` 보스
- `maps/` 던전 배경과 레이아웃
- `weapons/`, `effects/`, `ui/` 독립 무기 이미지, 효과, 화면 요소

새 캐릭터는 `actors.js`의 로딩 경로와 등록 목록도 함께 수정한다.

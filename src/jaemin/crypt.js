function polygon(ctx, points, fill, stroke) {
  ctx.beginPath();
  for (const [x,y] of points) ctx.lineTo(x,y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

function paintFloor(stage, ctx, rect, glow, skull) {
  const { theme, light } = stage;
  const ink = "#100e20";
  const poly = (points,fill,stroke) => polygon(ctx,points,fill,stroke);
  const carpet = (x,y,w,h,base,edge) => {
    rect(x,y,w,h,ink);
    rect(x,y+2,w,h-4,base);
    for (const line of [y+5,y+h-6]) {
      rect(x,line,w,1,edge);
      for (let i=x+12; i<x+w; i+=24) rect(i-2,line-1,4,3,edge);
    }
  };
  const ring = (radius,sides,fill,stroke) => {
    const points = Array.from({length:sides}, (_,i) => {
      const a=i*2*Math.PI/sides;
      return [radius*Math.cos(a),radius*Math.sin(a)];
    });
    poly(points,fill,stroke);
  };
  ctx.save();
  rect(24,24,456,360,stage.tint);
  ctx.translate(252,204);
  if (theme === "shadow") {
    // 양쪽 모두 중심선에서 같은 거리와 같은 엄폐 조건을 갖는다.
    for (let i=0; i<105; i++) {
      const x=(i*83)%223, y=(i*i*31)%350-175;
      for (const side of [-1,1]) rect(side*x,y,1,1,"#e0b5ffa0");
    }
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      for (const offset of [0,8]) {
        poly([[0,-147],[104+offset,-45],[188+offset,-45],[212+offset,0],[188+offset,45],[104+offset,45],[0,147]],null,"#9869ed85");
      }
      glow(144,0,52,"#8733e088");
      poly([[115,0],[144,-24],[173,0],[144,24]],ink,light);
      poly([[131,0],[144,-13],[157,0],[144,13]],side===1 ? "#422568" : "#e7daff",light);
      ctx.restore();
    }
    glow(0,0,172,"#722bf066");
    rect(-1,-180,2,360,"#bd87ff80");
    for (const r of [97,92,71,66]) ring(r,96,ink,light);
    for (let i=0;i<32;i++) {
      rect(-1,-88,2,i%4===0?13:5,light);
      ctx.rotate(Math.PI/16);
    }
    // 서로 반사된 두 개의 초승달
    for (const color of ["#c4adff","#6d3fc1"]) {
      ctx.fillStyle=color;
      ctx.beginPath(); ctx.arc(0,0,55,-1.32,1.32);
      ctx.bezierCurveTo(41,19,41,-19,14,-53); ctx.fill();
      ctx.rotate(Math.PI);
    }
    ring(28,4,"#5929a6",light);
    ring(19,4,ink,"#e0caff");
    ring(7,4,"#fbebff");
  } else if (theme === "commander") {
    const gold = "#dfa36b";
    carpet(-228,-33,456,66,"#531632",gold);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      for (const y of [-1,1]) {
        ctx.save();
        ctx.scale(1,y);
        // 광맥은 바닥에만 그려 이동 경로를 가리지 않는다.
        for (const [x,h] of [[69,63],[130,109]]) {
          glow(x,h,24,"#cc26ff59");
          poly([[x-15,h-7],[x-3,h],[x+2,h-2],[x+15,h+6]],null,"#e067f5");
          poly([[x+1,h-2],[x+5,h-10],[x+4,h-13]],null,"#ad3ecf");
        }
        ctx.restore();
      }
      ctx.translate(152,0);
      ring(21,10,"#351127",gold);
      ring(17,10,"#551932",gold);
      poly([[6,-10],[-6,0],[6,10],[2,0]],gold);
      ctx.restore();
    }
    // 겹친 두 삼각형과 여섯 해골 인장
    glow(0,0,132,"#ce28f753");
    ring(94,96,"#220d31e6","#ee71bc");
    for (const r of [90,74,61,57]) ring(r,96,null,"#bd50ab");
    ctx.save();
    for (let i=0;i<36;i++) {
      rect(-1,-70,2,5,"#bc54bc");
      rect(1,-69,2,1,i%2 ? "#ec79d1" : "#883eb2");
      ctx.rotate(Math.PI/18);
    }
    ctx.rotate(-Math.PI/2);
    for (let i=0;i<2;i++) {
      ring(57,3,"#8d368322","#ff77ce");
      ctx.rotate(Math.PI);
    }
    ctx.restore();
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      ctx.save();
      ctx.translate(Math.round(82*Math.sin(a)),Math.round(-82*Math.cos(a)));
      glow(0,0,21,"#ff45b976");
      ring(10,16,ink,"#fe75c2");
      skull(-5,-4,"#ff91cc");
      ctx.restore();
      ctx.save();
      ctx.rotate(a+Math.PI/6);
      poly([[0,-91],[5,-82],[0,-75],[-5,-82]],"#ff93be");
      ctx.restore();
    }
    ring(18,6,"#50134e","#ec68c5");
    glow(0,0,38,"#de36ef93");
    skull(-5,-4,"#ffaacd");
  } else {
    carpet(-228,-26,456,52,"#501e32aa","#ac8156");
    for (const r of [50,45,32]) ring(r,64,"#242232",light);
    for (let i=0;i<16;i++) {
      rect(-1,-42,2,6,light);ctx.rotate(Math.PI/8);
    }
    ctx.scale(2,2); skull(-5,-5,light);
  }
  ctx.restore();
}

function paintFixture(ctx, fixture, stage, rect, glow, skull) {
  const { type, x, y, w, h } = fixture;
  const { light } = stage;
  const width = w*24, height = h*24;
  const ink = "#100e1b", brass = "#dca360";
  const poly = (points,fill,stroke) => polygon(ctx,points,fill,stroke);
  ctx.save();
  ctx.translate(x*24,y*24);
  rect(-2,3,width+4,height+1,"#09071790");
  rect(0,0,width,height,ink);
  switch (type) {
    case "tomb":
      rect(2,1,20,43,"#706a76"); rect(2,1,20,2,"#aea499");
      rect(4,4,16,36,"#383543"); rect(6,6,12,32,"#55505c");
      skull(7,8,"#d2c5a9"); rect(11,20,2,15,"#b3a28a"); rect(7,24,10,2,"#b3a28a");
      break;
    case "pillar":
      rect(0,-6,24,30,ink); rect(2,17,20,5,"#777180"); rect(4,2,16,15,"#504d60");
      rect(6,2,3,14,"#777383"); rect(15,2,3,14,"#343341");
      rect(1,-5,22,9,"#777385"); rect(2,-4,20,2,"#b4a9a3");
      rect(3,3,18,2,"#34303d"); rect(3,15,18,2,light);
      break;
    case "mirror":
      glow(12,10,36,light+"66");
      poly([[2,38],[2,4],[12,-5],[22,4],[22,38],[12,46]],"#281448",light);
      poly([[4,6],[12,-1],[12,42],[4,37]],light);
      rect(8,6,8,27,ink); rect(10,10,2,14,"#e8ddff");
      rect(0,44,24,3,"#71687b");
      break;
  }
  ctx.restore();
}

// 정적인 석재와 조명은 방에 들어올 때 한 번만 그린다.
export function paintCrypt(room, stage, stageIndex) {
  const rows = stage.map.length;
  const columns = stage.map[0].length;
  const gateX = columns - 1;
  const canvas = document.createElement("canvas");
  canvas.className = "crypt";
  canvas.width = columns * 24;
  canvas.height = rows * 24;
  const ctx = canvas.getContext("2d");
  const rect = (x,y,w,h,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  };
  const glow = (x,y,r,color) => {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,"transparent");
    rect(x-r,y-r,r*2,r*2,gradient);
  };
  const { light, theme } = stage;
  const ink = "#11121e";
  const skull = (x,y,color) => {
    rect(x+1,y,8,7,color);
    rect(x,y+2,10,4,color);
    rect(x+2,y+7,6,2,color);
    rect(x+1,y+3,3,2,ink);
    rect(x+6,y+3,3,2,ink);
    rect(x+4,y+6,2,1,ink);
  };
  for (let y=0; y<rows; y++) for (let x=0; x<columns; x++) {
    ctx.setTransform(1,0,0,1,x*24,y*24);
    const u = stage.role ? Math.min(x,gateX-x) : x;
    const seed = (u*53 + y*97 + u*y*11 + stageIndex*31) % 113;
    rect(0,0,24,24,"#242432");
    if (!x || !y || x===gateX || y===rows-1) {
      rect(0,0,24,24,ink);
      rect(1,1,22,8,"#585568");
      rect(1,1,22,2,"#7b7581");
      rect(2,10,20,11,"#353342");
      rect(3,10,18,2,"#464657");
      if ((!y || y===rows-1) && x%4===2) {
        rect(5,6,14,15,ink);
        skull(7,8,"#adaa9d");
      }
      continue;
    }
    rect(0,0,23,23,["#414150","#40404e","#393a49","#454451"][seed%4]);
    rect(1,0,21,1,"#525262");
    rect(1,21,21,2,"#323344");
    rect(3+seed%11,4+seed%13,4,2,"#19192b33");
    if (seed%7===0) {
      rect(8,0,1,5,"#242432"); rect(9,5,3,1,"#242432"); rect(12,6,1,3,"#242432");
    }
    if (theme === "crypt" && seed%17===1 && y!==8 && Math.abs(x-10)+Math.abs(y-8)>4) {
      skull(7,7,"#999487");
      rect(3,17,8,2,"#a19a88"); rect(14,16,6,2,"#877f74");
    }
  }
  ctx.resetTransform();
  paintFloor(stage, ctx, rect, glow, skull);
  for (const fixture of stage.fixtures) paintFixture(ctx, fixture, stage, rect, glow, skull);
  if (theme === "commander") {
    paintThroneHall(ctx, rect, glow, skull);
  } else for (const x of [36,468]) for (const y of [42,150,258,366]) {
    rect(x-6,y,12,10,ink); rect(x-7,y,14,3,"#b4865d");
    rect(x-4,y-8,8,8,light); rect(x-2,y-13,4,13,light);
    glow(x,y-4,60,light+"99"); rect(x-2,y-6,4,6,"#fff6cd");
  }
  room.prepend(canvas);
}

// 기존 24px 타일에 맞춘 5층 전용 벽 장식과 화로
function paintThroneHall(ctx, rect, glow, skull) {
  const ink = "#171020", brass = "#c18759";
  const poly = (points,fill,stroke) => polygon(ctx,points,fill,stroke);
  // 왕좌 구역만 어둡게 눌러 타일 줄눈과 중앙 마법진을 살린다.
  poly([[202,25],[302,25],[321,42],[321,88],[305,104],[199,104],[183,88],[183,42]],
    "#431b4055","#835471");
  poly([[206,29],[298,29],[317,46],[317,86],[303,100],[201,100],[187,86],[187,46]],
    null,"#55364e");
  glow(252,69,49,"#9c356947");

  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(side === 1 ? 0 : 504,0);
    ctx.scale(side,1);
    // 바닥에 새긴 해골 부조와 보호 문양
    poly([[198,43],[207,34],[216,43],[216,66],[198,66]],"#2d2233","#695368");
    rect(200,65,14,3,"#8a6d83");
    skull(202,46,"#9e8097");
    rect(205,57,4,6,"#705970");
    for (const y of [73,84,95]) {
      poly([[197,y-3],[200,y],[197,y+3],[194,y]],"#a575ac");
      rect(202,y-1,4,2,"#744d80");
    }
    glow(198,79,24,"#c641e947");
    // 왕좌 옆 독립 촛대
    rect(172,108,14,4,ink);
    rect(175,105,8,3,brass);
    rect(178,87,2,18,brass);
    rect(172,86,14,2,brass);
    for (const dx of [-5,0,5]) {
      const y = dx ? 81 : 77;
      rect(179+dx,y,2,86-y,"#e3bfcb");
      glow(180+dx,y-2,14,"#fa4fffce");
      rect(179+dx,y-4,2,4,"#fff3ff");
    }
    // 해골 깃발과 사슬
    poly([[101,15],[134,15],[134,71],[126,66],[118,84],[110,66],[101,71]],"#721737","#c35859");
    rect(98,13,40,3,brass);
    ctx.save();
    ctx.translate(108,34);
    ctx.scale(2,2);
    skull(0,0,"#f28992");
    ctx.restore();
    for (let i=0;i<13;i++) {
      const y=17+Math.round(18*Math.sin(i*Math.PI/12));
      rect(143+i*4,y,5,3,brass);
      rect(144+i*4,y+1,3,1,ink);
    }
    // 서쪽은 펼친 마도서, 동쪽은 물약
    rect(140,81,41,5,ink);
    rect(142,80,37,3,"#986245");
    for (const x of [144,173]) rect(x,86,4,6,"#563343");
    if (side === 1) {
      for (const x of [147,160]) {
        rect(x,68,12,12,"#e7c292");
        for (const y of [70,73,76]) rect(x+2,y,8,1,"#945652");
      }
      glow(146,73,28,"#ffac5555");
    } else {
      for (const [x,color] of [[150,"#f69456"],[160,"#cb62ed"],[170,"#814cf8"]]) {
        rect(x,69,3,8,color);
        rect(x-2,73,7,7,color);
        rect(x-1,74,2,3,"#fff5e1");
        glow(x,75,12,color+"80");
      }
    }
    for (const y of [120,307]) {
      const x=36;
      rect(x-11,y,22,20,ink);
      rect(x-8,y,16,17,"#604767");
      rect(x-6,y,3,15,"#b886a9");
      rect(x-11,y-3,22,5,"#b18499");
      glow(x,y-10,52,"#c727ffc4");
      poly([[x-7,y-4],[x-9,y-16],[x-4,y-13],[x,y-26],[x+3,y-12],[x+8,y-17],[x+6,y-4]],"#f269ff");
      rect(x-2,y-13,5,9,"#fff1ff");
    }
    for (const [x,y] of [[47,142],[35,362],[46,368],[55,355]]) skull(x,y,"#c9a7a1");
    ctx.restore();
  }
}

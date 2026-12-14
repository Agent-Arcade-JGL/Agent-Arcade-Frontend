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
    const gold="#e2b869";
    carpet(-228,-36,456,72,"#771e35",gold);
    for (const x of [-144,144]) {
      // 결투장 양쪽의 문장은 서로 마주 보도록 그린다.
      ctx.save();
      ctx.translate(x,0);
      ctx.scale(-Math.sign(x),1);
      ring(24,8,"#341323",gold);
      ring(19,8,"#771e35",gold);
      poly([[-8,-12],[8,0],[-8,12],[-3,0]],gold);
      ctx.restore();
      poly([[x-15,-190],[x+15,-190],[x+15,-143],[x,-128],[x-15,-143]],"#a22c3c",gold);
      rect(x-19,-192,38,4,gold);
      rect(x-2,-181,4,37,gold); rect(x-10,-170,20,4,gold);
    }
    glow(0,0,135,"#ff791346");
    for (const r of [96,90,73]) ring(r,12,"#291723",gold);
    for (let i=0;i<12;i++) {
      poly([[0,-89],[4,-82],[0,-75],[-4,-82]],gold);
      ctx.rotate(Math.PI/6);
    }
    for (const side of [-1,1]) {
      ctx.save(); ctx.rotate(side*Math.PI/4);
      poly([[0,-69],[4,-59],[4,38],[-4,38],[-4,-59]],"#bfb2a5",gold);
      rect(-14,37,28,5,gold); rect(-3,42,6,16,gold); ctx.restore();
    }
    poly([[-32,-31],[32,-31],[29,12],[0,38],[-29,12]],"#962b37",gold);
    poly([[-26,-24],[26,-24],[23,10],[0,31],[-23,10]],"#471622",gold);
    ctx.scale(3,3); skull(-5,-4,gold);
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
    case "dais":
      for (let i=0;i<3;i++) {
        rect(i*5,61-i*8,120-i*10,4,"#766476");
        rect(i*5,61-i*8,120-i*10,1,brass);
      }
      poly([[29,45],[29,-6],[46,2],[60,-16],[74,2],[91,-6],[91,45]],ink,brass);
      poly([[40,40],[40,8],[60,-6],[80,8],[80,40]],"#92233e",brass);
      for (const edge of [29,81]) {
        rect(edge,25,10,21,"#956937"); skull(edge,22,"#ffe1a3");
      }
      rect(40,32,40,7,"#56142e"); rect(40,32,40,2,"#d24958");
      for (const edge of [12,106]) {
        rect(edge,17,3,24,brass);glow(edge,14,19,"#ff8833aa");rect(edge,10,3,8,"#fff1af");
      }
      skull(55,9,"#ffdd87");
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
  for (const x of [36,468]) for (const y of [42,150,258,366]) {
    rect(x-6,y,12,10,ink); rect(x-7,y,14,3,"#b4865d");
    rect(x-4,y-8,8,8,light); rect(x-2,y-13,4,13,light);
    glow(x,y-4,60,light+"99"); rect(x-2,y-6,4,6,"#fff6cd");
  }
  room.prepend(canvas);
}

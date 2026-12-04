import { drawAllyArt, drawEnemyArt } from './art';

type Point = [number, number, number];
type Pixel = [number, number];
type Paint = string | CanvasGradient;

const WIDTH = 960;
const HEIGHT = 800;
const radians = Math.PI / 180;
const mix = (a: Point, b: Point, t: number): Point => a.map((v, i) => v + (b[i] - v) * t) as Point;
const loop = (n: number, run: (i: number) => void) => { for (let i = 0; i < n; i++) run(i); };

function direction(a: Point, b: Point): Point {
  const d: Point = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const length = Math.hypot(...d);
  return [d[0] / length, d[1] / length, d[2] / length];
}

export function mountArchiveGate(canvas: HTMLCanvasElement, quiet: boolean) {
  const output = canvas.getContext('2d');
  const background = document.createElement('canvas');
  const sprite = document.createElement('canvas');
  const scene = background.getContext('2d');
  const ink = sprite.getContext('2d');
  const gate = canvas.closest<HTMLElement>('.archive-gate');
  if (!output || !scene || !ink || !gate) return;
  background.width = WIDTH;
  background.height = HEIGHT;
  sprite.width = 300;
  sprite.height = 320;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lookX = 0;
  let lookY = 0;
  let lastViewX = Infinity;
  let lastViewY = Infinity;
  let lastFrame = -Infinity;
  let lastTime = 0;
  const pointer = { x: 0, y: 0 };
  let camera: Point = [0, 0, 0];
  let forward: Point = [0, 0, 1];
  let right: Point = [1, 0, 0];
  let up: Point = [0, 1, 0];

  const line = (ctx: CanvasRenderingContext2D, pts: Pixel[], stroke: string, width = 1) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  const shape = (ctx: CanvasRenderingContext2D, pts: Pixel[], fill: Paint, stroke?: string) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  };

  const project = ([x, y, z]: Point): Pixel => {
    const d: Point = [x - camera[0], y - camera[1], z - camera[2]];
    const dot = (v: Point) => d[0] * v[0] + d[1] * v[1] + d[2] * v[2];
    const f = 1000 / Math.max(1, dot(forward));
    return [509 + dot(right) * f, 414 - dot(up) * f];
  };

  const gradient = (ctx: CanvasRenderingContext2D, a: number, b: number, top: string, bottom: string) => {
    const g = ctx.createLinearGradient(0, a, 0, Math.max(a + 1, b));
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  };

  const face = (ctx: CanvasRenderingContext2D, points: Point[], top: string, bottom = top, stroke?: string) => {
    const pts = points.map(project);
    const ys = pts.map((p) => p[1]);
    shape(ctx, pts, gradient(ctx, Math.min(...ys), Math.max(...ys), top, bottom), stroke);
  };

  const box = (ctx: CanvasRenderingContext2D, x: number, y: number, z: number, w: number, h: number, d: number, colors: [string, string, string, string]) => {
    const [front, side, top, shade] = colors;
    face(ctx, [[x+w,y+h,z],[x+w,y+h,z+d],[x+w,y,z+d],[x+w,y,z]], side, shade);
    face(ctx, [[x,y+h,z],[x+w,y+h,z],[x+w,y,z],[x,y,z]], front, shade);
    face(ctx, [[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]], top, front);
  };

  const light = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r, y-r, r*2, r*2);
  };

  function roof(y: number, w: number, depth: number, rise: number, z: number) {
    const eave: Point[] = [[-w/2,y,z], [w/2,y,z], [w/2,y,z+depth], [-w/2,y,z+depth]];
    const ridge: Point[] = [[-w*.31,y+rise,z+depth*.48], [w*.31,y+rise,z+depth*.48]];
    const surface = (front: Point, rear: Point, v: number) => {
      const p = mix(front, rear, v);
      p[1] -= Math.sin(v * Math.PI) * rise * .22;
      return p;
    };
    function slope(a: Point, b: Point, c: Point, d: Point, side: boolean) {
      for (let v = 5; v >= 0; v--) {
        const lo = v / 6, hi = (v+1) / 6;
        const pts = [surface(a,d,lo), surface(b,c,lo), surface(b,c,hi), surface(a,d,hi)];
        face(scene!, pts, side ? '#34545b' : '#52757a', side ? '#203d4b' : '#294951');
      }
      loop(side ? 19 : 34, (i) => {
        const t = (i+.45) / (side ? 19 : 34);
        const a2 = mix(a, b, t), b2 = mix(d, c, t);
        const rib = Array.from({ length: 8 }, (_, j) => project(surface(a2, b2, j / 7)));
        line(scene!, rib, '#122e3ce5', 3.1);
        line(scene!, rib.map(([x, y]) => [x-1.2,y-.7]), side ? '#628b8666' : '#8fb3a39c', 1.1);
      });
      line(scene!, [project(a),project(b)], '#d6af68', 3);
      line(scene!, [project([a[0],a[1]-.11,a[2]]),project([b[0],b[1]-.11,b[2]])], '#432f2e', 6);
    }
    slope(eave[1], eave[2], ridge[1], ridge[1], true);
    slope(eave[0], eave[1], ridge[1], ridge[0], false);
    line(scene!, [project(ridge[0]), project(ridge[1])], '#c6b480', 3);
  }

  function lantern(x: number, y: number, z: number, size = .32) {
    const [px,py] = project([x,y,z]);
    light(scene!,px,py+9,120,'#ffb75557');
    line(scene!,[project([x,y+.42,z]),project([x,y,z])],'#b39163',1.2);
    box(scene!,x-size/2,y-.55,z,size,.55,size*.75,['#ffd28a','#bd753e','#ffe6a5','#d09354']);
    loop(3,(i) => line(scene!,[project([x-size*.3+i*size*.29,y,z-.005]),project([x-size*.3+i*size*.29,y-.55,z-.005])],'#8f553e8c'));
    line(scene!,[project([x-size/2,y-.56,z]),project([x+size/2,y-.56,z])],'#57392f',3);
  }

  function renderBackground() {
    const ctx = scene!;
    camera = [5.5 + lookX, 4.6 + lookY, -12.2];
    forward = direction(camera, [-.15,2.35,3.1]);
    right = direction([0,0,0], [forward[2],0,-forward[0]]);
    up = [forward[1]*right[2], forward[2]*right[0]-forward[0]*right[2], -forward[1]*right[0]];
    ctx.fillStyle = gradient(ctx,0,HEIGHT,'#081727','#315862');
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    const moon: Pixel = [705-lookX*12,114-lookY*8];
    light(ctx,...moon,170,'#b2d7ee3d');
    light(ctx,...moon,58,'#ffdf9d64');
    ctx.beginPath();ctx.arc(...moon,32,0,Math.PI*2);ctx.fillStyle='#f9e9b3';ctx.fill();
    loop(48,(i) => {
      const x = (36+i*263.83)%WIDTH, y = 24+(i*173.37)%290;
      ctx.fillStyle = i%3 ? '#e3edd264' : '#fff1c997';
      ctx.fillRect(x,y,i%3?1:2,i%3?1:2);
    });
    loop(4,(i) => {
      const pts = Array.from({length:54},(_,n): Pixel => {
        const x = n*19;
        return [x,260+i*25+Math.sin(x*.008-i)*28+Math.sin(x*.021+i)*11];
      });
      pts.push([WIDTH,HEIGHT],[0,HEIGHT]);
      shape(ctx,pts,['#345862','#284955','#234352','#1d3646'][i]);
    });
    ctx.fillStyle=gradient(ctx,425,HEIGHT,'#2b4b59','#182a38');
    ctx.fillRect(0,425,WIDTH,HEIGHT-425);
    for (let z = 16; z >= -8; z--) for (let x = -12; x < 14; x++) {
      const xx=x+(z%2)*.5;
      const pts: Point[] = [[xx+.015,-.09,z+.02],[xx+.982,-.09,z+.02],[xx+.982,-.09,z+.98],[xx+.015,-.09,z+.98]];
      face(ctx,pts,(x*z+200)%4===0?'#53767a':'#3f5f6b',(x+z)%3===0?'#2f4e58':'#365661','#233948');
    }
    face(ctx,[[-3.1,-.06,-2.44],[4.77,-.06,-2.46],[5.07,-.06,-.66],[-3.31,-.06,-.55]],'#18333a23','#17273293');
    face(ctx,[[-4.47,-.06,2.43],[4.08,-.06,2.47],[5.03,-.06,8.53],[-4.22,-.06,8.43]],'#203b4450','#1f303b7a');
    const stone: [string,string,string,string]=['#77938d','#54797e','#9aada0','#536c71'];
    const wood: [string,string,string,string]=['#987356','#684e48','#c79969','#594340'];
    box(ctx,-4.3,.02,2.7,8.4,.21,5.1,stone);
    box(ctx,-4.1,.22,3.03,8,.2,4.75,stone);
    box(ctx,-3.88,.42,3.35,7.55,.23,4.35,stone);
    box(ctx,-3.69,.65,3.7,7.15,3.25,3.75,['#77594a','#765d51','#b88a60','#3d3e48']);
    for (let bay=0;bay<4;bay++) {
      const x=-3.49+bay*1.72;
      face(ctx,[[x,3.45,3.67],[x+1.48,3.45,3.67],[x+1.48,.82,3.67],[x,.82,3.67]],'#7a4e41','#d89454');
      loop(5,(i)=>line(ctx,[project([x+.17+i*.28,3.47,3.655]),project([x+.17+i*.28,.81,3.655])],'#543d3a',1.8));
      loop(5,(i)=>line(ctx,[project([x,1.15+i*.43,3.65]),project([x+1.48,1.15+i*.43,3.65])],'#543c36',1.7));
      box(ctx,x-.15,.69,3.5,.15,3.03,.23,wood);
    }
    for (let bay=0;bay<2;bay++) {
      const z=3.98+bay*1.64;
      face(ctx,[[3.48,3.44,z],[3.48,3.44,z+1.42],[3.48,.88,z+1.42],[3.48,.88,z]],'#625857','#b88458');
      loop(5,(i)=>line(ctx,[project([3.49,1.12+i*.45,z]),project([3.49,1.12+i*.45,z+1.42])],'#574244',1.5));
      loop(4,(i)=>line(ctx,[project([3.49,3.45,z+.21+i*.32]),project([3.49,.87,z+.21+i*.32])],'#604741',1.5));
      box(ctx,3.4,.68,z-.1,.21,3.1,.15,wood);
    }
    box(ctx,-3.81,3.49,3.51,7.46,.26,4.1,wood);
    box(ctx,-.92,3.11,3.4,1.87,.4,.13,['#61534a','#6f5540','#dcb777','#3d3437']);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const x of [-2.5, -.7, 1, 2.7]) {
      const [windowX, windowY] = project([x, 1.96, 3.66]);
      light(ctx, windowX, windowY, 69, '#f29a4d35');
      const [floorX, floorY] = project([x, -.03, 2.4]);
      ctx.save();
      ctx.translate(floorX, floorY);
      ctx.scale(1, .38);
      light(ctx, 0, 0, 110, '#e69a4e40');
      ctx.restore();
    }
    ctx.restore();
    const sign = project([.015,3.25,3.38]);
    ctx.font='800 14px Microsoft YaHei, sans-serif';ctx.textAlign='center';ctx.fillStyle='#f0ce8e';ctx.fillText('梗图档案馆',...sign);
    roof(3.83,8.6,5.35,1.34,3.04);
    roof(4.93,5.9,3.7,.67,3.92);
    lantern(-2.92,3.36,3.13);lantern(2.76,3.33,3.12);lantern(3.56,3.32,5.03,.28);
    for (const [x,z] of [[-4.7,4.9],[4.26,5.36],[4.6,6.34],[-4.45,7.2]]) {
      box(ctx,x,0,z,.68,.33,.68,stone);
      const p=project([x+.3,.78,z+.28]);
      loop(10,(i)=>{
        const a=i*2.399;
        const px=p[0]+Math.cos(a)*(12+i*1.9),py=p[1]+Math.sin(a)*(7+i);
        light(ctx,px,py,12,i%2?'#355f55c9':'#64937ab0');
        ctx.beginPath();ctx.ellipse(px,py,10+i*.7,6+i*.5,a%1,0,2*Math.PI);
        ctx.fillStyle=['#3e7066','#558776','#6a9a7f'][i%3];ctx.fill();
      });
    }
  }

  function actor(name: 'milkfrog' | 'shieldDog' | 'meowl', at: Point, size: number, time: number, still: boolean, laughPulse = 0) {
    const ctx = output!;
    const art = ink!;
    const [x,y] = project(at);
    art.clearRect(0,0,sprite.width,sprite.height);
    art.save();
    art.translate(150,189 - laughPulse * 3);
    const laughScale = name === 'milkfrog' ? 1 + laughPulse * .035 : 1;
    art.scale(1.68 * laughScale,1.68 * (1 + laughPulse * .018));
    if (name === 'meowl') drawEnemyArt(art,'meowl',still ? 0 : time,'idle',1);
    else drawAllyArt(art,name,time,name === 'milkfrog' ? 'laugh' : 'idle',0,still ? undefined : name==='milkfrog' ? 1 : 4);
    art.restore();
    art.globalCompositeOperation = 'source-atop';
    const lighting = art.createLinearGradient(94,103,216,282);
    lighting.addColorStop(0,'#d9f4ff45');lighting.addColorStop(.33,'#ffe4ad27');
    lighting.addColorStop(.63,'#ba825612');lighting.addColorStop(1,'#193c617d');
    art.fillStyle=lighting;art.fillRect(0,0,300,320);
    art.globalCompositeOperation='source-over';
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate((name==='meowl' ? 4*Math.sin(time*1.45) : .8*Math.sin(time*2.4)) * radians);
    const depth = size / 300;
    ctx.shadowBlur=name==='meowl'?12:8;
    ctx.shadowColor='#132c3c7d';
    ctx.shadowOffsetX=5;ctx.shadowOffsetY=6;
    ctx.drawImage(sprite,-size/2,-189*depth,size,320*depth);
    ctx.restore();
  }

  function desk() {
    const ctx = output!;
    const x=-3.0,y=.05,z=-2.15,w=7.52,d=1.1;
    const casing: [string,string,string,string]=['#765447','#4f3a38','#b8895f','#382d36'];
    box(ctx,x,y,z,w,1.3,d,casing);
    box(ctx,x-.09,1.31,z-.095,w+.18,.17,d+.19,['#bd9267','#8a5b44','#d4ab74','#795744']);
    loop(13,(i)=>{
      const hx=x+.17+i*.56;
      line(ctx,[project([hx,1.29,z-.005]),project([hx,.07,z-.005])],'#d0a27955',2);
      line(ctx,[project([hx+.024,1.29,z-.012]),project([hx+.024,.07,z-.012])],'#322b32a6');
    });
    const label: Point[]=[[.05,1.02,z-.012],[1.67,1.02,z-.012],[1.67,.62,z-.012],[.05,.62,z-.012]];
    face(ctx,label,'#886746','#594537','#d0a163');
    const [tx,ty]=project([.86,.75,z-.014]);
    ctx.save();
    ctx.translate(tx,ty);ctx.rotate(5*radians);
    ctx.font='900 18px Microsoft YaHei, sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe2a3';ctx.fillText('夜班签到',0,0);
    ctx.restore();
  }

  // 值班台上的签到小物，放在奶蛙右侧，避免遮挡奶蛙
  function deskProps(time: number, still: boolean) {
    const ctx = output!;
    const top = 1.35;
    // 纸堆
    loop(3,(i)=>{
      const dy = top + .012 + i * .02;
      const dx = i * .014;
      face(ctx,[[.84+dx,dy,-1.74],[1.34+dx,dy,-1.7],[1.34+dx,dy,-1.32],[.84+dx,dy,-1.36]],'#f4e8c9','#dbc7a0','#8d7b5e');
      line(ctx,[project([.92+dx,dy,-1.55]),project([1.24+dx,dy,-1.53])],'#b7a58266',1);
    });
    // 马克杯
    const [mx,my] = project([.36,top,-1.58]);
    const cup = ctx.createLinearGradient(mx-9,my-24,mx+9,my);
    cup.addColorStop(0,'#f7edd7');cup.addColorStop(1,'#c9b088');
    ctx.fillStyle=cup;
    ctx.beginPath();ctx.roundRect(mx-8,my-20,16,18,4);ctx.fill();
    ctx.strokeStyle='#5b4836';ctx.lineWidth=1.4;ctx.stroke();
    ctx.beginPath();ctx.arc(mx+9,my-11,5,-1.35,1.35);ctx.stroke();
    if (!still) {
      const wob = Math.sin(time*2.2)*2.6;
      ctx.strokeStyle='#f7ecd066';ctx.lineWidth=1.6;
      ctx.beginPath();
      ctx.moveTo(mx-3+wob,my-23);
      ctx.bezierCurveTo(mx-9+wob,my-32,mx+5+wob,my-37,mx-1+wob,my-47);
      ctx.stroke();
    }
    // 值班铃
    const [bx,by] = project([.06,top,-1.56]);
    ctx.fillStyle='#d9b46a';
    ctx.beginPath();ctx.ellipse(bx,by,8,3.2,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#f0d596';
    ctx.beginPath();ctx.arc(bx,by-1,5.4,Math.PI,0);ctx.fill();
    ctx.fillStyle='#8a6a36';
    ctx.fillRect(bx-1,by-10,2,4);
    // 印章与印泥
    const [sx,sy] = project([.62,top,-1.6]);
    ctx.fillStyle='#b2483c';
    ctx.beginPath();ctx.roundRect(sx-8,sy-5,16,5,1.5);ctx.fill();
    ctx.fillStyle='#8a3a30';
    ctx.beginPath();ctx.ellipse(sx,sy-5,8,2.6,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(sx+1,sy-7);ctx.rotate(-.18);
    ctx.fillStyle='#6b4a2f';ctx.fillRect(-2.6,-10,5.2,10);
    ctx.fillStyle='#d9b46a';ctx.beginPath();ctx.arc(0,-11,3,0,Math.PI*2);ctx.fill();
    ctx.restore();
    // 小盆栽
    const [px,py] = project([1.32,top,-1.6]);
    ctx.fillStyle='#8b5d43';
    ctx.beginPath();ctx.moveTo(px-6,py-9);ctx.lineTo(px+6,py-9);ctx.lineTo(px+4,py);ctx.lineTo(px-4,py);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#4a2f24';ctx.lineWidth=1.2;ctx.stroke();
    loop(4,(i)=>{
      ctx.beginPath();
      ctx.ellipse(px-3+(i%2)*6,py-14-i*1.5,4.2,2.4,-.8+i*.5,0,Math.PI*2);
      ctx.fillStyle=['#5f8f6a','#71a377','#517f60','#6b9a70'][i];
      ctx.fill();
    });
    light(ctx,bx,by-6,50,'#ffcf7a2e');
  }

  // 左侧前景：档案箱、散落纸张与绿植
  function foregroundProps(time: number, still: boolean) {
    const ctx = output!;
    const wood: [string,string,string,string] = ['#7a5a45','#4e3a33','#a97e55','#33282a'];
    box(ctx,-4.25,-.02,-2.6,.7,.6,.6,wood);
    box(ctx,-4.18,.58,-2.55,.64,.5,.54,['#856449','#54403a','#b0835b','#372b2d']);
    box(ctx,-3.52,-.02,-2.32,.48,.4,.48,['#6f5140','#4a3730','#9b7350','#30272a']);
    // 箱顶书堆
    box(ctx,-4.12,1.08,-2.52,.34,.12,.28,['#b8553f','#7d3327','#d06b50','#5a251d']);
    box(ctx,-4.1,1.2,-2.5,.3,.1,.24,['#4f7f76','#345a55','#6fa096','#27413f']);
    box(ctx,-4.06,1.3,-2.48,.26,.09,.2,['#d9b46a','#a17f3f','#f0cf8a','#7a5c28']);
    const [lx,ly] = project([-3.9,.32,-2.6]);
    ctx.fillStyle='#e8d9b0';ctx.fillRect(lx-9,ly-5,18,10);
    ctx.fillStyle='#8b6b3f';ctx.fillRect(lx-9,ly+1,18,2);
    face(ctx,[[-3.5,-.03,-2.98],[-3.06,-.03,-2.9],[-2.98,-.03,-2.66],[-3.42,-.03,-2.74]],'#e9dcbb','#cfbd96','#7d6d52');
    face(ctx,[[-3.28,-.03,-2.9],[-2.86,-.03,-2.84],[-2.8,-.03,-2.64],[-3.2,-.03,-2.7]],'#f2e6c8','#d9c7a0','#8d7b5e');
    const sway = still ? 0 : Math.sin(time*1.3)*.08;
    const [px,py] = project([-3.12,.72,-2.2]);
    ctx.fillStyle='#7d523d';
    ctx.beginPath();ctx.moveTo(px-9,py-12);ctx.lineTo(px+9,py-12);ctx.lineTo(px+6,py);ctx.lineTo(px-6,py);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#4a2f24';ctx.lineWidth=1.4;ctx.stroke();
    loop(6,(i)=>{
      ctx.beginPath();
      ctx.ellipse(px-8+(i%3)*8,py-20-Math.floor(i/3)*9,6,3.4,-.9+i*.35+sway,0,Math.PI*2);
      ctx.fillStyle=['#527f5f','#5f9270','#467257','#6aa07c','#3f6b52','#58876a'][i];
      ctx.fill();
    });
    light(ctx,px,py-10,46,'#ffcf7a22');
    light(ctx,lx,ly-12,78,'#ffcf7a1e');
  }

  // 柜台正面的便签与胶带
  function counterNotes() {
    const ctx = output!;
    const z=-2.168;
    face(ctx,[[-2.5,.98,z],[-1.74,.98,z],[-1.74,.62,z],[-2.5,.62,z]],'#efe2c0','#d8c7a2','#8d7b5e');
    const [nx,ny]=project([-2.12,.9,z-.002]);
    ctx.save();ctx.translate(nx,ny);ctx.rotate(-4*radians);
    ctx.fillStyle='#9c8056';
    loop(3,(i)=>{ctx.fillRect(-26,6+i*9,52,1.6);});
    ctx.restore();
    const [wx,wy]=project([-2.12,1.02,z-.003]);
    ctx.fillStyle='#c8a86a99';ctx.fillRect(wx-13,wy-4,26,8);
    face(ctx,[[-1.64,.9,z],[-1.06,.9,z],[-1.06,.64,z],[-1.64,.64,z]],'#e8d9b0','#cdbb94','#8d7b5e');
    const [n2x,n2y]=project([-1.35,.82,z-.002]);
    ctx.fillStyle='#8b6b3f';ctx.fillRect(n2x-13,n2y-3,26,1.4);ctx.fillRect(n2x-13,n2y+2,26,1.4);ctx.fillRect(n2x-13,n2y+7,18,1.4);
  }

  function paint(now: number) {
    if (!canvas.isConnected || now-lastFrame < 29) return;
    const still = quiet || reduced.matches;
    const t = still ? 0 : lastTime + Math.min((now - Math.max(lastFrame,now-60)) / 1000,.06);
    lastTime = t;
    lastFrame = now;
    lookX += ((still ? 0 : pointer.x) - lookX) * .14;
    lookY += ((still ? 0 : pointer.y) - lookY) * .14;
    if (Math.abs(lastViewX-lookX)+Math.abs(lastViewY-lookY)>.027 || (still && (lastViewX !== lookX || lastViewY !== lookY))) {
      lastViewX=lookX;lastViewY=lookY;
      renderBackground();
    }
    output!.drawImage(background,0,0);
    actor('meowl',[1.58 + Math.sin(t*.7)*.8,5.61 + Math.sin(t*2)*.22,-.5],170,t,still);
    actor('shieldDog',[1.67,1.55+Math.sin(t*1.9)*.035,-.42],295,t,still);
    const intro = still ? 1 : Math.min(1, t / 2.2);
    const pop = 1 - Math.pow(1 - intro, 3);
    // 奶蛙站在值班台后面，先画角色再由柜台遮住下半身
    const frogAt: Point = [-2.55, 1.52 + Math.sin(t*2.1)*.04 - (1 - pop) * .34, -.55];
    const frogSize = 402 * (.84 + .16 * pop);
    const laughPulse = still ? .65 : .5 + .5 * Math.sin(t * 5.6);
    actor('milkfrog', frogAt, frogSize, t, still, laughPulse);
    desk();
    counterNotes();
    deskProps(t, still);
    foregroundProps(t, still);
    if (!still) loop(22,(i)=>{
      const p=(t*(.058+(i%3)*.012)+i*.371)%1;
      const x=94+(i*79.61)%779+Math.sin(t*.71+i)*17,y=730-(i%2)*92-p*247;
      const opacity=Math.sin(p*Math.PI)*(.37+(i%7)*.07);
      output!.globalAlpha=opacity;
      light(output!,x,y,8+(i%3)*2,i%5?'#ffca718f':'#b5ecb689');
      output!.fillStyle=i%5?'#ffe1a2':'#d6ffdb';output!.fillRect(x,y,1.8,1.8);
      output!.globalAlpha=1;
    });
  }

  function tick(now: number) {
    if (!canvas.isConnected) return;
    paint(now);
    if (!quiet && !reduced.matches) requestAnimationFrame(tick);
  }
  gate.addEventListener('pointermove',(e)=>{
    if(e.pointerType !== 'mouse') return;
    const bounds=gate.getBoundingClientRect();
    pointer.x=((e.clientX-bounds.left)/bounds.width-.5)*1.05;
    pointer.y=(.5-(e.clientY-bounds.top)/bounds.height)*.44;
  });
  gate.addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0});
  tick(performance.now());
  gate.classList.add('scene-ready');
}

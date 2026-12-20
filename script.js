/* Stigm ergy Version 1.0 05/29/2026*/
const canvas = document.getElementById('canvas')
const ctx = canvas.getContext("2d")
const buffer = document.getElementById('buffer')
const btx = buffer.getContext('2d')
const ANT = document.getElementById("ant")
const antPics = {
  e:[[0,0],[750,750]],
  n:[[751,0],[750,750]],
  w:[[1496,0],[750,750]],
  s:[[2236,0],[750,750]],
  ne:[[0,786],[750,750]],
  nw:[[785,769],[750,750]],
  sw:[[1540,802],[750,750]],
  se:[[2309,793],[750,750]]
}
const ANT_SIZE = 10
ctx.globalAlpha = 1.0
ctx.lineWidth = 2
let TICK

const colors={
  dirt: '#b09050',
  mud: '#704020',
  granite: '#303060',
  basalt: '#401020',
  limestone: '#707070',
  shadow:'#302010',
  water: '#1040f0',
  fungus: '#a0f0d0',
  ant: ['#802020','#a040a0'],
  path: ['#402010','#502010','#602010','#702010','#802010','#902010','#a02010','#b02010','#c02010','#d02010'],
  dig: ['#303010','#304010','#305010','#306010','#307010','#308010','#309010','#30a010','#30b010','#30c010'],
  place: ['#302020','#302030','#302040','#302050','#302060','#302070','#302080','#302090','#3020a0','#3020b0']
  
}
const digColors = new Set(Object.values(colors.dig))
const placeColors = new Set(Object.values(colors.place))
const pathColors = new Set(Object.values(colors.path))
const blobs = {
  basalt:[40,20,4],
  limestone:[12,10,3],
  granite:[15,12,2],
  mud:[20,7,3],
  shadow:[20,10,4],
  water:[20,10,3],
  fungus:[5,5,2]
}
const pheromones = ["path","dig","place"]
const tools = ['erase','draw']
const worldPixels = {x:900,y:721}
const TILE_W = 4
const TILE_H = 4
const viewport = {
  x: Math.floor(canvas.width / 2)-115,
  y: Math.floor(canvas.height / 2)-90,
  w: Math.floor(canvas.width / TILE_W),
  h: Math.floor(canvas.height / TILE_H)
};
const world = Array.from({ length: worldPixels.y }, () =>
  Array.from({ length: worldPixels.x }, () => 0));
const entLayer = Array.from({ length: worldPixels.y }, () =>
  Array.from({ length: worldPixels.x }, () => ""));
const pherLayer = Array.from({ length: worldPixels.y }, () =>
  Array.from({ length: worldPixels.x }, () => ""));
const header = Array.from({ length: 5 }, () =>
  Array.from({ length: 5 }, () => ""));
let isDrawing = false
let isErasing = false
let pher = 0
let pherSel = pheromones[pher]
let tool = tools[1]
function draw(l,x,y,c,s){
  switch(l){
    case 0: 
      for(let i = 0;i<s+s;i++){
        for(let j = 0;j<s+s;j++){
          world[(y-(s/2))+j][(x-(s/2))+i] = c;
        }
      }
      break;
    case 1:
       for(let i = 0;i<s+s;i++){
        for(let j = 0;j<s+s;j++){
          entLayer[Math.floor(y-(s/2))+j][Math.floor(x-(s/2))+i] = c;
        }
      }
      break;  
    case 2:
      ctx.drawImage(c,x,y,20,20)
      break;
  }
}
function blob(x,y,s,c,a){
  const points = Array.from({ length: 16 }, () => Math.ceil(Math.random()*s));
  ctx.strokeStyle = c
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.moveTo((x-s),(y - (s/2)))
  ctx.bezierCurveTo(x-points[0],y-(points[1]/a),x-(points[2]/a),y-points[3],x-(s/a),y-s)
  ctx.bezierCurveTo(x+(points[2]/a),y-points[3],x+(points[4]/a),y-points[5],x+(s/a),y-s)
  ctx.bezierCurveTo(x+(points[4]/a),y-points[5],x+points[6],y-(points[7]/a),x+s,y-(s/a))
  ctx.bezierCurveTo(x+points[6],y-(points[7]/a),x+points[8],y+(points[9]/a),x+s,y + (s/a))
  ctx.bezierCurveTo(x+points[8],y+(points[9]/a),x+(points[10]/a),y+points[11],x+(s/a),y+s)
  ctx.bezierCurveTo(x+(points[10]/a),y+points[11],x-(points[12]/a),y+points[13],x-(s/a),y+s)
  ctx.bezierCurveTo(x-(points[12]/a),y+points[13],x-points[14],y+(points[15]/a),x-s,y+(s/a))
  ctx.bezierCurveTo(x-points[14],y+(points[15]/a),x-points[0],y-(points[1]/a),x-s,y - (s/a))
  ctx.stroke()
  ctx.closePath()
  ctx.fill()
  return
}

function init(){
  ctx.save()
  ctx.fillStyle = colors.limestone
  ctx.fillRect(0,0,900,720)
  for(let i = 0;i<900;i+=blobs.basalt[0]){
    blob(i+(Math.random()*blobs.basalt[1]),(Math.random()*(blobs.basalt[1]+40)),blobs.basalt[1],colors.basalt,blobs.basalt[2])
    blob(i+(Math.random()*blobs.basalt[1]),600+(Math.random()*(blobs.basalt[1]*6)),blobs.basalt[1],colors.basalt,blobs.basalt[2])
  }
  for(let i = 0;i<720;i+=blobs.basalt[0]){
    blob(Math.random()*(blobs.basalt[1]+90),i+(Math.random()*blobs.basalt[1]),blobs.basalt[1],colors.basalt,blobs.basalt[2])
    blob(900-Math.random()*(blobs.basalt[1]+90),i+(Math.random()*blobs.basalt[1]),blobs.basalt[1],colors.basalt,blobs.basalt[2])
  }
    for(let i = 0;i<blobs.fungus[0];i++){
    blob(Math.random()*900,Math.random()*720,blobs.fungus[1],colors.fungus,blobs.fungus[2])
  }
  ctx.beginPath()
  ctx.fillStyle = colors.mud
  ctx.arc(450,360,358,0,2 * Math.PI)
  ctx.fill()
  ctx.closePath()
  for(let i = 0;i<900;i+=blobs.granite[0]){
    blob(i+(Math.random()*blobs.granite[1]),(Math.random()*(blobs.granite[1]*blobs.granite[1])),blobs.granite[1],colors.granite,blobs.granite[2])
    blob(i+(Math.random()*blobs.granite[1]),720-(Math.random()*(blobs.granite[1]*blobs.granite[1])),blobs.granite[1],colors.granite,blobs.granite[2])
  }
  for(let i = 0;i<720;i+=blobs.granite[0]){
    blob(Math.random()*(blobs.granite[1]*blobs.granite[1]+90),i+Math.random()*blobs.granite[1],blobs.granite[1],colors.granite,blobs.granite[2])
    blob(900-Math.random()*(blobs.granite[1]*blobs.granite[1]+90),i+Math.random()*blobs.granite[1],blobs.granite[1],colors.granite,blobs.granite[2])
  }
  for(let i = 0;i<900;i+=blobs.limestone[0]){
    blob(i+(Math.random()*blobs.limestone[1]),(Math.random()*(blobs.limestone[1]*blobs.limestone[1]+90)),blobs.limestone[1],colors.limestone,blobs.limestone[2])
    blob(i+(Math.random()*blobs.limestone[1]),720-(Math.random()*(blobs.limestone[1]*blobs.limestone[1]+90)),blobs.limestone[1],colors.limestone,blobs.limestone[2])
  }
  for(let i = 0;i<720;i+=blobs.limestone[0]){
    blob(Math.random()*(blobs.limestone[1]*blobs.limestone[1]+180),i+Math.random()*blobs.limestone[1],blobs.limestone[1],colors.limestone,blobs.limestone[2])
    blob(900-Math.random()*(blobs.limestone[1]*blobs.limestone[1]+180),i+Math.random()*blobs.limestone[1],blobs.limestone[1],colors.limestone,blobs.limestone[2])
  }
  for(let i = 0;i<blobs.fungus[0]*5;i++){
    blob(Math.random()*900,Math.random()*720,blobs.fungus[1],colors.fungus,blobs.fungus[2])
  }
  ctx.beginPath()
  ctx.fillStyle = colors.dirt
  ctx.arc(450,360,246,0,2 * Math.PI)
  ctx.fill()
  ctx.closePath()
  for(let i = 0;i<blobs.shadow[0];i++){
    blob(Math.random()*900,Math.random()*720,blobs.shadow[1],colors.shadow,blobs.shadow[2])
  }
  for(let i = 0;i<blobs.mud[0];i++){
    blob(Math.random()*900,Math.random()*720,blobs.mud[1],colors.mud,blobs.mud[2])
  }
  for(let i = 0;i<blobs.fungus[0];i++){
    blob(Math.random()*900,Math.random()*720,blobs.fungus[1],colors.fungus,blobs.fungus[2])
  }
  for(let i = 0;i<blobs.water[0];i++){
    blob(Math.random()*900,Math.random()*720,blobs.water[1],colors.water,blobs.water[2])
  }
  ctx.fillStyle=colors.shadow
  ctx.arc(450,360,9,0,2*Math.PI)
  ctx.fill()
  blob(450,360,10,colors.shadow,3)
  ctx.strokeStyle=colors.granite
  ctx.strokeRect(1,1,899,719)
}

function pixelToMap(x,y){
  const imgData = ctx.getImageData(x, y, 1, 1)
  let r = imgData.data[0].toString(16)
  let g = imgData.data[1].toString(16)
  let b = imgData.data[2].toString(16)
  let c = "#"+r+g+b
  let count = 0
  let cv = Object.values(colors)
  for(let i = 0;i<= cv.length;i++){
    if(c === cv.at(i)){return c}
  }
  c = colors.shadow
  return c
}
function init_world(){
  for(let i = 0;i<worldPixels.y;i++){
    for(let j = 0;j<worldPixels.x;j++){
      world[i][j] = pixelToMap(j,i)
    }
  }
  for(let k = 0;k <worldPixels.x;k++){
    world[720][k] = colors.granite
  }
}
const entType = ["ant","spider","termite","aphid","mite","isopod"]

const entities = {
  ants:[],
  spiders:[],
  termites:[],
  aphids:[],
  mites:[],
  isopods:[]
}
class entity{
  constructor(name,x,y,bounds,rot,caste,inv,mat,dest){
    this.name = name
    this.x = x
    this.y = y
    this.bounds = bounds
    this.rot = rot
    this.caste = caste
    this.inv = inv
    this.mat = mat
    this.dest = dest
  }
}
function spawn(e,x,y,b,r){
  switch(e){
    case entType[0]: e += entities.ants.length;entities.ants.push(new entity(e,x,y,b,r,0,"",colors.ant,[0,0]));entLayer[y][x] =colors.ant[0]; break;
    case entType[1]:e += entities.spiders.length;entities.spiders.push(new entity(e,x,y,0,"","#000000"));break;
    case entType[2]:e += entities.termites.length;entities.termites.push(new entity(e,x,y,0,"","#000000"));break;
    case entType[3]:e += entities.aphids.length;entities.aphids.push(new entity(e,x,y,0,"","#000000"));break;
    case entType[4]:e += entities.mites.length;entities.mites.push(new entity(e,x,y,0,"","#000000"));break;
    case entType[5]:e += entities.isopods.length;entities.isopods.push(new entity(e,x,y,0,"","#000000"));break;
    case entType[6]:break;
    
  }
  console.log('spawned')
}
function checkDig(e,t,x,y){
  if(e.inv === ""){
    switch(t){
      case colors.dirt:
        if(e.caste >= 0){
          world[y][x] = colors.shadow;
          e.inv = t
          console.log('dug dirt')
          render()
        };
        break;
      case colors.mud:
        if(e.caste >= 1){
          world[y][x]= colors.shadow;
          e.inv = t
        };
        break;
      case colors.limestone:
        if(e.caste >= 2){
          world[y][x]= colors.shadow;
          e.inv = t
        };
        break;
    }
  }
}
function rotToTwo(r){
  let xy =[0,0]
  switch (r){
    case -45:
    case 315: xy = [1,-1];break;
    
    case -90:
    case 270: xy = [0,-1];break;

    case -135:
    case 225: xy = [-1,-1];break;

    case -180:
    case 180: xy = [-1,0];break;

    case -225:
    case 135: xy = [-1,1];break;

    case -270:
    case 90: xy = [0,1];break;

    case -315:
    case 45: xy = [1,1];break;
  }
  return xy
}
function twoToRot(r,rx,ry){
  let nr
  switch(r){
    case 360: r=0;break;
    case -360: r = 0;break;
  }
  switch(rx){
    case -1:nr = r -45;break;
    case 0:nr = r +0;break;
    case 1:nr = r +45;break;
  }
  switch(ry){
    case -1:nr = r -45;break;
    case 0:nr = r +0;break;
    case 1:nr = r +45;break;
  }
  //console.log(nr)
  return nr
}
function rotate(i,e){
  btx.globalCompositeOperation = 'lighter'
  btx.clearRect(0,0,40,40)
  btx.drawImage(i,100,140,1495,1110,0,0,20,20)
  btx.translate(0,0)
  btx.rotate(e.rot * Math.PI / 180)
  const j = btx.getImageData(-20,-20,40,40)
  return j
}
function pathfinder(e){
  const pc = (e.bounds/2)*TILE_H
  const dr = rotToTwo(e.rot)
  const head = [0,0,0,0,0]
  for(let i = 0;i<2;i++){
    switch(i){
      case 0:
        for(let y = 0;y<4;y++){
          for(let x = 0;x<4;x++){
            if(pherLayer[e.y+(y*dr[1])][e.x+(x*dr[0])] !== ""){header[y][x]=pherLayer[e.y+(y*dr[1])][e.x+(x*dr[0])]}
            if(x === 0 && pherLayer[e.y+(y*dr[1])][e.x+(x*dr[0])]===""){}
          }
        }
        switch(e.rot){
          case -45:
          case 315:
          case -135:
          case 225:
          case -225:
          case 135:
          case -315:
          case 45: xy = [1,1];break;
          case 0:
          case 360:
          case -90:
          case 270:
          case -180:
          case 180:
          case -270:
          case 90: xy = [0,1];break;
        }
        break;
      case 1:
        for(let y = 0;y<6;y++){
          for(let x = 0;x<6;x++){
            
          }
        }
        break;
    }
    switch(e.caste){
      case 0:break;
      case 1:break;
      case 2:break;
      case 3:break;
      default:
      
    }
  }
}
function render(){
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let vy = 0; vy <= viewport.h; vy++) {
    for (let vx = 0; vx <= viewport.w; vx++) {
      const wx = viewport.x + vx;
      const wy = viewport.y + vy;
      const ix = vx * TILE_W;
      const iy = vy * TILE_H;
      ctx.fillStyle = world[wy][wx]
      ctx.fillRect(vx * TILE_W,vy * TILE_H,TILE_W,TILE_H)
      if(pherLayer[wy][wx] !== ""){
        ctx.strokeStyle = pherLayer[wy][wx]
        ctx.lineWidth=10
        ctx.globalCompositeOperation = 'destination-under'
        ctx.strokeRect(vx*TILE_W,vy * TILE_H,TILE_W,TILE_H)
        ctx.lineWidth = 1
        ctx.fillStyle = pherLayer[wy][wx]
        ctx.fillRect(vx * TILE_W,vy * TILE_H,TILE_W,TILE_H)
      }
      if(entLayer[wy][wx] === colors.ant[0]){
        ctx.lineWidth=0.5
        ctx.globalCompositeOperation = 'destination-under'
        ctx.fillStyle = colors.ant[0]
        ctx.strokeStyle = colors.ant[1]
        ctx.strokeRect(wx-ANT_SIZE,wy-ANT_SIZE,ANT_SIZE*2,ANT_SIZE*2)
        ctx.fillRect(wx-(TILE_W/2),wy-(TILE_H/2),TILE_W,TILE_H)
      }
    }
  }
  for( let e of entities.ants){
    ctx.globalCompositeOperation = "lighter"
    switch(e.rot){
      case -360:
      case 360:
      case 0:ctx.drawImage(ANT,antPics.e[0][0],antPics.e[0][1],antPics.e[1][0],antPics.e[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -45:
      case 315:ctx.drawImage(ANT,antPics.ne[0][0],antPics.ne[0][1],antPics.ne[1][0],antPics.ne[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -90:
      case 270:ctx.drawImage(ANT,antPics.n[0][0],antPics.n[0][1],antPics.n[1][0],antPics.n[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -135:
      case 225:ctx.drawImage(ANT,antPics.nw[0][0],antPics.nw[0][1],antPics.nw[1][0],antPics.nw[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -180:
      case 180:ctx.drawImage(ANT,antPics.w[0][0],antPics.w[0][1],antPics.w[1][0],antPics.w[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -225:
      case 135:ctx.drawImage(ANT,antPics.sw[0][0],antPics.sw[0][1],antPics.sw[1][0],antPics.sw[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -270:
      case 90:ctx.drawImage(ANT,antPics.s[0][0],antPics.s[0][1],antPics.s[1][0],antPics.s[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
      case -315:
      case 45:ctx.drawImage(ANT,antPics.se[0][0],antPics.se[0][1],antPics.se[1][0],antPics.se[1][1],e.x-ANT_SIZE,e.y-ANT_SIZE,20,20);break;
    }
  }  
}
// Camera control
function clampCamera() {
  viewport.x = Math.max(0, Math.min(worldPixels.x - viewport.w, viewport.x));
  viewport.y = Math.max(0, Math.min(worldPixels.y - viewport.h, viewport.y));
}
// Camera focus
function centerOn(entity) {
  viewport.x = entity.x - Math.floor(viewport.w / 2);
  viewport.y = entity.y - Math.floor(viewport.h / 2);
  clampCamera();
}
function tryMove(entity, dx, dy) {
  const nx = entity.x + dx;
  const ny = entity.y + dy;
  if(entLayer[ny-Math.floor(ANT_SIZE/TILE_H)][nx-Math.floor(ANT_SIZE/TILE_W)] !== colors.ant[0]){
    switch(world[ny][nx]){
      case colors.dirt: if(digColors.has(pherLayer[ny][nx])&&entity.inv===''){console.log('dig scented');checkDig(entity,colors.dirt,nx,ny)};break;
      case colors.mud: checkDig(entity,colors.mud,nx,ny); break;
      case colors.granite: return; break;
      case colors.shadow: if(digColors.has(pherLayer[ny][nx])){pherLayer[ny][nx]=''};if(placeColors.has(pherLayer[ny][nx])&&entity.inv!==''){world[ny][nx]=entity.inv;entity.inv='';pherLayer[ny][nx]=''};entity.rot= twoToRot(entity.rot,dx,dy);entLayer[entity.y][entity.x] = "";entity.x = nx; entity.y = ny;entLayer[entity.y][entity.x] = entity.mat[0]; break;
      case colors.basalt: return; break;
      default: console.log("Item blocks your path");return
    }
  }
  render();
}
function turn(l){
  let rx = 0
  let ry = 0
  const ent = Object.entries(l)
  for(let e = 0; e < ent.length;e++){
    if(ent[e].dest[0] === 0 && ent[e].dest[1] === 0){
      rx=Math.floor(Math.random()*3)
      ry=Math.floor(Math.random()*3)
      switch(rx){
        case 0:
          rx = 0
          break;
        case 1:
          rx = -1
          break;
        case 2:
          rx = 1
          break;
      }
      switch(ry){
        case 0:
          ry = 0
          break;
        case 1:
          ry = -1
          break;
        case 2:
          ry = 1
          break;
      }
    }
    l.forEach(tryMove(l[e],rx,ry))
  }
}
document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp': if(viewport.y > 10){viewport.y -= 10; break;};if(viewport.y > 0){viewport.y -= 1;break}; break;
    case 'ArrowDown': if(viewport.y < 530){viewport.y += 10; break;};if(viewport.y < 541){viewport.y += 1;break}; break;
    case 'ArrowLeft': if(viewport.x > 10){viewport.x -= 10; break;};if(viewport.x > 0){viewport.x -= 1;break}; break;
    case 'ArrowRight': if(viewport.x < 665){viewport.x += 10; break;};if(viewport.x < 676){viewport.x += 1;break}; break;
    case 'd': pherSel = 0;break;
    case 'e':tool = tools[0];break;
    case 'p':tool = tools[1];break;
  }
  render()
});
canvas.addEventListener('mousedown', e => {
  switch(tool){
    case tools[0]: isErasing = true;break;
    case tools[1]: isDrawing = true;break;
  }
  //console.log(isDrawing)
})
canvas.addEventListener('mouseup', e => {
  switch(tool){
    case tools[0]: isErasing = false;break;
    case tools[1]: isDrawing = false;break;
  }
})
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect()
  const x = Math.floor(((e.clientX- rect.left)/TILE_W)+(viewport.x))
  const y = Math.floor(((e.clientY- rect.top)/TILE_H)+(viewport.y))
  /*const dot = ctx.getImageData(x,y,1,1)
  console.log(dot.data)*/
  if(isDrawing === true){
    switch(pherLayer[y][x]){
      case colors.path[0]:pherLayer[y][x]= colors.path[1];break;
      case colors.path[1]:pherLayer[y][x]= colors.path[2];break;
      case colors.path[2]:pherLayer[y][x]= colors.path[3];break;
      case colors.path[3]:pherLayer[y][x]= colors.path[4];break;
      case colors.path[4]:pherLayer[y][x]= colors.path[5];break;
      case colors.path[5]:pherLayer[y][x]= colors.path[6];break;
      case colors.path[6]:pherLayer[y][x]= colors.path[7];break;
      case colors.path[7]:pherLayer[y][x]= colors.path[8];break;
      case colors.path[8]:pherLayer[y][x]= colors.path[9];break;
      case colors.path[9]:pherLayer[y][x]= colors.path[9];break;
      case colors.dig[0]:pherLayer[y][x]= colors.dig[1];break;
      case colors.dig[1]:pherLayer[y][x]= colors.dig[2];break;
      case colors.dig[2]:pherLayer[y][x]= colors.dig[3];break;
      case colors.dig[3]:pherLayer[y][x]= colors.dig[4];break;
      case colors.dig[4]:pherLayer[y][x]= colors.dig[5];break;
      case colors.dig[5]:pherLayer[y][x]= colors.dig[6];break;
      case colors.dig[6]:pherLayer[y][x]= colors.dig[7];break;
      case colors.dig[7]:pherLayer[y][x]= colors.dig[8];break;
      case colors.dig[8]:pherLayer[y][x]= colors.dig[9];break;
      case colors.dig[9]:pherLayer[y][x]= colors.dig[9];break;
      case colors.place[0]:pherLayer[y][x]= colors.place[1];break;
      case colors.place[1]:pherLayer[y][x]= colors.place[2];break;
      case colors.place[2]:pherLayer[y][x]= colors.place[3];break;
      case colors.place[3]:pherLayer[y][x]= colors.place[4];break;
      case colors.place[4]:pherLayer[y][x]= colors.place[5];break;
      case colors.place[5]:pherLayer[y][x]= colors.place[6];break;
      case colors.place[6]:pherLayer[y][x]= colors.place[7];break;
      case colors.place[7]:pherLayer[y][x]= colors.place[8];break;
      case colors.place[8]:pherLayer[y][x]= colors.place[9];break;
      case colors.place[9]:pherLayer[y][x]= colors.place[9];break;
      default: switch(pherSel){
        case pheromones[0]:pherLayer[y][x] = colors.path[0];break;
        case pheromones[1]:pherLayer[y][x] = colors.dig[0];break;
        case pheromones[2]:pherLayer[y][x] = colors.place[0];break;
      }
    }
    render()
  }
  if(isErasing === true){pherLayer[y][x] = "";render()}
})
canvas.addEventListener('contextmenu', e => {
  e.preventDefault()
  if(pher < pheromones.length){pher++}
  if(pher === pheromones.length){pher = 0}
  pherSel = pheromones[pher] 
})
init()
init_world()
spawn('ant', 445, 360,ANT_SIZE,45)
spawn('ant', 450+(ANT_SIZE*2), 345,ANT_SIZE,180)
spawn('ant', 450+(ANT_SIZE*2), 355+(ANT_SIZE*2),ANT_SIZE,270)
render()
TICK = setInterval(turn,100,entities.ants)

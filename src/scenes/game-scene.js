import { nextPosition, canBuildRaft, jellyDamage } from "../game/rules.js";

const W=24,H=15,T=40;
const MAZE_WALLS=[];
for(let y=2;y<13;y++) if(y!==5) MAZE_WALLS.push({x:5,y});
for(let y=1;y<12;y++) if(y!==8) MAZE_WALLS.push({x:11,y});
for(let y=3;y<14;y++) if(y!==10) MAZE_WALLS.push({x:16,y});
const LEGO=[{x:3,y:4,id:"a"},{x:8,y:2,id:"b"},{x:13,y:4,id:"c"},{x:19,y:3,id:"d"},{x:7,y:11,id:"e"},{x:17,y:11,id:"f"}];
const JELLIES=[{x:4,y:4},{x:8,y:4},{x:9,y:9},{x:13,y:6},{x:14,y:11},{x:19,y:8}];

export class GameScene extends Phaser.Scene{
  constructor(){super("GameScene");this.level=1;this.position={x:2,y:2};this.inventory=[];this.hasBottle=false;this.hasShield=false;this.health=3;this.busy=false;this.lastMove=0;}
  create(){
    this.graphics=this.add.graphics();this.items=this.add.container(0,0);this.player=this.add.container(0,0);
    this.playerBody=this.add.graphics();this.player.add(this.playerBody);this.drawPenguin();
    this.keys=this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE");
    this.input.keyboard.on("keydown-E",()=>this.interact());this.input.keyboard.on("keydown-SPACE",()=>this.interact());
    document.querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("pointerdown",()=>this.move(b.dataset.dir)));
    document.getElementById("action").addEventListener("click",()=>this.interact());
    this.renderLevel();this.updateHud();this.say("Usa as setas ou WASD para explorar a ilha.");
  }
  drawPenguin(){
    const g=this.playerBody;g.clear();g.fillStyle(0x172b38);g.fillEllipse(0,0,27,34);g.fillStyle(0xfaf4df);g.fillEllipse(0,3,17,23);g.fillStyle(0xf4a43b);g.fillTriangle(-5,1,5,1,0,8);g.fillStyle(0xffffff);g.fillCircle(-5,-7,3);g.fillCircle(5,-7,3);g.fillStyle(0x18232a);g.fillCircle(-5,-7,1.3);g.fillCircle(5,-7,1.3);g.fillStyle(0xd94e55);g.fillRect(-12,10,24,4);g.fillStyle(0xf3a33c);g.fillEllipse(-7,16,10,4);g.fillEllipse(7,16,10,4);
  }
  renderLevel(){
    this.graphics.clear();this.items.removeAll(true);this.position=this.level===1?{x:2,y:2}:{x:1,y:1};this.health=3;this.hasShield=false;this.busy=false;this.inventory=[];this.hasBottle=false;
    const walls=this.level===2?MAZE_WALLS:[{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:3,y:0},{x:4,y:0},{x:5,y:0},{x:6,y:0},{x:7,y:0},{x:8,y:0},{x:9,y:0},{x:10,y:0},{x:11,y:0},{x:12,y:0},{x:13,y:0},{x:14,y:0},{x:15,y:0},{x:16,y:0},{x:17,y:0},{x:18,y:0},{x:19,y:0},{x:20,y:0},{x:21,y:0},{x:22,y:0},{x:23,y:0}];
    this.blocked=this.level===2?walls:[...Array.from({length:W},(_,x)=>({x,y:0})),...Array.from({length:W},(_,x)=>({x,y:H-1})),...Array.from({length:H-2},(_,i)=>({x:0,y:i+1})),...Array.from({length:H-2},(_,i)=>({x:W-1,y:i+1})),{x:5,y:4},{x:5,y:5},{x:5,y:6},{x:10,y:9},{x:10,y:10},{x:15,y:7},{x:15,y:8}];
    const wallSet=new Set(this.blocked.map(p=>p.x+","+p.y));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const wall=wallSet.has(x+","+y);
      this.graphics.fillStyle(wall?(this.level===1?0x427b85:0x264f60):(this.level===1?((x+y)%2?0xe8c77d:0xf0d493):((x+y)%2?0x176c72:0x1b777b)));
      this.graphics.fillRect(x*T,y*T,T,T);this.graphics.lineStyle(1,wall?0x315e68:0xffffff,0.12);this.graphics.strokeRect(x*T,y*T,T,T);
      if(wall&&this.level===2){this.graphics.fillStyle(0x347180);this.graphics.fillRect(x*T+3,y*T+3,T-6,T-6);}
    }
    if(this.level===1){
      this.addLabel(3,2,"🍾",25);LEGO.forEach(p=>this.addLabel(p.x,p.y,"🧱",24));this.addLabel(21,12,"🛶",30);
      [[2,7],[8,6],[12,9],[19,6],[20,10]].forEach(p=>this.addDecoration(p[0],p[1],"🌴"));
    }else{
      JELLIES.forEach(p=>this.addLabel(p.x,p.y,"🪼",24));this.addLabel(9,7,"🛡️",25);this.addLabel(22,13,"🚪",26);
      this.addLabel(1,13,"🐚",18);
    }
    this.placePlayer();
    this.cameras.main.setBounds(0,0,W*T,H*T);this.cameras.main.startFollow(this.player,false,0.12,0.12);
    this.cameras.main.setZoom(1);
    document.getElementById("chapter").textContent=this.level===1?"NÍVEL 1 · A ILHA DESERTA":"NÍVEL 2 · O LABIRINTO DAS ALFORRECAS";
    document.getElementById("mission").textContent=this.level===1?"Encontra a garrafa e recolhe as 6 peças LEGO para construir uma jangada.":"Encontra o escudo anti-alforrecas e chega à saída do labirinto.";
    document.getElementById("hint").textContent=this.level===1?"Ilha dos Brincadeiros":"Cuidado com as alforrecas!";
    this.updateHud();
  }
  addLabel(x,y,label,size=22){const t=this.add.text(x*T+T/2,y*T+T/2,label,{fontFamily:"sans-serif",fontSize:size+"px"}).setOrigin(.5);this.items.add(t);}
  addDecoration(x,y,label){this.addLabel(x,y,label,27);}
  placePlayer(){this.player.setPosition(this.position.x*T+T/2,this.position.y*T+T/2);}
  update(){
    if(this.busy||this.level===0)return;
    const k=this.keys;let dir=null;
    if(k.UP.isDown||k.W.isDown)dir="up";else if(k.DOWN.isDown||k.S.isDown)dir="down";else if(k.LEFT.isDown||k.A.isDown)dir="left";else if(k.RIGHT.isDown||k.D.isDown)dir="right";
    if(dir&&this.time.now-this.lastMove>150){this.lastMove=this.time.now;this.move(dir);}
  }
  move(direction){
    if(this.busy)return;const next=nextPosition(this.position,direction,W,H,this.blocked);if(!next)return;
    this.busy=true;this.position=next;
    this.tweens.add({targets:this.player,x:next.x*T+T/2,y:next.y*T+T/2,duration:115,ease:"Linear",onComplete:()=>{this.busy=false;this.onEnterTile();}});
  }
  onEnterTile(){
    if(this.level===1){
      const piece=LEGO.find(p=>p.x===this.position.x&&p.y===this.position.y);
      if(piece&&!this.inventory.includes(piece.id)){this.inventory.push(piece.id);this.items.add(this.add.text(piece.x*T+T/2,piece.y*T+T/2,"",{fontSize:"1px"}));this.removeLabelAt(piece.x,piece.y);this.say("Boa! Encontraste uma peça LEGO.");}
    }else{
      const jelly=JELLIES.some(p=>p.x===this.position.x&&p.y===this.position.y);
      if(jelly){const old=this.health;this.health=jellyDamage(this.health,this.hasShield);if(old!==this.health)this.say("Ai! Uma alforreca picou o Alfredo.");else this.say("O escudo protegeu-te da alforreca!");if(this.health===0){this.say("O Alfredo ficou sem energia. Vamos tentar novamente.");this.time.delayedCall(900,()=>this.renderLevel());}}
      if(this.position.x===9&&this.position.y===7&&!this.hasShield){this.hasShield=true;this.removeLabelAt(9,7);this.say("Escudo anti-alforrecas encontrado!");}
      if(this.position.x===22&&this.position.y===13){if(this.hasShield){this.say("Conseguiste! Alfredo chegou à Ilha dos Brincadeiros!");document.getElementById("mission").textContent="Nível concluído! A aventura continua...";}else this.say("A saída está protegida. Primeiro encontra o escudo!");}
    }
    this.updateHud();
  }
  removeLabelAt(x,y){const item=this.items.list.find(o=>Math.abs(o.x-(x*T+T/2))<2&&Math.abs(o.y-(y*T+T/2))<2);if(item)item.destroy();}
  interact(){
    if(this.busy)return;
    if(this.level===1){
      const near=(x,y)=>Math.abs(this.position.x-x)+Math.abs(this.position.y-y)<=1;
      if(near(3,2)&&!this.hasBottle){this.hasBottle=true;this.say("A mensagem diz: «Socorro! Estamos presos na Ilha dos Brincadeiros!» Recolhe 6 peças LEGO e constrói uma jangada.");}
      else if(near(21,12)){if(canBuildRaft(this.inventory)){this.say("Jangada construída! Alfredo parte rumo à Ilha dos Brincadeiros...");this.time.delayedCall(1200,()=>{this.level=2;this.renderLevel();this.say("O labirinto está cheio de alforrecas. Procura o escudo!");});}else this.say("Ainda faltam peças LEGO. Tens "+this.inventory.length+" de 6.");}
      else this.say("Não há nada para usar aqui. Explora a ilha!");
    }else this.say(this.hasShield?"O escudo está ativo. Encontra a porta de saída!":"Procura o escudo anti-alforrecas no labirinto.");
  }
  updateHud(){
    document.getElementById("pieces").textContent="🧱 "+this.inventory.length+"/6";
    document.getElementById("health").textContent="❤️".repeat(this.health)+"🖤".repeat(3-this.health);
    document.getElementById("shield").textContent="🛡️ "+(this.hasShield?"Sim":"Não");
  }
  say(message){document.getElementById("toast").textContent=message;}
}
import { GameScene } from "./scenes/game-scene.js";
const config={type:Phaser.AUTO,parent:"game",width:960,height:600,backgroundColor:"#286b78",pixelArt:true,antialias:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[GameScene]};
new Phaser.Game(config);
import Phaser from "phaser";
import { DungeonScene } from "./DungeonScene.js";
import "./game.css";

new Phaser.Game({
  parent: "game-layer",
  type: Phaser.AUTO,
  transparent: true,
  pixelArt: true,
  audio: { noAudio: true },
  scene: DungeonScene,
});

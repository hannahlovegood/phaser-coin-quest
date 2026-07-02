import Phaser from 'phaser';
import { render } from 'phaser-jsx';

import { HelpText } from '../components';
import {
  KEY,
  TILE,
  TILEMAP_LAYER,
  TILEMAP_OBJECT,
  TILESET_NAME,
} from '../constants';
import { TileMarker } from '../graphics';
import { Enemy, Player } from '../sprites';

const COIN_TOTAL = 3;

export class Main extends Phaser.Scene {
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private player!: Player;
  private spikeGroup!: Phaser.Physics.Arcade.StaticGroup;
  private tileMarker!: Phaser.GameObjects.Graphics;
  private isPlayerDead = false;
  private enemy!: Enemy;
  private door!: Phaser.Physics.Arcade.Sprite;
  private coinCount = 0;
  private coinText!: Phaser.GameObjects.Text;
  private hasWon = false;
  private doorHintAt = 0;

  constructor() {
    super(KEY.SCENE.MAIN);
  }

  create() {
    this.isPlayerDead = false;
    this.hasWon = false;
    this.coinCount = 0;

    const map = this.make.tilemap({ key: KEY.TILEMAP.PLATFORMER });
    const tileset = map.addTilesetImage(TILESET_NAME, KEY.IMAGE.TILES)!;

    map.createLayer(TILEMAP_LAYER.BACKGROUND, tileset);
    this.groundLayer = map.createLayer(TILEMAP_LAYER.GROUND, tileset)!;
    map.createLayer(TILEMAP_LAYER.FOREGROUND, tileset);

    // Instantiate a player instance at the location of the "Spawn Point" object in the Tiled map
    const spawnPoint = map.findObject(
      TILEMAP_LAYER.OBJECTS,
      ({ name }) => name === TILEMAP_OBJECT.SPAWN_POINT,
    )!;
    this.player = new Player(this, spawnPoint.x!, spawnPoint.y!);

    // Collide the player against the ground layer
    this.groundLayer.setCollisionByProperty({ collides: true });
    this.physics.world.addCollider(this.player, this.groundLayer);

    // The map contains a row of spikes. The spike only take a small sliver of the tile graphic, so
    // if we let arcade physics treat the spikes as colliding, the player will collide while the
    // sprite is hovering over the spikes. We'll remove the spike tiles and turn them into sprites
    // so that we give them a more fitting hitbox
    this.spikeGroup = this.physics.add.staticGroup();
    this.groundLayer.forEachTile((tile) => {
      if (tile.index === TILE.SPIKE) {
        const spike = this.spikeGroup.create(
          tile.getCenterX(),
          tile.getCenterY(),
          KEY.IMAGE.SPIKE,
        ) as Phaser.Physics.Arcade.Sprite;
        const spikeBody = spike.body as Phaser.Physics.Arcade.StaticBody;

        // The map has spikes rotated in Tiled (z key), so parse out that angle to the correct body
        // placement
        spike.rotation = tile.rotation;
        if (spike.angle === 0) {
          spikeBody.setSize(32, 6).setOffset(0, 26);
        } else if (spike.angle === -90) {
          spikeBody.setSize(6, 32).setOffset(26, 0);
        } else if (spike.angle === 90) {
          spikeBody.setSize(6, 32).setOffset(0, 0);
        }

        this.groundLayer.removeTileAt(tile.x, tile.y);
      }
    });

    this.cameras.main.startFollow(this.player);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    this.tileMarker = new TileMarker(this, map, this.groundLayer);

    this.createCoins();
    this.createDoor();
    this.createEnemy();

    this.coinText = this.add
      .text(16, 120, `金币 0/${String(COIN_TOTAL)}`, {
        backgroundColor: '#000',
        color: '#ffd700',
        font: '18px monospace',
        padding: { x: 20, y: 10 },
      })
      .setScrollFactor(0)
      .setDepth(1000);

    render(<HelpText />, this);
  }

  // The three walkable platforms all sit at tile row 7 (y = 224). Coins are placed along the
  // left → center → right route; crossing the spike pits requires drawing tiles with the mouse.
  private createCoins() {
    if (!this.textures.exists('coin')) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0xffd700);
      graphics.fillCircle(8, 8, 7);
      graphics.fillStyle(0xfff3b0);
      graphics.fillCircle(6, 6, 3);
      graphics.generateTexture('coin', 16, 16);
      graphics.destroy();
    }

    const coinGroup = this.physics.add.staticGroup();
    [
      { x: 208, y: 200 }, // left (spawn) platform edge
      { x: 656, y: 192 }, // center platform, guarded by the enemy
      { x: 1000, y: 190 }, // floating over the gap between center and right platforms, clear of the spiky pillar
    ].forEach(({ x, y }) => {
      const coin = coinGroup.create(
        x,
        y,
        'coin',
      ) as Phaser.Physics.Arcade.Sprite;
      // Spin effect only scales the visual; the static body stays where it is
      this.tweens.add({
        targets: coin,
        scaleX: 0.2,
        duration: 400,
        yoyo: true,
        repeat: -1,
      });
    });

    this.physics.add.overlap(this.player, coinGroup, (_player, coin) => {
      if (this.isPlayerDead || this.hasWon) {
        return;
      }

      (coin as Phaser.Physics.Arcade.Sprite).destroy();
      this.coinCount += 1;
      this.coinText.setText(
        `金币 ${String(this.coinCount)}/${String(COIN_TOTAL)}`,
      );
      if (this.coinCount === COIN_TOTAL) {
        this.coinText.setText(
          `金币 ${String(COIN_TOTAL)}/${String(COIN_TOTAL)} — 大门已开！`,
        );
        this.door.clearTint();
      }
    });
  }

  private createDoor() {
    if (!this.textures.exists('door')) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0x5d4037);
      graphics.fillRect(0, 0, 36, 48);
      graphics.fillStyle(0x8d6e63);
      graphics.fillRect(4, 4, 28, 44);
      graphics.fillStyle(0xffd700);
      graphics.fillCircle(28, 26, 3);
      graphics.generateTexture('door', 36, 48);
      graphics.destroy();
    }

    // Right platform surface is y = 224; the door is locked (tinted dark) until all coins are taken
    this.door = this.physics.add.staticSprite(1136, 200, 'door');
    this.door.setTint(0x555555);

    this.physics.add.overlap(this.player, this.door, () => {
      if (this.hasWon || this.isPlayerDead) {
        return;
      }

      if (this.coinCount < COIN_TOTAL) {
        // Throttle the hint so it doesn't respawn every frame while standing at the door
        if (this.time.now > this.doorHintAt) {
          this.doorHintAt = this.time.now + 1500;
          const hint = this.add
            .text(this.door.x, this.door.y - 48, '还差金币！', {
              color: '#ff5252',
              font: '16px monospace',
            })
            .setOrigin(0.5);
          this.tweens.add({
            targets: hint,
            y: hint.y - 20,
            alpha: 0,
            duration: 1200,
            onComplete: () => {
              hint.destroy();
            },
          });
        }
        return;
      }

      this.hasWon = true;
      this.player.freeze();
      this.add
        .text(600, 260, '🎉 通关！', {
          backgroundColor: '#000',
          color: '#ffd700',
          font: '48px monospace',
          padding: { x: 30, y: 15 },
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(1000);
      this.cameras.main.fade(2500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.restart();
      });
    });
  }

  private createEnemy() {
    // Patrols the center platform (tiles 20–24 at row 7), guarding the second coin
    this.enemy = new Enemy(this, 720, 200, 656, 784);
    this.physics.world.addCollider(this.enemy, this.groundLayer);

    this.physics.add.overlap(this.player, this.enemy, () => {
      if (this.enemy.isDead || this.isPlayerDead || this.hasWon) {
        return;
      }

      // Falling onto the enemy from above squashes it; touching it any other way is deadly
      if (this.player.body.velocity.y > 0 && this.player.y < this.enemy.y - 8) {
        this.enemy.squash();
        this.player.setVelocityY(-350);
      } else {
        this.killPlayer();
      }
    });
  }

  private killPlayer() {
    this.isPlayerDead = true;

    this.cameras.main.shake(100, 0.05);
    this.cameras.main.fade(250, 0, 0, 0);

    // Freeze the player to leave them on screen while fading but remove the marker immediately
    this.player.freeze();

    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.player.destroy();
      this.scene.restart();
    });
  }

  update() {
    if (this.isPlayerDead || this.hasWon) {
      return;
    }

    this.player.update();
    this.tileMarker.update();
    this.enemy.update();

    if (
      this.player.y > this.groundLayer.height ||
      this.physics.world.overlap(this.player, this.spikeGroup)
    ) {
      this.killPlayer();
    }
  }
}

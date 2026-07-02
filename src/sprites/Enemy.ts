import Phaser from 'phaser';

import { KEY } from '../constants';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  private minX: number;
  private maxX: number;
  private speed = 60;
  isDead = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    minX: number,
    maxX: number,
  ) {
    super(scene, x, y, KEY.SPRITESHEET.PLAYER, 0);

    this.minX = minX;
    this.maxX = maxX;

    scene.physics.world.enable(this);
    scene.add.existing(this);

    this.setTint(0xff5252).setSize(18, 24).setOffset(7, 9);
    this.setVelocityX(this.speed);
  }

  squash() {
    this.isDead = true;
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.setTint(0x666666).setScale(1, 0.4);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 400,
      onComplete: () => {
        this.destroy();
      },
    });
  }

  update() {
    if (this.isDead) {
      return;
    }

    if (this.x <= this.minX || this.body.blocked.left) {
      this.setVelocityX(this.speed);
      this.setFlipX(false);
    } else if (this.x >= this.maxX || this.body.blocked.right) {
      this.setVelocityX(-this.speed);
      this.setFlipX(true);
    }

    if (this.scene.anims.exists('RUN')) {
      this.anims.play('RUN', true);
    }
  }
}

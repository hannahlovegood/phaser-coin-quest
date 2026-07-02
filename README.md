# Phaser 平台闯关 · Coin Quest

🎮 **在线试玩 / Play**: <https://hannahlovegood.github.io/phaser-coin-quest/>

一个 Phaser 3 平台闯关小游戏：底部是整排尖刺沟，**用鼠标画砖搭桥**跨越三座平台，踩扁巡逻的敌人，集齐 3 枚金币解锁终点大门。

A Phaser 3 platformer: bridge the spike pits by **drawing tiles with your mouse**, stomp the patrolling enemy, collect all 3 coins to unlock the exit door.

## 玩法 / How to play

| 操作 | 效果 |
|---|---|
| WASD / 方向键 | 移动、跳跃 (move & jump) |
| 鼠标左键 | 画砖搭桥 (draw tiles) |
| 鼠标右键 | 擦除砖块 (erase tiles) |
| 从头顶踩敌人 | 消灭它 (stomp to squash) — 侧面碰到会死 |
| 集齐 3 枚金币 | 终点门解锁，走进去通关 |

## 本地运行 / Run locally

```sh
npm install
npm start        # http://localhost:5173
npm run build    # 产出 dist/
```

## 在模板之上加了什么 / What I added

基于 [remarkablegames/phaser-platformer](https://github.com/remarkablegames/phaser-platformer) 模板（模板本体只有玩家+地图+尖刺），新增：

- **巡逻敌人**（[src/sprites/Enemy.ts](src/sprites/Enemy.ts)）：中央平台往返巡逻，可踩头消灭并反弹，侧碰即死
- **3 枚金币**：沿左→中→右动线放置，纹理由代码生成（无新素材），HUD 实时计数
- **终点门**：金币不足时飘提示，集齐后解锁，进门通关并自动重开
- 完整胜负循环 + 中文界面；金币/门/敌人全部用代码坐标放置，不依赖 Tiled 编辑器

## 致谢 / Credits

- 模板 / Template: [remarkablegames/phaser-platformer](https://github.com/remarkablegames/phaser-platformer) (MIT) by Menglin "Mark" Xu，灵感来自 [Michael Hadley 的 Phaser 3 tilemap 系列教程](https://github.com/mikewesthad/phaser-3-tilemap-blog-posts)
- 美术素材 / Art: [0x72 Industrial Tileset](https://0x72.itch.io/16x16-industrial-tileset)
- 引擎 / Engine: [Phaser 3](https://phaser.io/)

## License

[MIT](LICENSE)

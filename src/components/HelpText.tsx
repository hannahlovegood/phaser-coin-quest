import { Text } from 'phaser-jsx';

/**
 * Help text that has a "fixed" position on the screen.
 */
export function HelpText() {
  return (
    <Text
      x={16}
      y={16}
      text={[
        'WASD / 方向键：移动跳跃',
        '左键画砖搭桥，右键擦除',
        '吃满 3 枚金币，踩扁红色敌人',
        '走进右侧大门通关',
      ].join('\n')}
      style={{
        backgroundColor: '#fff',
        color: '#000',
        font: '18px monospace',
        padding: { x: 20, y: 10 },
      }}
      scrollFactorX={0}
      scrollFactorY={0}
    />
  );
}

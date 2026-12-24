import { Emulator } from '@blockcode/blocks';
import { useAppContext, useProjectContext } from '@blockcode/core';
import { Konva } from '@blockcode/utils';
import { useCallback, useEffect } from 'preact/hooks';

import { AIotBitRuntime } from '../../lib/runtime/runtime';
import { StageConfig } from './emulator-config';
import aiotbitImage from './images/aiotbit.svg';
import displayImage from './images/display.svg';

export function AIotBitEmulator({ runtime, onRuntime }) {
  const { splashVisible, appState } = useAppContext();

  const { file } = useProjectContext();

  // 运行模拟器
  useEffect(async () => {
    if (!runtime) return;

    // 重置和停止
    if (splashVisible.value === true || (appState.value?.running === false && runtime.running)) {
      runtime.stop();
      runtime.clearLeds();
      runtime.clearScreen();
      return;
    }

    // 启动
    if (appState.value?.running === true) {
      const code = `((/*${file.value.name}*/) => {\n${file.value.script}})();`;
      runtime.launch(`${code}\n\nruntime.start();`);
    }
  }, [runtime, appState.value?.running]);

  // 绑定模拟器运行时
  const handleRuntime = useCallback(
    async (stage) => {
      const runtime = new AIotBitRuntime(stage);
      onRuntime?.(runtime);

      const res = {};

      // 创建硬件模拟
      res.aiotbit = await runtime.loadImage(aiotbitImage);
      runtime.backdropLayer.add(
        new Konva.Image({
          id: 'aiotbit',
          x: 0,
          y: 0,
          scaleY: runtime.stage.scaleY(),
          image: res.aiotbit,
          width: res.aiotbit.width,
          height: res.aiotbit.height,
          offsetX: res.aiotbit.width / 2,
          offsetY: res.aiotbit.height / 2,
        }),
      );

      // 屏幕（遮罩）
      res.display = await runtime.loadImage(displayImage);
      runtime.boardLayer.add(
        new Konva.Image({
          id: 'display',
          x: 0,
          y: 0,
          scaleY: runtime.stage.scaleY(),
          image: res.display,
          width: res.display.width,
          height: res.display.height,
          offsetX: res.display.width / 2,
          offsetY: res.display.height / 2,
        }),
      );
      runtime.setScreen();

      // LED
      [-35, 0, 35].forEach((x, i) => {
        const led = new Konva.Rect({
          id: 'led-' + i,
          x: x - 4,
          y: -175,
          scaleY: runtime.stage.scaleY(),
          width: 8,
          height: 6,
          fill: 'white',
        });
        runtime.spritesLayer.add(led);
      });

      return () => {
        onRuntime?.(null);
      };
    },
    [onRuntime],
  );

  return (
    <Emulator
      id="aiotbit-emulator"
      width={StageConfig.Width}
      height={StageConfig.Height}
      onRuntime={handleRuntime}
    />
  );
}

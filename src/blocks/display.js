import { themeColors, translate } from '@blockcode/core';

export default (i) => {
  return {
    id: 'display',
    name: translate('aiotbit.blocks.display', 'display'),
    themeColor: themeColors.blocks.looks.primary,
    inputColor: themeColors.blocks.looks.secondary,
    otherColor: themeColors.blocks.looks.tertiary,
    order: i,
    blocks: [
      {
        // 初始化屏幕方向（上2/下0/左1/右3）
        id: 'screenOrientation',
        text: translate('aiotbit.blocks.screenOrientation', 'init screen orientation %1'),
        inputs: {
          ORIENTATION: {
            menu: [
              [translate('aiotbit.blocks.orientUp', 'up'), '2'],
              [translate('aiotbit.blocks.orientDown', 'down'), '0'],
              [translate('aiotbit.blocks.orientLeft', 'left'), '1'],
              [translate('aiotbit.blocks.orientRight', 'right'), '3'],
            ],
            defaultValue: '2',
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.set_rotation(${args.ORIENTATION})\n`;
        },
        emu(_, args) {
          return `runtime.setScreenOrientation('${args.ORIENTATION}');\n`;
        },
      },
      {
        // 将屏幕亮度设为 n%
        id: 'screenBrightness',
        text: translate('aiotbit.blocks.screenBrightness', 'set screen brightness to %1%'),
        inputs: {
          PERCENT: {
            shadow: 'percent',
            defaultValue: 100,
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.set_brightness(${args.PERCENT})\n`;
        },
        emu(_, args) {
          const percent = args.PERCENT || 100;
          return `runtime.setScreenBrightness(${percent});\n`;
        },
      },
      {
        id: 'percent',
        shadow: true,
        output: 'number',
        inputs: {
          PERCENT: {
            type: 'slider',
            defaultValue: 100,
            min: 0,
            max: 100,
          },
        },
        mpy(_, args) {
          return [args.PERCENT || 0];
        },
        emu(_, args) {
          return [args.PERCENT || 0, this.ORDER_NONE];
        },
      },
      '---',
      {
        // 显示/关闭摄像头画面
        id: 'cameraPreview',
        text: translate('aiotbit.blocks.cameraPreview', 'camera preview %1'),
        inputs: {
          ACTION: {
            menu: [
              [translate('aiotbit.blocks.previewShow', 'show'), '1'],
              [translate('aiotbit.blocks.previewClose', 'close'), '0'],
            ],
            defaultValue: '1',
          },
        },
        mpy(_, args, defs) {
          if (args.ACTION === '0') {
            return 'aiotbit.display.cam_close()\n';
          }
          // 后台刷新任务需在程序加载期（# Start! 收集 _tasks__ 之前）注册，故用 defs 落为模块级语句
          defs['aiotbit_install_cam'] = 'aiotbit.tasks.install_cam(_tasks__)';
          return 'aiotbit.display.cam_start()\n';
        },
      },
      '---',
      {
        // 显示纯色背景
        id: 'screenBackground',
        text: translate('aiotbit.blocks.screenBackground', 'show background color %1'),
        inputs: {
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.set_bg(${args.COLOR})\n`;
        },
        emu(_, args) {
          const color = args.COLOR || "'#ffffff'";
          return `runtime.setScreenBackground(${color});\n`;
        },
      },
      {
        // 清除屏幕
        id: 'screenClear',
        text: translate('aiotbit.blocks.screenClear', 'clear screen'),
        mpy(_, args, defs) {
          return 'aiotbit.display.clear()\n';
        },
        emu() {
          return 'runtime.clearScreen();\n';
        },
      },
      '---',
      {
        // 显示TF卡图片
        id: 'displayImage',
        text: translate('aiotbit.blocks.displayImage', 'display TF image %3 at x:%1 y:%2'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          NAME: {
            type: 'string',
            defaultValue: 'photo.jpg',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, NAME } = args;
          return `aiotbit.display.show_image(${NAME}, ${X}, ${Y}, ('img', ${NAME}, ${X}, ${Y}))\n`;
        },
      },
      {
        // 拍照存储到TF卡（仅 jpg）
        id: 'capturePhoto',
        text: translate('aiotbit.blocks.capturePhoto', 'take photo save to TF card %1'),
        inputs: {
          NAME: {
            type: 'string',
            defaultValue: 'photo.jpg',
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.photo(${args.NAME})\n`;
        },
      },
      '---',
      {
        // 在 x,y 书写文字
        id: 'drawText',
        text: translate('aiotbit.blocks.drawText', 'write %3 at x:%1 y:%2 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          TEXT: {
            type: 'string',
            defaultValue: 'hello',
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, TEXT, COLOR } = args;
          return `aiotbit.display.label(${TEXT}, ${X}, ${Y}, ${COLOR}, ('text', ${X}, ${Y}))\n`;
        },
        emu(_, args) {
          const { X, Y, TEXT } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawText(\`$\{${TEXT}}\`, ${X}, ${Y}, ${color});\n`;
        },
      },
      {
        // 在第 n 行书写文字
        id: 'drawTextLine',
        text: translate('aiotbit.blocks.drawTextLine', 'write %2 at line %1 color %3'),
        inputs: {
          LINE: {
            type: 'integer',
            defaultValue: 1,
          },
          TEXT: {
            type: 'string',
            defaultValue: 'hello',
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { LINE, TEXT, COLOR } = args;
          return `aiotbit.display.label(${TEXT}, 2, (int(${LINE}) - 1) * aiotbit.display.LINE_H, ${COLOR}, ('line', ${LINE}))\n`;
        },
        emu(_, args) {
          const { LINE, TEXT } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawTextLine(\`$\{${TEXT}}\`, (${LINE}) - 1, ${color});\n`;
        },
      },
      '---',
      {
        // 在 x,y 画一个颜色的点
        id: 'drawDot',
        text: translate('aiotbit.blocks.drawDot', 'draw pixel at x:%1 y:%2 color %3'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, COLOR } = args;
          return `aiotbit.display.dot(${X}, ${Y}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X, Y } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawPixel(${X}, ${Y}, ${color});\n`;
        },
      },
      {
        // 将画线宽设为 n
        id: 'setLineWidth',
        text: translate('aiotbit.blocks.setLineWidth', 'set line width to %1'),
        inputs: {
          WIDTH: {
            type: 'integer',
            defaultValue: 1,
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.set_line_width(${args.WIDTH})\n`;
        },
        emu(_, args) {
          return `runtime.setLineWidth(${args.WIDTH});\n`;
        },
      },
      {
        // 从 x1,y1 到 x2,y2 画线
        id: 'drawLine',
        text: translate('aiotbit.blocks.drawLine', 'draw line from x1:%1 y1:%2 to x2:%3 y2:%4 color %5'),
        inputs: {
          X1: {
            type: 'integer',
            defaultValue: 0,
          },
          Y1: {
            type: 'integer',
            defaultValue: 0,
          },
          X2: {
            type: 'integer',
            defaultValue: 100,
          },
          Y2: {
            type: 'integer',
            defaultValue: 100,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X1, Y1, X2, Y2, COLOR } = args;
          return `aiotbit.display.line(${X1}, ${Y1}, ${X2}, ${Y2}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X1, Y1, X2, Y2 } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawLine(${X1}, ${Y1}, ${X2}, ${Y2}, ${color});\n`;
        },
      },
      {
        // 画矩形（空心）
        id: 'drawRect',
        text: translate('aiotbit.blocks.drawRect', 'draw rectangle at x:%1 y:%2 width %3 height %4 color %5'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          WIDTH: {
            type: 'integer',
            defaultValue: 50,
          },
          HEIGHT: {
            type: 'integer',
            defaultValue: 50,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, WIDTH, HEIGHT, COLOR } = args;
          return `aiotbit.display.rect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X, Y, WIDTH, HEIGHT } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawRect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${color});\n`;
        },
      },
      {
        // 画圆（空心），x,y 为圆心
        id: 'drawCircle',
        text: translate('aiotbit.blocks.drawCircle', 'draw circle at x:%1 y:%2 radius %3 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          RADIUS: {
            type: 'integer',
            defaultValue: 30,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, RADIUS, COLOR } = args;
          return `aiotbit.display.circle(${X}, ${Y}, ${RADIUS}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X, Y, RADIUS } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.drawEllipse(${X}, ${Y}, ${RADIUS}, ${RADIUS}, ${color});\n`;
        },
      },
      '---',
      {
        // 填充矩形
        id: 'fillRect',
        text: translate('aiotbit.blocks.fillRect', 'fill rectangle at x:%1 y:%2 width %3 height %4 color %5'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          WIDTH: {
            type: 'integer',
            defaultValue: 50,
          },
          HEIGHT: {
            type: 'integer',
            defaultValue: 50,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, WIDTH, HEIGHT, COLOR } = args;
          return `aiotbit.display.fill_rect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X, Y, WIDTH, HEIGHT } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.fillRect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${color});\n`;
        },
      },
      {
        // 填充正圆，x,y 为圆心
        id: 'fillCircle',
        text: translate('aiotbit.blocks.fillCircle', 'fill circle at x:%1 y:%2 radius %3 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          RADIUS: {
            type: 'integer',
            defaultValue: 30,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          const { X, Y, RADIUS, COLOR } = args;
          return `aiotbit.display.fill_circle(${X}, ${Y}, ${RADIUS}, ${COLOR})\n`;
        },
        emu(_, args) {
          const { X, Y, RADIUS } = args;
          const color = args.COLOR || "'#ffffff'";
          return `runtime.fillEllipse(${X}, ${Y}, ${RADIUS}, ${RADIUS}, ${color});\n`;
        },
      },
      '---',
      {
        // 将第 n 个（或全部）灯设为指定颜色与亮度
        id: 'setLeds',
        text: translate('aiotbit.blocks.setLeds', 'set LED %1 to color %2 brightness %3'),
        inputs: {
          INDEX: {
            menu: 'LEDS',
            defaultValue: '1',
          },
          COLOR: {
            type: 'color',
          },
          BRIGHTNESS: {
            type: 'integer',
            defaultValue: 10,
          },
        },
        mpy(_, args, defs) {
          const { INDEX, COLOR, BRIGHTNESS } = args;
          return `aiotbit.display.led_set(${INDEX}, ${COLOR}, ${BRIGHTNESS})\n`;
        },
        emu(_, args) {
          const { INDEX, COLOR, BRIGHTNESS } = args;
          const color = COLOR || "'#ffffff'";
          const brightness = BRIGHTNESS || 10;
          const indexes = INDEX === '0' ? [0, 1, 2] : [parseInt(INDEX, 10) - 1];
          return indexes.map((index) => `runtime.setLed(${index}, ${color}, ${brightness});\n`).join('');
        },
      },
      {
        // 关闭第 n 个（或全部）灯
        id: 'closeLeds',
        text: translate('aiotbit.blocks.closeLeds', 'turn off LED %1'),
        inputs: {
          INDEX: {
            menu: 'LEDS',
            defaultValue: '1',
          },
        },
        mpy(_, args, defs) {
          return `aiotbit.display.led_off(${args.INDEX})\n`;
        },
        emu(_, args) {
          const { INDEX } = args;
          const indexes = INDEX === '0' ? [0, 1, 2] : [parseInt(INDEX, 10) - 1];
          return indexes.map((index) => `runtime.setLed(${index}, 'white', 0);\n`).join('');
        },
      },
    ],
    menus: {
      LEDS: {
        items: [
          ['1', '1'],
          ['2', '2'],
          ['3', '3'],
          [translate('aiotbit.blocks.ledAll', 'all'), '0'],
        ],
      },
    },
  };
};

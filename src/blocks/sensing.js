import { ScratchBlocks } from '@blockcode/blocks';
import { themeColors, translate } from '@blockcode/core';

import { getBoardPins } from './pins';

// 手势判定条件：基于加速度（单位 g，板子水平朝上时约为 (0, 0, +1)）
const gestureConditions = {
  shake: 'abs((x*x+y*y+z*z)**0.5-1.0)>0.6',
  leds_up: 'y<-0.5',
  leds_down: 'y>0.5',
  screen_up: 'z>0.5',
  screen_down: 'z<-0.5',
  tilt_left: 'x<-0.5',
  tilt_right: 'x>0.5',
  free_fall: '(x*x+y*y+z*z)**0.5<0.4',
  '3g': '(x*x+y*y+z*z)**0.5>3',
  '6g': '(x*x+y*y+z*z)**0.5>6',
  '8g': '(x*x+y*y+z*z)**0.5>8',
};

export default (i) => {
  const pins = getBoardPins();

  return {
    id: 'sensing',
    name: '%{BKY_CATEGORY_SENSING}',
    themeColor: themeColors.blocks.sensing.primary,
    inputColor: themeColors.blocks.sensing.secondary,
    otherColor: themeColors.blocks.sensing.tertiary,
    order: i,
    blocks: [
      {
        // 按键按下
        id: 'keypressed',
        text: ScratchBlocks.Msg.SENSING_KEYPRESSED,
        output: 'boolean',
        inputs: {
          KEY_OPTION: {
            menu: [
              ['a', 'a'],
              ['b', 'b'],
              ['a+b', 'ab'],
            ],
          },
        },
        mpy(_, args, defs) {
          defs['import_boarddev'] = 'import boarddev';
          const key = args.KEY_OPTION || 'a';
          let code = 'boarddev.button_a.value() == 0';
          if (key === 'b') {
            code = 'boarddev.button_b.value() == 0';
          } else if (key === 'ab') {
            code = 'boarddev.button_a.value() == 0 and boarddev.button_b.value() == 0';
          }
          return [`(${code})`, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const key = args.KEY_OPTION || 'a';
          return [`runtime.getData('button-${key}', false)`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 磁力
        id: 'magneticForce',
        text: translate('aiotbit.blocks.magneticForce', 'magnetic force %1'),
        output: 'number',
        inputs: {
          MAGNETIC_OPTION: {
            menu: 'xyz',
          },
        },
        mpy(_, args, defs) {
          const option = args.MAGNETIC_OPTION || 'x';
          if (option === 'strength') {
            return [
              '(lambda a:(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])**0.5)(aiotbit.sensor.imu().get_mag())',
              this.ORDER_FUNCTION_CALL,
            ];
          }
          const index = { x: 0, y: 1, z: 2 }[option] ?? 0;
          return [`aiotbit.sensor.imu().get_mag()[${index}]`, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const option = args.MAGNETIC_OPTION || 'x';
          return [`runtime.getData('magnetic-${option}', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 指南针朝向
        id: 'compassHeading',
        text: translate('aiotbit.blocks.compassHeading', 'compass heading'),
        output: 'number',
        mpy(_, args, defs) {
          return ['aiotbit.sensor.heading()', this.ORDER_FUNCTION_CALL];
        },
        emu() {
          return [`runtime.getData('heading', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 校准指南针
        id: 'calibrateCompass',
        text: translate('aiotbit.blocks.calibrateCompass', 'calibrate compass'),
        mpy(_, args, defs) {
          return 'aiotbit.sensor.imu().calibrate(20000, 20)\n';
        },
      },
      '---',
      {
        // 加速度
        id: 'acceleration',
        text: translate('aiotbit.blocks.acceleration', 'acceleration %1'),
        output: 'number',
        inputs: {
          XYZ_OPTION: {
            menu: 'xyz',
          },
        },
        mpy(_, args, defs) {
          const option = args.XYZ_OPTION || 'x';
          if (option === 'strength') {
            return [
              '(lambda a:(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])**0.5)(aiotbit.sensor.imu().get_accel())',
              this.ORDER_FUNCTION_CALL,
            ];
          }
          const index = { x: 0, y: 1, z: 2 }[option] ?? 0;
          return [`aiotbit.sensor.imu().get_accel()[${index}]`, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const option = args.XYZ_OPTION || 'x';
          return [`runtime.getData('accelerometer-${option}', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 陀螺仪（角速度）
        id: 'gyroscope',
        text: translate('aiotbit.blocks.gyroscope', 'gyroscope %1'),
        output: 'number',
        inputs: {
          XYZ_OPTION: {
            menu: [
              ['x', 'x'],
              ['y', 'y'],
              ['z', 'z'],
            ],
          },
        },
        mpy(_, args, defs) {
          const option = args.XYZ_OPTION || 'x';
          const index = { x: 0, y: 1, z: 2 }[option] ?? 0;
          return [`aiotbit.sensor.imu().get_gyro()[${index}]`, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const option = args.XYZ_OPTION || 'x';
          return [`runtime.getData('gyroscope-${option}', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 旋转（俯仰/横滚/偏航）
        id: 'rotation',
        text: translate('aiotbit.blocks.rotation', 'rotation %1'),
        output: 'number',
        inputs: {
          ROTATE_OPTION: {
            menu: [
              [translate('aiotbit.blocks.rotationPitch', 'pitch'), 'pitch'],
              [translate('aiotbit.blocks.rotationRoll', 'roll'), 'roll'],
              [translate('aiotbit.blocks.rotationYaw', 'yaw'), 'yaw'],
            ],
          },
        },
        mpy(_, args, defs) {
          const option = args.ROTATE_OPTION || 'pitch';
          let code = 'aiotbit.sensor.imu().get_pitch_roll_deg()[0]';
          if (option === 'roll') {
            code = 'aiotbit.sensor.imu().get_pitch_roll_deg()[1]';
          } else if (option === 'yaw') {
            code = 'aiotbit.sensor.imu().get_yaw_deg()';
          }
          return [code, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const option = args.ROTATE_OPTION || 'pitch';
          return [`runtime.getData('rotation-${option}', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 手势
        id: 'gesture',
        text: translate('aiotbit.blocks.gesture', 'is %1 gesture?'),
        output: 'boolean',
        inputs: {
          OPTION: {
            menu: [
              // [translate('aiotbit.blocks.gestureShake', 'shake'), 'shake'],
              [translate('aiotbit.blocks.gestureLedsUp', 'leds up'), 'leds_up'],
              [translate('aiotbit.blocks.gestureLedsDown', 'leds down'), 'leds_down'],
              [translate('aiotbit.blocks.gestureScreenUp', 'screen up'), 'screen_up'],
              [translate('aiotbit.blocks.gestureScreenDown', 'screen down'), 'screen_down'],
              [translate('aiotbit.blocks.gestureTiltLeft', 'tilt left'), 'tilt_left'],
              [translate('aiotbit.blocks.gestureTiltRight', 'tilt right'), 'tilt_right'],
              [translate('aiotbit.blocks.gestureFreeFall', 'free fall'), 'free_fall'],
              // [translate('aiotbit.blocks.gesture3g', '3g'), '3g'],
              // [translate('aiotbit.blocks.gesture6g', '6g'), '6g'],
              // [translate('aiotbit.blocks.gesture8g', '8g'), '8g'],
            ],
          },
        },
        mpy(_, args, defs) {
          const option = args.OPTION || 'free_fall';
          const cond = gestureConditions[option] || gestureConditions.shake;
          return [`(lambda x,y,z:${cond})(aiotbit.sensor.imu().get_accel())`, this.ORDER_FUNCTION_CALL];
        },
        emu(_, args) {
          const option = args.OPTION || 'free_fall';
          return [`runtime.getData('gesture-${option}', false)`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 环境温度
        id: 'environmentTemperature',
        text: translate('aiotbit.blocks.environmentTemperature', 'environment temperature (°C)'),
        output: 'number',
        mpy(_, args, defs) {
          return ['aiotbit.sensor.env().temperature', this.ORDER_FUNCTION_CALL];
        },
        emu() {
          return [`runtime.getData('temperature', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 环境湿度
        id: 'environmentHumidity',
        text: translate('aiotbit.blocks.environmentHumidity', 'environment humidity (%)'),
        output: 'number',
        mpy(_, args, defs) {
          return ['aiotbit.sensor.env().humidity', this.ORDER_FUNCTION_CALL];
        },
        emu() {
          return [`runtime.getData('humidity', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 环境光强度
        id: 'environmentLight',
        text: translate('aiotbit.blocks.environmentLight', 'environment light intensity'),
        output: 'number',
        mpy(_, args, defs) {
          return ['(aiotbit.sensor.env().als*4096//65536)', this.ORDER_FUNCTION_CALL];
        },
        emu() {
          return [`runtime.getData('brightness', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 接近
        id: 'proximity',
        text: translate('aiotbit.blocks.proximity', 'proximity (screen)'),
        output: 'number',
        mpy(_, args, defs) {
          return ['(aiotbit.sensor.env().ps*4096//65536)', this.ORDER_FUNCTION_CALL];
        },
        emu() {
          return [`runtime.getData('proximity', 0)`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 运行时长
        id: 'runtime',
        text: translate('esp32.blocks.runtime', 'run time %1'),
        output: 'number',
        inputs: {
          UNIT: {
            menu: [
              [translate('esp32.blocks.runtimeMilliseconds', 'milliseconds'), 'MS'],
              [translate('esp32.blocks.runtimeSeconds', 'seconds'), 'SEC'],
            ],
          },
        },
        mpy(_, args) {
          let code = 'time.ticks_diff(time.ticks_ms(), _times__)';
          if (args.UNIT === 'SEC') {
            code = `(${code}/1000)`;
          }
          return [code, this.ORDER_FUNCTION_CALL];
        },
        emu(block) {
          const unit = block.getFieldValue('UNIT');
          let code = 'runtime.times';
          if (unit === 'SEC') {
            code = `(${code} / 1000)`;
          }
          return [code];
        },
      },
      '---',
      {
        // CPU 温度
        id: 'temperature',
        text: translate('esp32.blocks.temperature', 'CPU temperature'),
        output: 'number',
        mpy(_, args, defs) {
          defs['import_esp32'] = 'import esp32';
          const code = '((esp32.raw_temperature() - 32) * 5 / 9)';
          return [code, this.ORDER_FUNCTION_CALL];
        },
        emu(block) {
          const code = `runtime.getData('temperature', 0)`;
          return [code];
        },
      },
      '---',
      {
        //
        id: 'i2c',
        text: translate('esp32.blocks.i2cScan', 'I2C pins scl:%1 sda:%2 devices scan'),
        inputs: {
          SCL: {
            menu: pins.all,
            defaultValue: pins.i2c.scl,
          },
          SDA: {
            menu: pins.all,
            defaultValue: pins.i2c.sda,
          },
        },
        mpy(_, args, defs) {
          const chan = args.SCL === pins.i2c.scl && args.SDA === pins.i2c.sda ? pins.i2c.channel : 1;
          const i2c = `i2c${chan}_${args.SCL}_${args.SDA}`;
          defs['import_pin'] = 'from machine import Pin';
          defs['import_i2c'] = 'from machine import I2C';
          defs[i2c] = `${i2c} = I2C(${chan}, scl=Pin(${args.SCL}), sda=Pin(${args.SDA}))`;
          const code = `print(${i2c}.scan())\n`;
          return code;
        },
      },
    ],
    menus: {
      xyz: {
        items: [
          ['x', 'x'],
          ['y', 'y'],
          ['z', 'z'],
          // [translate('aiotbit.blocks.strength', 'strength'), 'strength'],
        ],
      },
    },
  };
};

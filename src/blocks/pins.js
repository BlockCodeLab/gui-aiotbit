import { themeColors, translate } from '@blockcode/core';

const ESP32S3_PINS = [
  ['P0', 'P0'],
  ['P1', 'P1'],
  ['P2', 'P2'],
  ['P3', 'P3'],
  ['P4', 'P4'],
  ['P5', 'P5'],
  ['P6', 'P6'],
  ['P7', 'P7'],
  ['P8', 'P8'],
  ['P9', 'P9'],
  ['P10', 'P10'],
  ['P11', 'P11'],
  ['P12', 'P12'],
  ['P13', 'P13'],
  ['P14', 'P14'],
  ['P15', 'P15'],
  ['P16', 'P16'],
  ['P19', 'P19'],
  ['P20', 'P20'],
];
const ESP32S3_ADC_PINS = [
  ['P0', 'P0'],
  ['P1', 'P1'],
  ['P2', 'P2'],
  ['P3', 'P3'],
  ['P4', 'P4'],
  ['P10', 'P10'],
  ['P11', 'P11'],
];
const I2C_CHANS = { channel: 0, scl: 'P19', sda: 'P20' };

export const getBoardPins = () => {
  const all = ESP32S3_PINS;
  const adc = ESP32S3_ADC_PINS;
  const i2c = I2C_CHANS;
  const out = all;
  return {
    all,
    out,
    adc,
    i2c,
    pwm: out,
    in: all,
  };
};

export default () => {
  const boardPins = getBoardPins();
  return {
    id: 'pin',
    name: translate('esp32.blocks.pin', 'Pins'),
    themeColor: themeColors.blocks.motion.primary,
    inputColor: themeColors.blocks.motion.secondary,
    otherColor: themeColors.blocks.motion.tertiary,
    order: 0,
    blocks: [
      {
        // 设置模式
        id: 'setmode',
        text: translate('esp32.blocks.setmode', 'set pin %1 mode to %2'),
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
          MODE: {
            menu: [
              [translate('esp32.blocks.ouputMode', 'output'), 'OUTPUT'],
              [translate('esp32.blocks.inputMode', 'input'), 'INPUT'],
              [translate('esp32.blocks.inputPullUpMode', 'input pull-up'), 'INPUT_PULLUP'],
              [translate('esp32.blocks.inputPullDownMode', 'input pull-down'), 'INPUT_PULLDOWN'],
            ],
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          const mode = block.getFieldValue('MODE') || 'OUTPUT';
          this.definitions_['import_pin'] = 'from machine import Pin';

          let code = '';
          if (mode === 'INPUT') {
            code = `${pinName} = Pin(${pin}, Pin.IN)`;
          } else if (mode === 'INPUT_PULLUP') {
            code = `${pinName} = Pin(${pin}, Pin.IN, Pin.PULL_UP)`;
          } else if (mode === 'INPUT_PULLDOWN') {
            code = `${pinName} = Pin(${pin}, Pin.IN, Pin.PULL_DOWN)`;
          } else {
            code = `${pinName} = Pin(${pin}, Pin.OUT)`;
          }
          this.definitions_[pinName] = code;

          return '';
        },
      },
      '---',
      {
        // 数字引脚设为
        id: 'setdigital',
        text: translate('esp32.blocks.setdigital', 'set pin %1 to %2'),
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
          VALUE: {
            inputMode: true,
            type: 'integer',
            defaultValue: '1',
            menu: [
              [translate('esp32.blocks.digitalHigh', 'high'), '1'],
              [translate('esp32.blocks.digitalLow', 'low'), '0'],
            ],
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          const value = this.valueToCode(block, 'VALUE', this.ORDER_NONE);
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_[pinName] = this.definitions_[pinName] ?? `${pinName} = Pin(${pin}, Pin.OUT)`;
          const code = `${pinName}.value(${value})\n`;
          return code;
        },
      },
      {
        // 数字引脚是否为高电平？
        id: 'digital',
        text: translate('esp32.blocks.isDigitalHigh', 'pin %1 is high?'),
        output: 'boolean',
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_[pinName] = `${pinName} = Pin(${pin}, Pin.IN)`;
          return [`(${pinName}.value() == 1)`, this.ORDER_RELATIONAL];
        },
        emu(block) {
          const pinName = block.getFieldValue('PIN');
          const code = `(runtime.getData("${pinName}", 0) > 459)`;
          return [code];
        },
      },
      {
        // 数字引脚是否为低电平？
        id: 'digitalLow',
        text: translate('esp32.blocks.isDigitalLow', 'pin %1 is low?'),
        output: 'boolean',
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_[pinName] = `${pinName} = Pin(${pin}, Pin.IN)`;
          return [`(${pinName}.value() == 0)`, this.ORDER_RELATIONAL];
        },
        emu(block) {
          const pinName = block.getFieldValue('PIN');
          const code = `(runtime.getData("${pinName}", 0) < 460)`;
          return [code];
        },
      },
      {
        // 模拟引脚值
        id: 'analog',
        text: translate('esp32.blocks.analogValue', 'pin %1 analog value'),
        output: 'integer',
        inputs: {
          PIN: {
            menu: boardPins.adc,
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_['import_adc'] = 'from machine import ADC';
          this.definitions_[pinName] = `${pinName} = ADC(Pin(${pin}))`;
          this.definitions_[`${pinName}_atten`] = `${pinName}.atten(ADC.ATTN_11DB)`;
          this.definitions_[`${pinName}_width`] = `${pinName}.width(ADC.WIDTH_10BIT)`;
          return [`${pinName}.read()`, this.ORD_FUNCTION_CALL];
        },
        emu(block) {
          const pinName = block.getFieldValue('PIN');
          const code = `runtime.getData("${pinName}", 0)`;
          return [code];
        },
      },
      '---',
      {
        // PWM 引脚频率设为
        id: 'setPWMFreq',
        text: translate('esp32.blocks.setpwmfreq', 'set pin %1 pwm frequency to %2 Hz'),
        inputs: {
          PIN: {
            menu: boardPins.pwm,
          },
          FREQ: {
            type: 'integer',
            defaultValue: '1000',
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          const freq = this.valueToCode(block, 'FREQ', this.ORDER_NONE);
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_['import_pwm'] = 'from machine import PWM';
          this.definitions_[pinName] = `${pinName} = PWM(Pin(${pin}), freq=1000)`;
          const code = `${pinName}.freq(${freq})\n`;
          return code;
        },
      },
      {
        // PWM 引脚设为
        id: 'setPWM',
        text: translate('esp32.blocks.setpwm', 'set pin %1 pwm to %2'),
        inputs: {
          PIN: {
            menu: boardPins.pwm,
          },
          VALUE: {
            shadow: 'slider1023',
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          const value = this.valueToCode(block, 'VALUE', this.ORDER_NONE);
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_['import_pwm'] = 'from machine import PWM';
          this.definitions_[pinName] = `${pinName} = PWM(Pin(${pin}), freq=1000)`;
          const code = `${pinName}.duty(${value})\n`;
          return code;
        },
      },
      {
        // 0-1023 滑块
        id: 'slider1023',
        shadow: true,
        output: 'integer',
        inputs: {
          VALUE: {
            type: 'slider',
            min: 0,
            max: 1023,
            step: 1,
            defaultValue: 512,
          },
        },
        mpy(block) {
          const value = block.getFieldValue('VALUE') || 0;
          return [value, this.ORDER_ATOMIC];
        },
      },
      '---',
      {
        // 设置中断
        id: 'attachinterrupt',
        text: translate('esp32.blocks.attachinterrupt', 'attach pin %1 interrupt to %2'),
        substack: true,
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
          INTERRUPT: {
            menu: [
              [translate('esp32.blocks.interruptRising', 'rising'), 'RISING'],
              [translate('esp32.blocks.interruptFalling', 'falling'), 'FALLING'],
              [translate('esp32.blocks.interruptChange', 'change'), 'CHANGE'],
              [translate('esp32.blocks.interruptHigh', 'high'), 'HIGH'],
              [translate('esp32.blocks.interruptLow', 'low'), 'LOW'],
            ],
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          const pinName = `pin_${pin}`;
          const flagName = this.createName('event_flag');
          const interrupt = block.getFieldValue('INTERRUPT') || 'RISING';
          this.definitions_['import_pin'] = 'from machine import Pin';
          this.definitions_[pinName] = this.definitions_[pinName] ?? `${pinName} = Pin(${pin}, Pin.IN)`;
          this.definitions_[flagName] = `${flagName} = asyncio.ThreadSafeFlag()`;

          // 定义中断回调函数
          let branchCode = this.statementToCode(block, 'SUBSTACK') || this.PASS;
          let code = '';
          code += 'while True:\n';
          code += `${this.INDENT}await ${flagName}.wait()\n`;
          code += branchCode;

          branchCode = this.prefixLines(code, this.INDENT);
          branchCode = this.addEventTrap(branchCode, 'pin_irq');
          code = '@_tasks__.append\n';
          code += branchCode;
          this.definitions_[`${flagName}_callback`] = code;

          const triggerMap = {
            RISING: 'Pin.IRQ_RISING',
            FALLING: 'Pin.IRQ_FALLING',
            CHANGE: 'Pin.IRQ_RISING | Pin.IRQ_FALLING',
            HIGH: 'Pin.IRQ_HIGH_LEVEL',
            LOW: 'Pin.IRQ_LOW_LEVEL',
          };
          const trigger = triggerMap[interrupt] || 'Pin.IRQ_RISING';
          return `${pinName}.irq(trigger=${trigger}, handler=lambda _: ${flagName}.set())\n`;
        },
      },
      {
        // 解除中断
        id: 'detachinterrupt',
        text: translate('esp32.blocks.detachinterrupt', 'detach pin %1 interrupt'),
        inputs: {
          PIN: {
            menu: boardPins.all,
          },
        },
        mpy(block) {
          const pin = block.getFieldValue('PIN') || 0;
          return `pin_${pin}.irq(handler=None)\n`;
        },
      },
    ],
  };
};

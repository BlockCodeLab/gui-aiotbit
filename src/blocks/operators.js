import { ScratchBlocks } from '@blockcode/blocks';
import { themeColors, translate } from '@blockcode/core';

const ToBytes = `
def to_bytes(val):
  if isinstance(val, int):
    if val <= 0:
        return bytes(b"\\x00")
    size = 0
    temp = val
    while temp > 0:
      size += 1
      temp >>= 8
    return val.to_bytes(size, "big")
  if isinstance(val, str):
    val = val.replace(" ", "").replace(":", "").replace(",", "")
    return bytes.fromhex(val)
  return bytes(b"")
`;

export default (i) => ({
  id: 'operator',
  name: '%{BKY_CATEGORY_OPERATORS}',
  themeColor: themeColors.blocks.operators.primary,
  inputColor: themeColors.blocks.operators.secondary,
  otherColor: themeColors.blocks.operators.tertiary,
  order: i,
  blocks: [
    {
      // 运算
      id: 'calculate',
      text: '%1 %2 %3',
      output: 'number',
      inputs: {
        NUM1: {
          type: 'number',
          defaultValue: 0,
        },
        SYMBOL: {
          menu: [
            ['+', '+'],
            ['-', '-'],
            ['×', '*'],
            ['÷', '/'],
          ],
        },
        NUM2: {
          type: 'number',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '+';

        const orders = {
          '+': this.ORDER_ADDITION,
          '-': this.ORDER_SUBTRACTION,
          '*': this.ORDER_MULTIPLICATION,
          '/': this.ORDER_DIVISION,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '+';

        const orders = {
          '+': this.ORDER_ADDITION,
          '-': this.ORDER_SUBTRACTION,
          '*': this.ORDER_MULTIPLICATION,
          '/': this.ORDER_DIVISION,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
    },
    '---',
    {
      // 随机
      id: 'random',
      text: ScratchBlocks.Msg.OPERATORS_RANDOM,
      output: 'number',
      inputs: {
        FROM: {
          type: 'integer',
          defaultValue: 1,
        },
        TO: {
          type: 'integer',
          defaultValue: 10,
        },
      },
      mpy(block) {
        this.definitions_['import_random'] = 'import random';
        const from = this.valueToCode(block, 'FROM', this.ORDER_NONE);
        const to = this.valueToCode(block, 'TO', this.ORDER_NONE);
        const code = `random.randint(${from}, ${to})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const from = this.valueToCode(block, 'FROM', this.ORDER_NONE);
        const to = this.valueToCode(block, 'TO', this.ORDER_NONE);
        const code = `Math.round(${from}+Math.random()*${to})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    '---',
    {
      // 比较
      id: 'compare',
      text: '%1 %2 %3',
      output: 'boolean',
      inputs: {
        NUM1: {
          type: 'string',
          defaultValue: 0,
        },
        SYMBOL: {
          menu: [
            ['>', '>'],
            ['<', '<'],
            ['=', '=='],
            ['≥', '>='],
            ['≤', '<='],
            ['≠', '!='],
          ],
        },
        NUM2: {
          type: 'string',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '>';

        const orders = {
          '>': this.ORDER_RELATIONAL,
          '<': this.ORDER_RELATIONAL,
          '==': this.ORDER_EQUALITY,
          '>=': this.ORDER_RELATIONAL,
          '<=': this.ORDER_RELATIONAL,
          '!=': this.ORDER_EQUALITY,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '>';

        const orders = {
          '>': this.ORDER_RELATIONAL,
          '<': this.ORDER_RELATIONAL,
          '==': this.ORDER_EQUALITY,
          '>=': this.ORDER_RELATIONAL,
          '<=': this.ORDER_RELATIONAL,
          '!=': this.ORDER_EQUALITY,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
    },
    '---',
    {
      // 与
      id: 'and',
      text: ScratchBlocks.Msg.OPERATORS_AND,
      output: 'boolean',
      inputs: {
        OPERAND1: {
          type: 'boolean',
        },
        OPERAND2: {
          type: 'boolean',
        },
      },
      mpy(block) {
        const operand1 = this.valueToCode(block, 'OPERAND1', this.ORDER_NONE);
        const operand2 = this.valueToCode(block, 'OPERAND2', this.ORDER_NONE);
        const code = `(${operand1} and ${operand2})`;
        return [code, this.ORDER_LOGICAL_AND];
      },
      emu(block) {
        const operand1 = this.valueToCode(block, 'OPERAND1', this.ORDER_NONE);
        const operand2 = this.valueToCode(block, 'OPERAND2', this.ORDER_NONE);
        const code = `(${operand1} && ${operand2})`;
        return [code, this.ORDER_LOGICAL_AND];
      },
    },
    {
      // 或
      id: 'or',
      text: ScratchBlocks.Msg.OPERATORS_OR,
      output: 'boolean',
      inputs: {
        OPERAND1: {
          type: 'boolean',
        },
        OPERAND2: {
          type: 'boolean',
        },
      },
      mpy(block) {
        const operand1 = this.valueToCode(block, 'OPERAND1', this.ORDER_NONE);
        const operand2 = this.valueToCode(block, 'OPERAND2', this.ORDER_NONE);
        const code = `(${operand1} or ${operand2})`;
        return [code, this.ORDER_LOGICAL_OR];
      },
      emu(block) {
        const operand1 = this.valueToCode(block, 'OPERAND1', this.ORDER_NONE);
        const operand2 = this.valueToCode(block, 'OPERAND2', this.ORDER_NONE);
        const code = `(${operand1} || ${operand2})`;
        return [code, this.ORDER_LOGICAL_OR];
      },
    },
    {
      // 非
      id: 'not',
      text: ScratchBlocks.Msg.OPERATORS_NOT,
      output: 'boolean',
      inputs: {
        OPERAND: {
          type: 'boolean',
        },
      },
      mpy(block) {
        const operand = this.valueToCode(block, 'OPERAND', this.ORDER_NONE) || 'True';
        const code = `(not ${operand})`;
        return [code, this.ORDER_LOGICAL_NOT];
      },
      emu(block) {
        const operand = this.valueToCode(block, 'OPERAND', this.ORDER_NONE) || 'True';
        const code = `(!${operand})`;
        return [code, this.ORDER_LOGICAL_NOT];
      },
    },
    '---',
    {
      // 位运算
      id: 'bitwise',
      text: '%1 %2 %3',
      output: 'number',
      inputs: {
        NUM1: {
          type: 'integer',
          defaultValue: 0,
        },
        SYMBOL: {
          menu: [
            ['&', '&'],
            ['|', '|'],
            ['^', '^'],
            ['<<', '<<'],
            ['>>', '>>'],
          ],
        },
        NUM2: {
          type: 'integer',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '&';

        const orders = {
          '&': this.ORDER_BITWISE_AND,
          '|': this.ORDER_BITWISE_OR,
          '^': this.ORDER_BITWISE_XOR,
          '<<': this.ORDER_BITWISE_SHIFT,
          '>>': this.ORDER_BITWISE_SHIFT,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const symbol = block.getFieldValue('SYMBOL') || '&';

        const orders = {
          '&': this.ORDER_BITWISE_AND,
          '|': this.ORDER_BITWISE_OR,
          '^': this.ORDER_BITWISE_XOR,
          '<<': this.ORDER_BITWISE_SHIFT,
          '>>': this.ORDER_BITWISE_SHIFT,
        };
        const code = `(${num1} ${symbol} ${num2})`;
        return [code, orders[symbol]];
      },
    },
    {
      // 位运算非
      id: 'bitwise_not',
      text: '~ %1',
      output: 'number',
      inputs: {
        NUM: {
          type: 'integer',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);
        const code = `(~${num})`;
        return [code, this.ORDER_BITWISE_NOT];
      },
      emu(block) {
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);
        const code = `(~${num})`;
        return [code, this.ORDER_BITWISE_NOT];
      },
    },
    '---',
    {
      // 最大值
      id: 'larger',
      text: translate('esp32.blocks.operatorLarger', 'larger of %1 and %2'),
      output: 'number',
      inputs: {
        NUM1: {
          type: 'number',
          defaultValue: 0,
        },
        NUM2: {
          type: 'number',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `max(${num1}, ${num2})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `Math.max(${num1}, ${num2})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    {
      // 最小值
      id: 'smaller',
      text: translate('esp32.blocks.operatorSmaller', 'smaller of %1 and %2'),
      output: 'number',
      inputs: {
        NUM1: {
          type: 'number',
          defaultValue: 0,
        },
        NUM2: {
          type: 'number',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `min(${num1}, ${num2})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `Math.min(${num1}, ${num2})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    {
      // 余数
      id: 'mod',
      text: ScratchBlocks.Msg.OPERATORS_MOD,
      output: 'number',
      inputs: {
        NUM1: {
          type: 'integer',
          defaultValue: 0,
        },
        NUM2: {
          type: 'integer',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `int(${num1} % ${num2})`;
        return [code, this.ORDER_MODULUS];
      },
      emu(block) {
        const num1 = this.valueToCode(block, 'NUM1', this.ORDER_NONE);
        const num2 = this.valueToCode(block, 'NUM2', this.ORDER_NONE);
        const code = `(${num1} % ${num2})`;
        return [code, this.ORDER_MODULUS];
      },
    },
    {
      // 四舍五入
      id: 'round',
      text: ScratchBlocks.Msg.OPERATORS_ROUND,
      output: 'number',
      inputs: {
        NUM: {
          type: 'number',
          defaultValue: 0,
        },
      },
      mpy(block) {
        this.definitions_['import_math'] = 'import math';
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);
        const code = `round(${num})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);
        const code = `Math.round(${num})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    '---',
    {
      // 函数
      id: 'mathop',
      text: ScratchBlocks.Msg.OPERATORS_MATHOP,
      output: 'number',
      inputs: {
        OPERATOR: {
          menu: [
            [ScratchBlocks.Msg.OPERATORS_MATHOP_ABS, 'math.fabs'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_FLOOR, 'math.floor'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_CEILING, 'math.ceil'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_SQRT, 'math.sqrt'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_SIN, 'math.sin'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_COS, 'math.cos'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_TAN, 'math.tan'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_ASIN, 'math.asin'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_ACOS, 'math.acos'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_ATAN, 'math.atan'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_LN, 'math.log'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_LOG, 'math.log10'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_EEXP, 'math.exp'],
            [ScratchBlocks.Msg.OPERATORS_MATHOP_10EXP, 'pow10'],
          ],
        },
        NUM: {
          type: 'integer',
          defaultValue: 0,
        },
      },
      mpy(block) {
        this.definitions_['import_math'] = 'import math';
        const operator = block.getFieldValue('OPERATOR') || 'abs';
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);

        let code = '';
        if (operator === 'pow10') {
          code += `math.pow(10, ${num})`;
        } else {
          code += `${operator}(${num})`;
        }
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const operator = block.getFieldValue('OPERATOR') || 'math.fabs';
        const num = this.valueToCode(block, 'NUM', this.ORDER_NONE);

        let code = '';
        if (operator === 'pow10') {
          code += `Math.pow(10, ${num})`;
        } else {
          code += `Math.${operator.replace(/^math\./, '')}(${num})`;
        }
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    '---',
    {
      // 约束
      id: 'constrain',
      text: translate('esp32.blocks.dataConstrain', 'constrain %1 between %2 to %3'),
      output: 'number',
      inputs: {
        DATA: {
          type: 'integer',
          defaultValue: 0,
        },
        FROM: {
          type: 'integer',
          defaultValue: 0,
        },
        TO: {
          type: 'integer',
          defaultValue: 255,
        },
      },
      mpy(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        const from = this.valueToCode(block, 'FROM', this.ORDER_NONE);
        const to = this.valueToCode(block, 'TO', this.ORDER_NONE);
        return [`min(max(${data}, ${from}), ${to})`, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        const from = this.valueToCode(block, 'FROM', this.ORDER_NONE);
        const to = this.valueToCode(block, 'TO', this.ORDER_NONE);
        return [`Math.min(Math.max(${data}, ${from}), ${to})`, this.ORDER_FUNCTION_CALL];
      },
    },
    {
      // 映射
      id: 'map',
      text: translate('esp32.blocks.dataMap', 'map %1 from %2 - %3 to %4 - %5'),
      output: 'number',
      inputs: {
        DATA: {
          type: 'integer',
          defaultValue: 0,
        },
        FROMLOW: {
          type: 'integer',
          defaultValue: 0,
        },
        FROMHIGH: {
          type: 'integer',
          defaultValue: 1023,
        },
        TOLOW: {
          type: 'integer',
          defaultValue: 0,
        },
        TOHIGHT: {
          type: 'integer',
          defaultValue: 255,
        },
      },
      mpy(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        const fromlow = this.valueToCode(block, 'FROMLOW', this.ORDER_NONE);
        const fromhigh = this.valueToCode(block, 'FROMHIGH', this.ORDER_NONE);
        const tolow = this.valueToCode(block, 'TOLOW', this.ORDER_NONE);
        const tohigh = this.valueToCode(block, 'TOHIGHT', this.ORDER_NONE);
        const code = `(${data} - ${fromlow}) * (${tohigh} - ${tolow}) // (${fromhigh} - ${fromlow}) + ${tolow}`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        const fromlow = this.valueToCode(block, 'FROMLOW', this.ORDER_NONE);
        const fromhigh = this.valueToCode(block, 'FROMHIGH', this.ORDER_NONE);
        const tolow = this.valueToCode(block, 'TOLOW', this.ORDER_NONE);
        const tohigh = this.valueToCode(block, 'TOHIGHT', this.ORDER_NONE);
        const code = `Math.floor((${data} - ${fromlow}) * (${tohigh} - ${tolow}) / (${fromhigh} - ${fromlow}) + ${tolow})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    '---',
    {
      // 长度
      id: 'sizeof',
      text: translate('esp32.blocks.dataLengthOf', 'length of %1'),
      output: 'number',
      inputs: {
        DATA: {
          type: 'string',
          defaultValue: 'esp32',
        },
      },
      mpy(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        return [`len(${data})`, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        return [`(${data}.length ?? String(${data}).length)`, this.ORDER_ATOMIC];
      },
    },
    '---',
    {
      // 类型转换
      id: 'convert',
      text: translate('esp32.blocks.dataConvert', 'convert %1 to %2'),
      output: true,
      inputs: {
        DATA: {
          type: 'string',
          defaultValue: '3.1415',
        },
        TYPE: {
          menu: [
            [translate('esp32.blocks.dataConvert.int', 'int'), 'int'],
            [translate('esp32.blocks.dataConvert.float', 'float'), 'float'],
            [translate('esp32.blocks.dataConvert.string', 'str'), 'str'],
            [translate('esp32.blocks.dataConvert.list', 'list'), 'list'],
            [translate('esp32.blocks.dataConvert.bytes', 'bytes'), 'to_bytes'],
          ],
        },
      },
      mpy(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        const type = block.getFieldValue('TYPE') || 'int';

        // 转字节数组辅助函数
        if (type === 'to_bytes') {
          this.definitions_['to_bytes'] = ToBytes;
        }

        const code = `${type}(${data})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
      emu(block) {
        const data = this.valueToCode(block, 'DATA', this.ORDER_NONE);
        let type = block.getFieldValue('TYPE') || 'int';

        if (type === 'int') {
          type = 'parseInt';
        } else if (type === 'float') {
          type = 'parseFloat';
        } else if (type === 'str') {
          type = 'String';
        } else if (type === 'list') {
          type = 'Array.from';
        } else if (type === 'to_bytes') {
          type = 'Uint8Array.fromHex';
        }

        const code = `${type}(${data})`;
        return [code, this.ORDER_FUNCTION_CALL];
      },
    },
    '---',
    {
      id: 'colorRGB',
      text: translate('esp32.blocks.colorRGB', 'color R:[R] G:[G] B:[B]'),
      output: 'color',
      inputs: {
        R: {
          shadow: 'slider255r',
          defaultValue: 255,
        },
        G: {
          shadow: 'slider255g',
          defaultValue: 0,
        },
        B: {
          shadow: 'slider255b',
          defaultValue: 0,
        },
      },
      mpy(block) {
        const r = this.valueToCode(block, 'R', this.ORDER_NONE);
        const g = this.valueToCode(block, 'G', this.ORDER_NONE);
        const b = this.valueToCode(block, 'B', this.ORDER_NONE);
        const code = `(${r},${g},${b})`;
        return [code];
      },
      emu(block) {
        const r = this.valueToCode(block, 'R', this.ORDER_NONE);
        const g = this.valueToCode(block, 'G', this.ORDER_NONE);
        const b = this.valueToCode(block, 'B', this.ORDER_NONE);
        const code = `('#'+parseInt(((${r}&0xff)<<16)|((${g}&0xff)<<8)|(${b}&0xff)).toString(16).padStart(6,'0'))`;
        return [code];
      },
    },
    {
      // 0-255 滑块
      id: 'slider255r',
      shadow: true,
      output: 'integer',
      inputs: {
        R: {
          type: 'slider',
          min: 0,
          max: 255,
          step: 1,
          defaultValue: 128,
        },
      },
      mpy(block) {
        const value = block.getFieldValue('R') || 0;
        return [value, this.ORDER_ATOMIC];
      },
      emu(block) {
        const value = block.getFieldValue('R') || 0;
        return [value, this.ORDER_ATOMIC];
      },
    },
    {
      // 0-255 滑块
      id: 'slider255g',
      shadow: true,
      output: 'integer',
      inputs: {
        G: {
          type: 'slider',
          min: 0,
          max: 255,
          step: 1,
          defaultValue: 128,
        },
      },
      mpy(block) {
        const value = block.getFieldValue('G') || 0;
        return [value, this.ORDER_ATOMIC];
      },
      emu(block) {
        const value = block.getFieldValue('G') || 0;
        return [value, this.ORDER_ATOMIC];
      },
    },
    {
      // 0-255 滑块
      id: 'slider255b',
      shadow: true,
      output: 'integer',
      inputs: {
        B: {
          type: 'slider',
          min: 0,
          max: 255,
          step: 1,
          defaultValue: 128,
        },
      },
      mpy(block) {
        const value = block.getFieldValue('B') || 0;
        return [value, this.ORDER_ATOMIC];
      },
      emu(block) {
        const value = block.getFieldValue('B') || 0;
        return [value, this.ORDER_ATOMIC];
      },
    },
  ],
});

import { ScratchBlocks } from '@blockcode/blocks';
import { themeColors, translate } from '@blockcode/core';

export default (i) => ({
  id: 'control',
  name: '%{BKY_CATEGORY_CONTROL}',
  themeColor: themeColors.blocks.control.primary,
  inputColor: themeColors.blocks.control.secondary,
  otherColor: themeColors.blocks.control.tertiary,
  order: i,
  blocks: [
    {
      // 等待
      id: 'wait',
      text: translate('esp32.blocks.wait', 'wait %1 milliseconds'),
      inputs: {
        MS: {
          type: 'integer',
          defaultValue: 1000,
        },
      },
      mpy(block) {
        const ms = this.valueToCode(block, 'MS', this.ORDER_NONE);
        const code = `await asyncio.sleep_ms(${ms})\n`;
        return code;
      },
      emu(block) {
        const ms = this.valueToCode(block, 'MS', this.ORDER_NONE);
        const code = `await runtime.sleep(${ms}/1000);\n`;
        return code;
      },
    },
    {
      // 无限重复
      id: 'forever',
      text: ScratchBlocks.Msg.CONTROL_FOREVER,
      repeat: true,
      end: true,
    },
    '---',
    {
      // 重复次数
      id: 'repeat',
      text: ScratchBlocks.Msg.CONTROL_REPEAT,
      repeat: true,
      inputs: {
        TIMES: {
          type: 'integer',
          defaultValue: 10,
        },
      },
    },
    '---',
    {
      // 如果
      id: 'if',
      custom: true,
    },
    {
      // 如果否则
      id: 'if_else',
      custom: true,
    },
    {
      // 否则，如果
      id: 'elseif',
      text: translate('esp32.blocks.elseif', 'else if %1 then'),
      substack: true,
      inputs: {
        CONDITION: {
          type: 'boolean',
        },
      },
      mpy(block) {
        const condition = this.valueToCode(block, 'CONDITION', this.ORDER_NONE) || 'False';
        const branchCode = this.statementToCode(block, 'SUBSTACK') || this.PASS;

        // [TODO] 处理 elseif 前面没有 if 的错误情况
        let code = '';
        code += `elif ${condition}:\n`;
        code += branchCode;
        return code;
      },
      emu(block) {
        const condition = this.valueToCode(block, 'CONDITION', this.ORDER_NONE) || 'false';
        const branchCode = this.statementToCode(block, 'SUBSTACK');

        // [TODO] 处理 elseif 前面没有 if 的错误情况
        let code = '';
        code += `else if (${condition}) {\n`;
        code += branchCode;
        code += `}\n`;
        return code;
      },
    },
    {
      // 否则
      id: 'else',
      text: translate('esp32.blocks.else', 'else'),
      substack: true,
      mpy(block) {
        const branchCode = this.statementToCode(block, 'SUBSTACK') || this.PASS;

        // [TODO] 处理 else 前面没有 if 的错误情况
        let code = '';
        code += `else:\n`;
        code += branchCode;
        return code;
      },
      emu(block) {
        const branchCode = this.statementToCode(block, 'SUBSTACK');

        // [TODO] 处理 else 前面没有 if 的错误情况
        let code = '';
        code += `else {\n`;
        code += branchCode;
        code += `}\n`;
        return code;
      },
    },
    '---',
    {
      // 重复直到
      id: 'repeat_until',
      text: ScratchBlocks.Msg.CONTROL_REPEATUNTIL,
      repeat: true,
      inputs: {
        CONDITION: {
          type: 'boolean',
        },
      },
    },
    {
      // 当重复
      id: 'while',
      text: ScratchBlocks.Msg.CONTROL_WHILE,
      repeat: true,
      inputs: {
        CONDITION: {
          type: 'boolean',
        },
      },
    },
    {
      // continue
      id: 'continue',
      text: translate('esp32.blocks.continue', 'continue'),
      end: true,
      mpy(block) {
        return 'continue\n';
      },
      emu(block) {
        return 'continue;\n';
      },
    },
    {
      // break
      id: 'break',
      text: translate('esp32.blocks.break', 'break'),
      end: true,
      mpy(block) {
        return 'break\n';
      },
      emu(block) {
        return 'break;\n';
      },
    },
  ],
});

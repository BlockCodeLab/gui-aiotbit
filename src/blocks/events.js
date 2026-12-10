import { themeColors, translate } from '@blockcode/core';

export default (i) => {
  const timerIds = ['1', '2', '3', '4'];

  return {
    id: 'event',
    name: '%{BKY_CATEGORY_EVENTS}',
    themeColor: themeColors.blocks.events.primary,
    inputColor: themeColors.blocks.events.secondary,
    otherColor: themeColors.blocks.events.tertiary,
    order: i,
    blocks: [
      {
        // 开始
        id: 'whenstart',
        text: translate('esp32.blocks.whenstart', 'when {name} start', {
          name: translate('aiotbit.menubar.device', 'aiot:bit'),
        }),
        hat: true,
        mpy(block) {
          let branchCode = this.statementToCode(block) || this.PASS;
          branchCode = this.addEventTrap(branchCode, 'start');
          let code = '';
          code += '@_tasks__.append\n';
          code += branchCode;
          return code;
        },
      },
      '---',
      {
        // 设置定时器
        id: 'timerset',
        text: translate('esp32.blocks.timerset', 'trigger timer #%1 per %2 milliseconds'),
        substack: true,
        inputs: {
          ID: {
            menu: timerIds,
          },
          PERIOD: {
            type: 'integer',
            defaultValue: 500,
          },
        },
        mpy(block) {
          const period = this.valueToCode(block, 'PERIOD', this.ORDER_NONE) || 500;
          let id = parseInt(block.getFieldValue('ID') || '1', 10) - 1;
          if (id < 0) {
            id = 0;
          }
          const timerName = `timer_${id}`;
          const flagName = this.createName('event_flag');
          this.definitions_['import_timer'] = 'from machine import Timer';
          this.definitions_[timerName] = `${timerName} = Timer(${id})`;
          this.definitions_[flagName] = `${flagName} = asyncio.ThreadSafeFlag()`;

          // 定义定时器回调函数
          let branchCode = this.statementToCode(block, 'SUBSTACK') || this.PASS;
          let code = '';
          code += 'while True:\n';
          code += `${this.INDENT}await ${flagName}.wait()\n`;
          code += branchCode;

          branchCode = this.prefixLines(code, this.INDENT);
          branchCode = this.addEventTrap(branchCode, 'timer');
          code = '@_tasks__.append\n';
          code += branchCode;
          this.definitions_[`${flagName}_callback`] = code;

          return `${timerName}.init(mode=Timer.PERIODIC, period=${period}, callback=lambda _: ${flagName}.set())\n`;
        },
      },
      {
        // 关闭定时器
        id: 'timeroff',
        text: translate('esp32.blocks.timeroff', 'stop timer # %1'),
        inputs: {
          ID: {
            menu: timerIds,
          },
        },
        mpy(block) {
          let id = parseInt(block.getFieldValue('ID') || '1', 10) - 1;
          if (id < 0) {
            id = 0;
          }
          const code = `timer_${id}.deinit()\n`;
          return code;
        },
      },
    ],
  };
};

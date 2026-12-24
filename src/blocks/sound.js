import { themeColors, translate } from '@blockcode/core';

export default (i) => {
  return {
    id: 'sound',
    name: '%{BKY_CATEGORY_SOUND}',
    themeColor: themeColors.blocks.sounds.primary,
    inputColor: themeColors.blocks.sounds.secondary,
    otherColor: themeColors.blocks.sounds.tertiary,
    order: i,
    blocks: [
      {
        // 播放TF卡音频(sample.mp3)并等待
        id: 'soundPlayWait',
        text: translate('aiotbit.blocks.soundPlayWait', 'play TF card sound %1 until done'),
        inputs: {
          FILE: {
            type: 'string',
            defaultValue: 'sample.mp3',
          },
        },
        mpy(_, args, defs) {
          return `await aiotbit.audio.play_wait('/sd/' + ${args.FILE})\n`;
        },
      },
      {
        // 播放TF卡音频(sample.mp3)（后台播放）
        id: 'soundPlay',
        text: translate('aiotbit.blocks.soundPlay', 'start TF card sound %1'),
        inputs: {
          FILE: {
            type: 'string',
            defaultValue: 'sample.mp3',
          },
        },
        mpy(_, args, defs) {
          // 后台播放任务需在程序加载期（# Start! 收集 _tasks__ 之前）注册，故用 defs 落为模块级语句
          defs['aiotbit_install_snd'] = 'aiotbit.tasks.install_audio(_tasks__)';
          return `aiotbit.audio.play('/sd/' + ${args.FILE})\n`;
        },
      },
      {
        // 停止播放TF卡音频
        id: 'soundStop',
        text: translate('aiotbit.blocks.soundStop', 'stop TF card sound'),
        mpy(_, args, defs) {
          return 'aiotbit.audio.stop()\n';
        },
      },
      '---',
      {
        // 录制(10)秒音频保存到TF卡(record.wav)
        id: 'soundRecord',
        text: translate('aiotbit.blocks.soundRecord', 'record %1 seconds sound save to TF card %2'),
        inputs: {
          DURATION: {
            type: 'integer',
            defaultValue: 10,
          },
          FILE: {
            type: 'string',
            defaultValue: 'record.wav',
          },
        },
        mpy(_, args, defs) {
          return `await aiotbit.audio.record_file(${args.DURATION}, '/sd/' + ${args.FILE})\n`;
        },
      },
    ],
    menus: {},
  };
};

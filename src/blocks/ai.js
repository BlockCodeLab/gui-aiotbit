import { translate } from '@blockcode/core';
import { pinyin } from '@blockcode/utils';

// 中文文本转无声调、空格分隔的拼音（供命令词识别使用，暂保留备用）
const toPinyin = (text) => {
  try {
    const arr = pinyin(String(text), { toneType: 'none', type: 'array' });
    const joined = Array.isArray(arr) ? arr.join(' ') : String(arr);
    return joined
      .toLowerCase()
      .replace(/[^a-z ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  } catch (e) {
    return String(text);
  }
};

export default (i) => {
  return {
    id: 'ai',
    name: translate('aiotbit.blocks.ai', 'AI'),
    themeColor: '#00B8D9',
    inputColor: '#00A3C2',
    otherColor: '#008FAB',
    order: i,
    blocks: [
      {
        // 将 AI 模式设为（人脸/猫咪/二维码/边缘/直线/圆/矩形/关闭）
        id: 'aiMode',
        text: translate('aiotbit.blocks.aiMode', 'set AI mode to %1'),
        inputs: {
          MODE: {
            menu: [
              [translate('aiotbit.blocks.aiFace', 'face detection'), 'face'],
              [translate('aiotbit.blocks.aiCatDog', 'cat detection'), 'cat'],
              [translate('aiotbit.blocks.aiQrcode', 'QR code recognition'), 'qrcode'],
              [translate('aiotbit.blocks.aiEdge', 'edge detection'), 'edge'],
              [translate('aiotbit.blocks.aiLine', 'line detection'), 'line'],
              // [translate('aiotbit.blocks.aiCircle', 'circle detection'), 'circle'],
              // [translate('aiotbit.blocks.aiRect', 'rectangle detection'), 'rect'],
              [translate('aiotbit.blocks.aiOff', 'off'), 'off'],
            ],
            defaultValue: 'face',
          },
        },
        mpy(_, args, defs) {
          if (args.MODE === 'off') {
            return 'aiotbit.ai_stop()\n';
          }
          // 后台刷新任务需在程序加载期（# Start! 收集 _tasks__ 之前）注册，故用 defs 落为模块级语句
          defs['aiotbit_install_ai'] = 'aiotbit.install_ai(_tasks__)';
          return `aiotbit.ai_start('${args.MODE}')\n`;
        },
      },
      '---',
      {
        // 当 AI 检测/识别到时（事件积木，添加多个则依次触发各自回调）
        id: 'aiOnDetect',
        text: translate('aiotbit.blocks.aiOnDetect', 'when AI detects or recognizes'),
        hat: true,
        mpy(block, args, defs) {
          defs['aiotbit_install_ai'] = 'aiotbit.install_ai(_tasks__)';
          let branchCode = this.statementToCode(block) || this.PASS;
          branchCode = this.addEventTrap(branchCode, 'aidetect');
          return `@_tasks__.append\n@aiotbit.ai_detect_cb\n${branchCode}`;
        },
      },
      {
        // 当前是否检测/识别到目标
        id: 'aiDetected',
        text: translate('aiotbit.blocks.aiDetected', 'AI detected or recognized?'),
        output: 'boolean',
        mpy(_, args, defs) {
          return [`aiotbit.ai_detected()`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 最近识别到的二维码内容
        id: 'aiQrcodeValue',
        text: translate('aiotbit.blocks.aiQrcodeValue', 'QR code value'),
        output: 'string',
        mpy(_, args, defs) {
          return [`aiotbit.ai_qrcode_value()`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 检测到的人脸数量
        id: 'aiFaceCount',
        text: translate('aiotbit.blocks.aiFaceCount', 'number of faces detected'),
        output: 'number',
        mpy(_, args, defs) {
          return [`aiotbit.ai_face_count()`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 第 n 个人脸的某个框参数
        id: 'aiFaceValue',
        text: translate('aiotbit.blocks.aiFaceValue', 'face %1 %2'),
        output: 'number',
        inputs: {
          N: {
            type: 'integer',
            defaultValue: 1,
          },
          FIELD: {
            menu: [
              ['x', 'x'],
              ['y', 'y'],
              [translate('aiotbit.blocks.aiBoxWidth', 'width'), 'width'],
              [translate('aiotbit.blocks.aiBoxHeight', 'height'), 'height'],
            ],
            defaultValue: 'x',
          },
        },
        mpy(_, args, defs) {
          return [`aiotbit.ai_face_value(${args.N}, '${args.FIELD}')`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 检测到的猫数量
        id: 'aiCatCount',
        text: translate('aiotbit.blocks.aiCatCount', 'number of cats detected'),
        output: 'number',
        mpy(_, args, defs) {
          return [`aiotbit.ai_cat_count()`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 第 n 只猫的某个框参数
        id: 'aiCatValue',
        text: translate('aiotbit.blocks.aiCatValue', 'cat %1 %2'),
        output: 'number',
        inputs: {
          N: {
            type: 'integer',
            defaultValue: 1,
          },
          FIELD: {
            menu: [
              ['x', 'x'],
              ['y', 'y'],
              [translate('aiotbit.blocks.aiBoxWidth', 'width'), 'width'],
              [translate('aiotbit.blocks.aiBoxHeight', 'height'), 'height'],
            ],
            defaultValue: 'x',
          },
        },
        mpy(_, args, defs) {
          return [`aiotbit.ai_cat_value(${args.N}, '${args.FIELD}')`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 检测到的直线数量
        id: 'aiLineCount',
        text: translate('aiotbit.blocks.aiLineCount', 'number of lines detected'),
        output: 'number',
        mpy(_, args, defs) {
          return [`aiotbit.ai_line_count()`, this.ORDER_FUNCTION_CALL];
        },
      },
      {
        // 第 n 条直线的某个分量
        id: 'aiLineValue',
        text: translate('aiotbit.blocks.aiLineValue', 'line %1 %2'),
        output: 'number',
        inputs: {
          N: {
            type: 'integer',
            defaultValue: 1,
          },
          FIELD: {
            menu: [
              ['x1', 'x1'],
              ['y1', 'y1'],
              ['x2', 'x2'],
              ['y2', 'y2'],
            ],
            defaultValue: 'x1',
          },
        },
        mpy(_, args, defs) {
          return [`aiotbit.ai_line_value(${args.N}, '${args.FIELD}')`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 语音合成（朗读语句）
        id: 'aiSay',
        text: translate('aiotbit.blocks.aiSay', 'speak %1'),
        inputs: {
          TEXT: {
            type: 'string',
            defaultValue: '你好',
          },
        },
        mpy(_, args, defs) {
          return `await aiotbit.ai_say(${args.TEXT})\n`;
        },
      },
      {
        // 数值转语音（返回中文读法）
        id: 'aiNumSpeech',
        text: translate('aiotbit.blocks.aiNumSpeech', 'number %1 in speech'),
        output: 'string',
        inputs: {
          NUM: {
            type: 'integer',
            defaultValue: 100,
          },
        },
        mpy(_, args, defs) {
          return [`aiotbit.ai_num_speech(${args.NUM})`, this.ORDER_FUNCTION_CALL];
        },
      },
      '---',
      {
        // 开启语音识别唤醒（等待唤醒词），唤醒后等待命令词时长 N 秒
        id: 'speechWakeStart',
        text: translate('aiotbit.blocks.speechWakeStart', 'enable voice wake word, awake for %1 seconds'),
        inputs: {
          DURATION: {
            type: 'integer',
            defaultValue: 10,
          },
        },
        mpy(_, args, defs) {
          defs['aiotbit_install_speech'] = 'aiotbit.install_speech(_tasks__)';
          return `aiotbit.speech_enable(${args.DURATION} * 1000)\n`;
        },
      },
      {
        // 关闭语音识别唤醒：不再等待唤醒词
        id: 'speechWakeClose',
        text: translate('aiotbit.blocks.speechWakeClose', 'disable voice wake word'),
        mpy(_, args, defs) {
          return 'aiotbit.speech_disable()\n';
        },
      },
      {
        // 立即唤醒语音识别（跳过唤醒词）N 秒
        id: 'speechWakeNow',
        text: translate('aiotbit.blocks.speechWakeNow', 'wake voice recognition for %1 seconds'),
        inputs: {
          DURATION: {
            type: 'integer',
            defaultValue: 10,
          },
        },
        mpy(_, args, defs) {
          defs['aiotbit_install_speech'] = 'aiotbit.install_speech(_tasks__)';
          return `aiotbit.speech_wake(${args.DURATION} * 1000)\n`;
        },
      },
      '---',
      {
        // 当语音唤醒时（事件积木）
        id: 'speechOnWake',
        text: translate('aiotbit.blocks.speechOnWake', 'when woken up'),
        hat: true,
        mpy(block, args, defs) {
          defs['aiotbit_install_speech'] = 'aiotbit.install_speech(_tasks__)';
          let branchCode = this.statementToCode(block) || this.PASS;
          branchCode = this.addEventTrap(branchCode, 'speechwake');
          return `@_tasks__.append\n@aiotbit.speech_wake_cb\n${branchCode}`;
        },
      },
      {
        // 当语音识别到指定关键词时（事件积木）
        id: 'speechOnKeyword',
        text: translate('aiotbit.blocks.speechOnKeyword', 'when speech recognized %1'),
        hat: true,
        inputs: {
          KEYWORD: {
            type: 'string',
            defaultValue: '你好',
          },
        },
        mpy(block, args, defs) {
          defs['aiotbit_install_speech'] = 'aiotbit.install_speech(_tasks__)';
          let phraseExpr = args.KEYWORD;
          const rawBlock = block.getInputTargetBlock('KEYWORD');
          let rawText = rawBlock && rawBlock.getFieldValue ? rawBlock.getFieldValue('TEXT') : null;
          if (rawText == null) {
            const m = /^(['"])([\s\S]*)\1$/.exec(String(args.KEYWORD).trim());
            if (m) rawText = m[2];
          }
          if (rawText != null) {
            phraseExpr = JSON.stringify(toPinyin(rawText));
          }
          let branchCode = this.statementToCode(block) || this.PASS;
          branchCode = this.addEventTrap(branchCode, 'speech');
          return `@_tasks__.append\n@aiotbit.speech_keyword_cb(${phraseExpr})\n${branchCode}`;
        },
      },
    ],
    menus: {},
  };
};

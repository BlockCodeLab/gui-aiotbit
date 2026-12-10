import { addLocalesMessages, Text } from '@blockcode/core';

import { version } from '../package.json';
import featureImage from './feature.png';

export default {
  beta: true,
  version,
  sortIndex: 113,
  image: featureImage,
  name: (
    <Text
      id="aiotbit.name"
      defaultMessage="aiot:bit"
    />
  ),
  description: (
    <Text
      id="aiotbit.description"
      defaultMessage="AI board with a camera."
    />
  ),
  collaborator: (
    <Text
      id="aiotbit.collaborator"
      defaultMessage="Emakefun"
    />
  ),
  blocksRequired: true,
  micropythonRequired: true,
};

addLocalesMessages({
  en: {
    'aiotbit.name': 'aiot:bit',
    'aiotbit.description': 'AI board with a camera.',
    'aiotbit.collaborator': 'Emakefun',
  },
  'zh-Hans': {
    'aiotbit.name': '智联板 aiot:bit',
    'aiotbit.description': '带摄像头的 AI 开发板。',
    'aiotbit.collaborator': '易创空间',
  },
  'zh-Hant': {
    'aiotbit.name': 'aiot:bit',
    'aiotbit.description': '玩轉 AI 攝像頭開發板。',
    'aiotbit.collaborator': 'Emakefun',
  },
});

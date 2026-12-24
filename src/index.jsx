import './l10n';

import { blocksTab, CodeReview, codeReviewTab, ScratchBlocks } from '@blockcode/blocks';
import { terminalTab } from '@blockcode/code';
import { Text } from '@blockcode/core';
import { svgAsDataUri } from '@blockcode/utils';

import { DownloadLabel } from './components/bar-items/download-label';
import { AiotBlocksEditor } from './components/blocks-editor/blocks-editor';
import { DeviceIcon } from './components/device-menu/device-icon';
import { DeviceMenu } from './components/device-menu/device-menu';
import { Sidedock } from './components/sidedock/sidedock';
import { createDefaultProject } from './lib/default-project';

export default {
  onNew() {
    return createDefaultProject();
  },

  onSave(files, assets, meta) {
    return {
      files,
      assets,
    };
  },

  async onThumb() {
    const workspace = ScratchBlocks.getMainWorkspace();
    if (workspace) {
      const canvas = workspace.getCanvas();
      if (canvas) {
        return await svgAsDataUri(canvas, {});
      }
    }
  },

  onUndo(e) {
    if (e instanceof MouseEvent) {
      const workspace = ScratchBlocks.getMainWorkspace();
      workspace?.undo(false);
    }
  },

  onRedo(e) {
    if (e instanceof MouseEvent) {
      const workspace = ScratchBlocks.getMainWorkspace();
      workspace?.undo(true);
    }
  },

  onEnableUndo() {
    const workspace = ScratchBlocks.getMainWorkspace();
    return workspace?.undoStack_ && workspace.undoStack_.length !== 0;
  },

  onEnableRedo() {
    const workspace = ScratchBlocks.getMainWorkspace();
    return workspace?.redoStack_ && workspace.redoStack_.length !== 0;
  },

  menuItems: [
    {
      id: 'view',
      autoDisplayPanel: true,
    },
    {
      icon: <DeviceIcon />,
      label: (
        <Text
          id="aiotbit.menubar.device"
          defaultMessage="aiot:bit"
        />
      ),
      Menu: DeviceMenu,
    },
  ],

  barItems: [
    {
      Label: DownloadLabel,
    },
  ],

  tabs: [
    {
      ...blocksTab,
      Content: AiotBlocksEditor,
    },
    {
      ...codeReviewTab,
    },
    DEBUG && {
      ...codeReviewTab,
      Content: () => <CodeReview keyName="script" />,
    },
    {
      ...terminalTab,
    },
  ],

  docks: [
    {
      expand: 'right',
      Content: Sidedock,
    },
  ],
};

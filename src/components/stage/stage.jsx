import { useAppContext } from '@blockcode/core';
import { classNames } from '@blockcode/utils';

import { AIotBitEmulator } from '../emulator/emulator';
import { StageConfig } from '../emulator/emulator-config';
import { Toolbar } from './toolbar';

import styles from './stage.module.css';

export function Stage({ runtime, onRuntime }) {
  const { appState } = useAppContext();

  return (
    <div className={styles.stageWrapper}>
      <Toolbar />

      <div className={classNames(styles.stage, styles.smallStage)}>
        <AIotBitEmulator
          runtime={runtime}
          onRuntime={onRuntime}
        />
      </div>
    </div>
  );
}

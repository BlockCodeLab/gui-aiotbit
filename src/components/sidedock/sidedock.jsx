import { setAppState, useAppContext } from '@blockcode/core';
import { classNames } from '@blockcode/utils';
import { useSignal } from '@preact/signals';
import { useCallback, useEffect } from 'preact/hooks';

import { EmuData } from '../emu-data/emu-data';
import { StageConfig } from '../emulator/emulator-config';
import { Stage } from '../stage/stage';

import styles from './sidedock.module.css';

export function Sidedock() {
  const { tabIndex, appState } = useAppContext();

  const runtime = useSignal(null);

  // useEffect(() => {
  //   setAppState({
  //     stageSize: window.innerWidth < 1200 ? StageConfig.Small : StageConfig.Large,
  //   });
  // }, []);

  return (
    <div
      id="emulator-sidedock"
      className={styles.sidedockWrapper}
    >
      <Stage
        className={styles.stageWrapper}
        runtime={runtime.value}
        onRuntime={useCallback((val) => (runtime.value = val), [])}
      />

      <div className={classNames(styles.dataWrapper, styles.small)}>
        <EmuData runtime={runtime} />
      </div>
    </div>
  );
}

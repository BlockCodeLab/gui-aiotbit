import { setAppState, ToggleButtons, translate, useAppContext } from '@blockcode/core';
import { classNames } from '@blockcode/utils';
import { useCallback } from 'preact/hooks';

import { StageConfig } from '../emulator/emulator-config';
import greenFlagIcon from './icons/icon-green-flag.svg';
import largeStageIcon from './icons/icon-large-stage.svg';
import smallStageIcon from './icons/icon-small-stage.svg';
import stopIcon from './icons/icon-stop-all.svg';

import styles from './toolbar.module.css';

export function Toolbar() {
  const { appState, tabIndex } = useAppContext();

  const handlePlay = useCallback(() => {
    if (tabIndex.value !== 0) return;
    setAppState({ running: true });
  }, []);

  const handleStop = useCallback(() => {
    setAppState({ running: false });
  }, []);

  // const handleChangeStageSize = useCallback((stageSize) => {
  //   setAppState({ stageSize });
  // }, []);

  return (
    <div className={styles.toolbarWrapper}>
      <div className={styles.toolbarButtonsGroup}>
        <img
          className={classNames(styles.greenFlag, {
            [styles.actived]: appState.value?.running,
            [styles.disabled]: tabIndex.value !== 0,
          })}
          src={greenFlagIcon}
          title={translate('aiotbit.emu.greenFlag', 'Go')}
          onClick={handlePlay}
        />
        <img
          className={classNames(styles.stop, {
            [styles.actived]: appState.value?.running,
          })}
          src={stopIcon}
          title={translate('aiotbit.emu.stop', 'Stop')}
          onClick={handleStop}
        />
      </div>
      {/* <div className={styles.toolbarButtonsGroup}>
        <ToggleButtons
          items={[
            {
              icon: smallStageIcon,
              title: translate('aiotbit.emu.smallStage', 'Switch to small stage'),
              value: StageConfig.Small,
            },
            {
              icon: largeStageIcon,
              title: translate('aiotbit.emu.largeStage', 'Switch to large stage'),
              value: StageConfig.Large,
            },
          ]}
          value={appState.value?.stageSize ?? StageConfig.Large}
          onChange={handleChangeStageSize}
        />
      </div>*/}
    </div>
  );
}

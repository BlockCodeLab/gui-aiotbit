import { useAppContext } from '@blockcode/core';

import deviceIcon from './icon-device.svg';

import styles from './device-menu.module.css';

export function DeviceIcon() {
  const { appState } = useAppContext();
  return (
    <img
      className={styles.deviceIcon}
      src={deviceIcon}
    />
  );
}

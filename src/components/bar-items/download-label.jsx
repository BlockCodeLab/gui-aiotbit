import { MPYUtils } from '@blockcode/board';
import {
  delAlert,
  Dropdown,
  logger,
  setAlert,
  setAppState,
  Text,
  translate,
  useAppContext,
  useProjectContext,
} from '@blockcode/core';
import { classNames, nanoid, sleepMs } from '@blockcode/utils';
import { useComputed } from '@preact/signals';
import { useCallback } from 'preact/hooks';

import { downloadProgram } from '../../lib/download-program';
import deviceFilters from '../device-menu/device-filters.yaml';
import downloadIcon from './icon-download.svg';

import styles from './download-label.module.css';

const errorAlert = (err, id) => {
  if (err.name === 'NotFoundError') {
    delAlert(id);
  } else if (err.name === 'NetworkError') {
    setAlert('connectionBusy', { id }, 2000);
  } else {
    setAlert('connectionError', { id }, 2000);
  }
  setAppState('deviceAlertId', null);
};

export function DownloadLabel({ className, menuClassName, itemClassName }) {
  const { appState } = useAppContext();

  const { name, file, assets } = useProjectContext();

  const device = useComputed(() => appState.value?.device);

  const deviceAlertId = useComputed(() => appState.value?.deviceAlertId);

  const handleDownload = useCallback(async () => {
    if (!device.value) return;
    if (deviceAlertId.value) return;

    const alertId = nanoid();
    setAppState({
      deviceAlertId: alertId,
      lastDevice: device.value,
    });
    await downloadProgram(alertId, device.value, name.value, file.value, assets.value);

    setAppState({
      device: null,
      deviceAlertId: null,
    });
  }, []);

  const connectDevice = useCallback(async (newDevice) => {
    if (newDevice === device.value && newDevice.type !== 'ble') return;
    if (newDevice.type !== 'ble') {
      await device.value?.disconnect();
      await sleepMs(500);
    }
    const handleConnect = () => connectDevice(newDevice);
    const handleDisconnect = (err) => {
      if (err) {
        errorAlert(err, deviceAlertId.value);
        logger.warn(translate('gui.logs.disconnected', 'Device disconnected') + ': ' + err.message);
        setAppState('lastDevice', null);
      }
      setAppState({
        device: null,
        deviceAlertId: null,
      });
      newDevice.off('connect', handleConnect);
      newDevice.off('disconnect', handleDisconnect);
    };
    newDevice.on('connect', handleConnect);
    newDevice.on('disconnect', handleDisconnect);
    setAppState({
      device: newDevice,
      deviceAlertId: null,
    });
  }, []);

  const handleConnectUSB = useCallback(async () => {
    if (deviceAlertId.value) return;
    const alertId = setAlert('connecting');
    setAppState('deviceAlertId', alertId);
    try {
      const newDevice = await MPYUtils.connect(deviceFilters, {
        baudRate: 115200,
      });
      await connectDevice(newDevice);
      setAlert('connected', { id: alertId }, 1000);
      logger.success(translate('gui.logs.connectedType', 'Device connected with {type}', { type: 'USB' }));
    } catch (err) {
      errorAlert(err, alertId);
    }
    await sleepMs(500);
    handleDownload();
  }, []);

  const handleConnectBLE = useCallback(async () => {
    if (deviceAlertId.value) return;
    const alertId = setAlert('connecting');
    setAppState('deviceAlertId', alertId);
    try {
      const newDevice = await MPYUtils.connectBLE();
      await connectDevice(newDevice);
      setAlert('connected', { id: alertId }, 1000);
      logger.success(translate('gui.logs.connectedType', 'Device connected with {type}', { type: 'BLE' }));
      setAppState('lastDevice', null);
    } catch (err) {
      errorAlert(err, alertId);
    }
    await sleepMs(500);
    handleDownload();
  }, []);

  return device.value ? (
    <label
      disabled={deviceAlertId.value}
      className={className}
      onClick={device.value ? handleDownload : handleConnectUSB}
    >
      <img src={downloadIcon} />
      <span>
        <Text
          id="gui.menubar.device.download"
          defaultMessage="Download program"
        />
      </span>
    </label>
  ) : (
    <Dropdown
      className={styles.dropdown}
      iconClassName={styles.dropdownIcon}
      menuClassName={classNames(menuClassName, styles.menu)}
      items={[
        {
          label: (
            <Text
              id="gui.menubar.device.connectUsb"
              defaultMessage="Connect device with USB..."
            />
          ),
          className: itemClassName,
          onClick: handleConnectUSB,
        },
        {
          label: (
            <Text
              id="gui.menubar.device.connectBle"
              defaultMessage="Connect device with Bluetooth (BLE)..."
            />
          ),
          className: itemClassName,
          onClick: handleConnectBLE,
        },
      ]}
    >
      <label
        disabled={deviceAlertId.value}
        className={className}
      >
        <img src={downloadIcon} />
        <span>
          <Text
            id="gui.menubar.device.download"
            defaultMessage="Download program"
          />
        </span>
      </label>
    </Dropdown>
  );
}

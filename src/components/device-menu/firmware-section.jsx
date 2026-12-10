import { ESPTool, MPYBoard } from '@blockcode/board';
import {
  delAlert,
  logger,
  MenuItem,
  MenuSection,
  setAlert,
  setAppState,
  Text,
  translate,
  useAppContext,
  useLocalesContext,
} from '@blockcode/core';
import { Base64Utils, classNames, getBinaryCache, nanoid, setBinaryCache, sleep, sleepMs } from '@blockcode/utils';
import { useComputed, useSignal } from '@preact/signals';
import { useCallback, useEffect, useMemo } from 'preact/hooks';

import { firmwares } from '../../../package.json';
import deviceFilters from './device-filters.yaml';

// 所有可下载的固件
const firmwareNames = Object.keys(firmwares);

const uploadingAlert = (progress, id) => {
  if (progress < 100) {
    setAlert('restoring', { id, progress });
  } else {
    setAlert('recovering', { id });
  }
};

const closeAlert = (id) => {
  delAlert(id);
  setAppState('deviceAlertId', null);
};

const errorAlert = (err) => {
  if (err.name === 'NotFoundError') return;
  if (err.name === 'NetworkError') {
    setAlert('connectionBusy', 2000);
  } else {
    setAlert('connectionError', 2000);
  }
};

// 下载固件
const getFirmware = async (downloadUrl) => {
  try {
    return await fetch(downloadUrl, {
      method: 'GET',
    });
  } catch (err) {
    await sleep(1);
    return getFirmware(downloadUrl);
  }
};

// 正在下载的固件，避免同一个固件重复下载
const downloadingFirmwares = new Map();

// 下载并缓存固件
const downloadFirmware = async (cacheName, downloadUrl, firmwareHash, firmwareVersion) => {
  const res = await getFirmware(downloadUrl);
  const buffer = await res.arrayBuffer();

  // 检查hash值
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hash = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  if (hash !== firmwareHash) {
    return downloadFirmware(cacheName, downloadUrl, firmwareHash, firmwareVersion);
  }

  // 进行缓存
  await setBinaryCache(cacheName, {
    version: firmwareVersion,
    hash: firmwareHash,
    binaryString: Base64Utils.arrayBufferToBinaryString(buffer),
  });
};

// 查询是否有缓存固件
const getFirmwareCache = async (cacheName, downloadUrl, firmwareHash, firmwareVersion, readyForUpdate) => {
  if (readyForUpdate.value) return;

  const data = await getBinaryCache(cacheName);

  // 比对缓存固件版本
  if (data?.hash === firmwareHash && data?.binaryString) {
    readyForUpdate.value = true;
    return;
  }

  // 缓存固件不存在或版本不匹配，下载固件
  let downloading = downloadingFirmwares.get(cacheName);
  if (!downloading) {
    downloading = downloadFirmware(cacheName, downloadUrl, firmwareHash, firmwareVersion).finally(() => {
      downloadingFirmwares.delete(cacheName);
    });
    downloadingFirmwares.set(cacheName, downloading);
  }
  await downloading;

  readyForUpdate.value = true;
};

const uploadData = async (esploader, data) => {
  const alertId = nanoid();
  setAlert('erasing', { id: alertId });
  setAppState('deviceAlertId', alertId);

  try {
    await ESPTool.writeFlash(esploader, data, true, (val) => uploadingAlert(val, alertId));
    setAlert('restoreCompleted', {
      id: alertId,
      onClose() {
        closeAlert(alertId);
      },
    });
  } catch (err) {
    errorAlert(err.name);
    closeAlert(alertId);
  }
  await ESPTool.disconnect(esploader);

  // logger.warn(translate('gui.logs.disconnected', 'Device disconnected'));
  setAppState('device', null);
};

// 固件下载及菜单项
function FirmwareMenuItem({ name, className, itemClassName, device, disabled, onUpload }) {
  const { language } = useLocalesContext();

  const readyForUpdate = useSignal(false);

  const firmwareJson = useSignal(null);

  useEffect(() => {
    let aborted = false;

    (async () => {
      readyForUpdate.value = false;
      const baseUrl = firmwares[name].download;
      if (!firmwareJson.value) {
        firmwareJson.value = await fetch(`${baseUrl}/version.json`).then((res) => res.json());
      }
      if (aborted) return;
      const downloadUrl = `${baseUrl}/${firmwareJson.value.download}`.replaceAll(
        '{version}',
        firmwareJson.value.version,
      );
      await getFirmwareCache(
        `${name}Firmware`,
        downloadUrl,
        firmwareJson.value.hash,
        firmwareJson.value.version,
        readyForUpdate,
      );
    })();

    return () => {
      aborted = true;
    };
  }, [name]);

  // 固件名字，多语种支持：aiotbit.menubar.device.firmware.{name}
  const firmwareName = useMemo(
    () => translate(`aiotbit.menubar.device.firmware.${name}`, name),
    [name, language.value],
  );

  return (
    <MenuItem
      disabled={disabled || device?.type === 'ble' || !readyForUpdate.value}
      className={classNames(className, itemClassName)}
      onClick={onUpload}
    >
      {readyForUpdate.value ? (
        <Text
          id="aiotbit.menubar.device.firmware"
          defaultMessage="Restore {name} v{version} firmware..."
          name={firmwareName}
          version={firmwareJson.value?.version}
        />
      ) : (
        <Text
          id="aiotbit.menubar.device.caching"
          defaultMessage="Caching {name} latest firmware..."
          name={firmwareName}
        />
      )}
    </MenuItem>
  );
}

export function FirmwareSection({ disabled, itemClassName }) {
  const { appState } = useAppContext();

  const device = useComputed(() => appState.value?.device);

  const connectDevice = useCallback(async (newDevice) => {
    if (newDevice === device.value) return;
    await device.value?.disconnect();
    await sleepMs(500);
    const handleConnect = () => connectDevice(newDevice);
    const handleDisconnect = (err) => {
      if (err) {
        errorAlert(err);
        logger.warn(translate('gui.logs.disconnected', 'Device disconnected') + ': ' + err.message);
      }
      setAppState('device', null);
      setAppState('deviceAlertId', null);
      newDevice.off('connect', handleConnect);
      newDevice.off('disconnect', handleDisconnect);
    };
    newDevice.on('connect', handleConnect);
    newDevice.on('disconnect', handleDisconnect);
    setAppState('device', newDevice);
  }, []);

  const uploadFirmware = useCallback(async (firmwareName) => {
    let esploader;
    try {
      if (device.value) {
        esploader = await ESPTool.reconnect(device.value, 460800);
      } else {
        esploader = await ESPTool.connect(deviceFilters, 460800);
      }
    } catch (err) {
      errorAlert(err.name);
    }
    if (!esploader) return;

    // 从缓存中升级到指定固件
    const data = await getBinaryCache(`${firmwareName}Firmware`);
    if (data) {
      await uploadData(esploader, [
        {
          data: data.binaryString,
          address: 0,
        },
      ]);
    }
  }, []);

  return (
    <MenuSection>
      {firmwareNames.map((name) => (
        <FirmwareMenuItem
          key={name}
          name={name}
          device={device.value}
          disabled={disabled}
          itemClassName={itemClassName}
          onUpload={() => uploadFirmware(name)}
        />
      ))}
    </MenuSection>
  );
}

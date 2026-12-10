import { MPYUtils } from '@blockcode/board';
import { delAlert, logger, setAlert, translate } from '@blockcode/core';

const downloadingAlert = (id, progress) => {
  if (progress < 100) {
    setAlert('downloading', { id, progress });
  } else {
    setAlert('downloadCompleted', { id });
    setTimeout(() => delAlert(id), 1000);
  }
};

export const downloadProgram = async (id, device, name, mainFile, assetFiles) => {
  downloadingAlert(id, 0);
  logger.log(translate('gui.logs.downloading', 'Downloading...'));

  const projectFiles = [].concat(mainFile, assetFiles).map((file) => ({
    ...file,
    filename: file.id,
  }));

  let fname = mainFile.id;
  if (!mainFile.id.endsWith('.py')) {
    fname += '.py';
  }

  try {
    // 开始下载
    await MPYUtils.write(device, projectFiles, downloadingAlert.bind(null, id));
    await MPYUtils.launcher(device, fname, name);
    await device.hardReset();
    device.disconnect();
    logger.success(translate('gui.logs.downloaded', 'Download completed'));
  } catch (err) {
    setAlert('downloadError', { id }, 1000);
    logger.error(translate('gui.logs.downloadError', 'Download failed') + ': ' + err.message);
  }
};

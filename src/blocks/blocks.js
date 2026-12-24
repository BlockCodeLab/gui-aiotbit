import getAiBlocks from './ai';
import getControlBlocks from './control';
import getDataBlocks from './data';
import getDisplayBlocks from './display';
import getEventsBlocks from './events';
import getNetworkBlocks from './network';
import getOperatorsBlocks from './operators';
import getPinsBlocks from './pins';
import getSensingBlocks from './sensing';
import getSerialBlocks from './serial';
import getSoundBlocks from './sound';
import getTextBlocks from './text';

export { AIotBitGenerator, AIotBitEmulatorGenerator } from './generator';

export function buildBlocks() {
  const pinsBlocks = getPinsBlocks();
  const serialBlocks = getSerialBlocks(1);
  const displayBlocks = getDisplayBlocks(2);
  const soundBlocks = getSoundBlocks(3);
  const eventsBlocks = getEventsBlocks(4);
  const controlBlocks = getControlBlocks(5);
  const networkBlocks = getNetworkBlocks(6);
  const aiBlocks = getAiBlocks(7);
  const sensingBlocks = getSensingBlocks(8);
  const operatorsBlocks = getOperatorsBlocks(9);
  const textBlocks = getTextBlocks(10);
  const dataBlocks = getDataBlocks(11);

  return [
    pinsBlocks,
    serialBlocks,
    displayBlocks,
    soundBlocks,
    eventsBlocks,
    controlBlocks,
    networkBlocks,
    aiBlocks,
    sensingBlocks,
    operatorsBlocks,
    textBlocks,
    dataBlocks,
  ].filter(Boolean);
}

import { basename, extname } from 'node:path';

import { BlocksEditor, MicroPythonGenerator } from '@blockcode/blocks';
import { Button, setMeta, Text, useAppContext, useProjectContext } from '@blockcode/core';
import { classNames } from '@blockcode/utils';
import { useSignal } from '@preact/signals';
import { useCallback, useEffect, useRef } from 'preact/hooks';

import { AIotBitEmulatorGenerator, AIotBitGenerator, buildBlocks } from '../../blocks/blocks';
import { getBoardPins } from '../../blocks/pins';
import { extensionTags } from './extension-tags';
import previewCodeIcon from './icon-code.svg';
import emulatorIcon from './icon-device.svg';

import styles from './blocks-editor.module.css';

// 过滤字符
const escape = (name) => name.replaceAll(/[^a-z0-9]/gi, '_').replace(/^_/, '');

const generator = new AIotBitGenerator();
const emulator = new AIotBitEmulatorGenerator();

const handleExtensionsFilter = () => ['device', 'data', 'ai'];

export function AiotBlocksEditor() {
  const editorRef = useRef(null);

  const { splashVisible, tabIndex, appState } = useAppContext();

  const previewCode = useSignal(false);

  const { meta } = useProjectContext();

  useEffect(() => {
    if (!meta.value.boardPins) {
      setMeta('boardPins', getBoardPins());
    }
  }, [splashVisible.value]);

  const handleDefinitions = useCallback((name, define, resources, index) => {
    if (name === generator.name_) {
      // 保留原有的定义
      MicroPythonGenerator.prototype.onDefinitions.call(generator);
      // 导入使用的扩展
      for (const id in resources) {
        for (const extModule of resources[id]) {
          if (extModule.header) {
            const libId = basename(extModule.name, extname(extModule.name));
            if (extModule.common) {
              define(`import_${libId}`, `import ${libId}`);
            } else {
              define(`import_${id}_${libId}`, `from ${escape(id)} import ${libId}`);
            }
          }
        }
      }
      return;
    }

    if (name === emulator.name_) {
    }
  }, []);

  const handleCodePreviewChange = useCallback(({ visible }) => {
    previewCode.value = visible;
    if (visible) {
      document.getElementById('emulator-sidedock').parentElement.style.display = 'none';
    } else {
      document.getElementById('emulator-sidedock').parentElement.style.display = 'block';
    }
  }, []);

  return (
    <>
      <BlocksEditor
        enableCodePreview
        enableProcedureExecute
        enableProcedureReturns
        disableSensingBlocks
        editorRef={editorRef}
        defaultCodePreviewVisible={false}
        disableGenerateCode={tabIndex.value !== 0}
        extensionTags={extensionTags}
        generator={generator}
        emulator={emulator}
        onBuildinExtensions={buildBlocks}
        onDefinitions={handleDefinitions}
        onExtensionsFilter={handleExtensionsFilter}
        onCodePreviewChange={handleCodePreviewChange}
      />
      <div
        className={classNames(styles.emulatorButton, {
          [styles.previewCodeButton]: !previewCode.value,
          // [styles[appState.value?.stageSize]]: !previewCode.value,
        })}
      >
        <Button onClick={editorRef.current?.toggleCodePreview}>
          {previewCode.value ? (
            <>
              <img
                className={styles.icon}
                src={emulatorIcon}
              />
              <Text
                id="aiotbit.emu.enable"
                defaultMessage="Enable Emulator"
              />
            </>
          ) : (
            <>
              <img
                className={styles.icon}
                src={previewCodeIcon}
              />
              <Text
                id="aiotbit.emu.previewCode"
                defaultMessage="Preview Code"
              />
            </>
          )}
        </Button>
      </div>
    </>
  );
}

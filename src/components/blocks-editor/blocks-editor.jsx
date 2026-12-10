import { basename, extname } from 'node:path';

import { BlocksEditor, MicroPythonGenerator } from '@blockcode/blocks';
import { setMeta, useAppContext, useProjectContext } from '@blockcode/core';
import { useCallback, useEffect } from 'preact/hooks';

import { buildBlocks, ESP32Generator } from '../../blocks/blocks';
import { getBoardPins } from '../../blocks/pins';
import { extensionTags } from './extension-tags';

// 过滤字符
const escape = (name) => name.replaceAll(/[^a-z0-9]/gi, '_').replace(/^_/, '');

const generator = new ESP32Generator();

const handleExtensionsFilter = () => ['device', 'data', 'ai'];

export function ESP32BlocksEditor() {
  const { splashVisible, tabIndex } = useAppContext();

  useEffect(() => {
    setMeta('boardPins', getBoardPins());
  }, [splashVisible.value]);

  const handleBuildinExtensions = useCallback(() => {
    return buildBlocks();
  }, []);

  const handleDefinitions = useCallback((name, define, resources, index) => {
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
  }, []);

  return (
    <BlocksEditor
      enableCodePreview
      enableProcedureExecute
      enableProcedureReturns
      disableSensingBlocks
      disableGenerateCode={tabIndex.value !== 0}
      extensionTags={extensionTags}
      generator={generator}
      onBuildinExtensions={handleBuildinExtensions}
      onDefinitions={handleDefinitions}
      onExtensionsFilter={handleExtensionsFilter}
    />
  );
}

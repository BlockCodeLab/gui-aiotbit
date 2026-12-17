import { MicroPythonGenerator } from '@blockcode/blocks';

const GENERATOR_COMMENT = '# Generate by BlockCode\n';

export class ESP32Generator extends MicroPythonGenerator {
  finish(code) {
    return GENERATOR_COMMENT + 'import aiotbit\n' + 'from aiotbit.pins import *\n' + super.finish(code);
  }
}

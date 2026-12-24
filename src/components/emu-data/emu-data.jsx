import { BufferedInput, Button, Dropdown, Label, Text, ToggleButtons, useAppContext } from '@blockcode/core';
import { classNames, MathUtils } from '@blockcode/utils';
import { useSignal, useSignalEffect } from '@preact/signals';
import { useCallback } from 'preact/hooks';

import { getBoardPins } from '../../blocks/pins';
import { DirectionPicker } from '../direction-picker/direction-picker';
import { StageConfig } from '../emulator/emulator-config';
import { SliderPicker } from '../slider-picker/slider-picker';
import num0icon from './icon-num0.svg';
import num1icon from './icon-num1.svg';

import styles from './emu-data.module.css';

const boardPins = getBoardPins();

export function EmuData({ runtime }) {
  const { appState } = useAppContext();

  const brightness = useSignal(0);
  const distance = useSignal(0);
  const temperature = useSignal(37);
  const humidity = useSignal(50);
  const heading = useSignal(0);
  const accelerometer = useSignal([0, 0, 1]);
  const rotation = useSignal([0, 0, 0]);
  const touchPins = useSignal(false);
  const pins = useSignal({});

  useSignalEffect(() => {
    if (!runtime.value) return;
    if (!appState.value?.running) return;
    runtime.value.setData('brightness', brightness.value);
    runtime.value.setData('distance', distance.value);
    runtime.value.setData('temperature', temperature.value);
    runtime.value.setData('humidity', humidity.value);
    runtime.value.setData('heading', heading.value);
    runtime.value.setData('accelerometer-x', accelerometer.value[0]);
    runtime.value.setData('accelerometer-y', accelerometer.value[1]);
    runtime.value.setData('accelerometer-z', accelerometer.value[2]);
    runtime.value.setData(
      'accelerometer-strength',
      Math.sqrt(accelerometer.value[0] ** 2 + accelerometer.value[1] ** 2 + accelerometer.value[2] ** 2),
    );
    runtime.value.setData('rotation-pitch', rotation.value[0]);
    runtime.value.setData('rotation-roll', rotation.value[1]);
    runtime.value.setData('rotation-yaw', rotation.value[2]);
    for (const [pin, value] of Object.entries(pins.value)) {
      runtime.value.setData(pin, value);
    }
  });

  const accelerometerLabel = (
    <div>
      <Label
        secondary
        text={
          <Text
            id="aiotbit.emu.accelerometer"
            defaultMessage="Accelerometer"
          />
        }
      />
      <Label
        secondary
        text="X"
      >
        <SliderPicker
          min={-2000}
          max={2000}
          value={accelerometer.value[0]}
          onChange={useCallback(
            (val) =>
              (accelerometer.value = [
                MathUtils.clamp(Math.round(val), -2000, 2000),
                accelerometer.value[1],
                accelerometer.value[2],
              ]),
            [],
          )}
        >
          <BufferedInput
            small
            type="number"
            className={styles.marginRight}
            value={accelerometer.value[0]}
            onSubmit={useCallback(
              (val) =>
                (accelerometer.value = [
                  MathUtils.clamp(Math.round(val), -2000, 2000),
                  accelerometer.value[1],
                  accelerometer.value[2],
                ]),
              [],
            )}
          />
        </SliderPicker>
      </Label>
      <Label
        secondary
        text="Y"
      >
        <SliderPicker
          min={-2000}
          max={2000}
          value={accelerometer.value[1]}
          onChange={useCallback(
            (val) =>
              (accelerometer.value = [
                accelerometer.value[0],
                MathUtils.clamp(Math.round(val), -2000, 2000),
                accelerometer.value[2],
              ]),
            [],
          )}
        >
          <BufferedInput
            small
            type="number"
            className={styles.marginRight}
            value={accelerometer.value[1]}
            onSubmit={useCallback(
              (val) =>
                (accelerometer.value = [
                  accelerometer.value[0],
                  MathUtils.clamp(Math.round(val), -2000, 2000),
                  accelerometer.value[2],
                ]),
              [],
            )}
          />
        </SliderPicker>
      </Label>
      <Label
        secondary
        text="Z"
      >
        <SliderPicker
          min={-2000}
          max={2000}
          value={accelerometer.value[2]}
          onChange={useCallback(
            (val) =>
              (accelerometer.value = [
                accelerometer.value[0],
                accelerometer.value[1],
                MathUtils.clamp(Math.round(val), -2000, 2000),
              ]),
            [],
          )}
        >
          <BufferedInput
            small
            type="number"
            value={accelerometer.value[2]}
            onSubmit={useCallback(
              (val) =>
                (accelerometer.value = [
                  accelerometer.value[0],
                  accelerometer.value[1],
                  MathUtils.clamp(Math.round(val), -2000, 2000),
                ]),
              [],
            )}
          />
        </SliderPicker>
      </Label>
    </div>
  );

  return (
    <div className={styles.emuDataWrapper}>
      <div className={styles.row}>
        <Label
          secondary
          className={styles.marginRight}
          text={
            <Text
              id="aiotbit.emu.temperature"
              defaultMessage="Temperature"
            />
          }
        >
          <SliderPicker
            min={-10}
            max={60}
            value={temperature.value}
            onChange={(val) => (temperature.value = MathUtils.clamp(Math.round(val), -10, 60))}
          >
            <BufferedInput
              small
              type="number"
              className={styles.marginRight}
              value={temperature.value}
              onSubmit={useCallback((val) => (temperature.value = MathUtils.clamp(Math.round(val), -10, 60)), [])}
            />
          </SliderPicker>
        </Label>

        <Label
          secondary
          text={
            <Text
              id="aiotbit.emu.humidity"
              defaultMessage="Humidity"
            />
          }
        >
          <SliderPicker
            min={0}
            max={100}
            value={humidity.value}
            onChange={(val) => (humidity.value = MathUtils.clamp(Math.round(val), 0, 100))}
          >
            <BufferedInput
              small
              type="number"
              className={styles.marginRight}
              value={humidity.value}
              onSubmit={useCallback((val) => (humidity.value = MathUtils.clamp(Math.round(val), 0, 100)), [])}
            />
          </SliderPicker>
        </Label>
      </div>

      <div className={styles.row}>
        <Label
          secondary
          className={styles.marginRight}
          text={
            <Text
              id="aiotbit.emu.brightness"
              defaultMessage="Brightness"
            />
          }
        >
          <SliderPicker
            max={4095}
            value={brightness.value}
            onChange={useCallback((val) => (brightness.value = MathUtils.clamp(Math.round(val), 0, 4095)), [])}
          >
            <BufferedInput
              small
              type="number"
              className={styles.marginRight}
              value={brightness.value}
              onSubmit={useCallback((val) => (brightness.value = MathUtils.clamp(Math.round(val), 0, 4095)), [])}
            />
          </SliderPicker>
        </Label>

        <Label
          secondary
          className={styles.marginRight}
          text={
            <Text
              id="aiotbit.emu.compass"
              defaultMessage="Compass"
            />
          }
        >
          <DirectionPicker
            direction={heading.value}
            onChange={useCallback((val) => (heading.value = MathUtils.clamp(Math.round(val), 0, 360)), [])}
          >
            <BufferedInput
              small
              type="number"
              className={styles.marginRight}
              value={heading.value}
              onSubmit={useCallback((val) => (heading.value = MathUtils.clamp(Math.round(val), 0, 360)), [])}
            />
          </DirectionPicker>
        </Label>
      </div>

      <div className={styles.row}>{accelerometerLabel}</div>

      <div className={styles.row}>
        <div>
          <Label
            secondary
            text={
              <Text
                id="aiotbit.emu.rotation"
                defaultMessage="Rotation"
              />
            }
          />
          <Label
            secondary
            text={
              <Text
                id="aiotbit.emu.pitch"
                defaultMessage="Pitch"
              />
            }
          >
            <SliderPicker
              min={-90}
              max={90}
              value={rotation.value[0]}
              onChange={useCallback(
                (val) =>
                  (rotation.value = [MathUtils.clamp(Math.round(val), -90, 90), rotation.value[1], rotation.value[2]]),
                [],
              )}
            >
              <BufferedInput
                small
                type="number"
                className={styles.marginRight}
                value={rotation.value[0]}
                onSubmit={useCallback(
                  (val) =>
                    (rotation.value = [
                      MathUtils.clamp(Math.round(val), -90, 90),
                      rotation.value[1],
                      rotation.value[2],
                    ]),
                  [],
                )}
              />
            </SliderPicker>
          </Label>

          <Label
            secondary
            text={
              <Text
                id="aiotbit.emu.roll"
                defaultMessage="Roll"
              />
            }
          >
            <SliderPicker
              min={-180}
              max={180}
              value={rotation.value[1]}
              onChange={useCallback(
                (val) =>
                  (rotation.value = [
                    rotation.value[0],
                    MathUtils.clamp(Math.round(val), -180, 180),
                    rotation.value[2],
                  ]),
                [],
              )}
            >
              <BufferedInput
                small
                type="number"
                className={styles.marginRight}
                value={rotation.value[1]}
                onSubmit={useCallback(
                  (val) =>
                    (rotation.value = [
                      rotation.value[0],
                      MathUtils.clamp(Math.round(val), -180, 180),
                      rotation.value[2],
                    ]),
                  [],
                )}
              />
            </SliderPicker>
          </Label>

          <Label
            secondary
            text={
              <Text
                id="aiotbit.emu.yaw"
                defaultMessage="Yaw"
              />
            }
          >
            <SliderPicker
              min={-180}
              max={180}
              value={rotation.value[2]}
              onChange={useCallback(
                (val) =>
                  (rotation.value = [
                    rotation.value[0],
                    rotation.value[1],
                    MathUtils.clamp(Math.round(val), -180, 180),
                  ]),
                [],
              )}
            >
              <BufferedInput
                small
                type="number"
                value={rotation.value[2]}
                onSubmit={useCallback(
                  (val) =>
                    (rotation.value = [
                      rotation.value[0],
                      rotation.value[1],
                      MathUtils.clamp(Math.round(val), -180, 180),
                    ]),
                  [],
                )}
              />
            </SliderPicker>
          </Label>
        </div>
      </div>

      <div className={styles.rowPinsSmall}>
        <div className={styles.pinsType}>
          <div
            className={touchPins.value ? styles.pinsTypeItem : styles.pinsTypeItemActive}
            onClick={useCallback(() => (touchPins.value = false), [])}
          >
            <Text
              id="aiotbit.emu.pins"
              defaultMessage="Pins"
            />
          </div>
          {/* <div
            className={touchPins.value ? styles.pinsTypeItemActive : styles.pinsTypeItem}
            onClick={useCallback(() => (touchPins.value = true), [])}
          >
            <Text
              id="aiotbit.emu.touchPins"
              defaultMessage="Touch Pins"
            />
          </div>*/}
          <div className={styles.pinsTypeBlank}></div>
        </div>

        <div className={styles.pinsWrapper}>
          {!touchPins.value && (
            <Dropdown
              placement="top-end"
              items={boardPins.all
                .filter(([_, pin]) => pins.value[pin] == null)
                .map(([pinName, pin]) => ({
                  label: pinName,
                  onClick: () => (pins.value = { ...pins.value, [pin]: 0 }),
                }))}
            >
              <Text
                id="aiotbit.emu.addPin"
                defaultMessage="Add a pin"
              />
            </Dropdown>
          )}

          <div className={styles.pinsList}>
            <div className={styles.pins}>
              {touchPins.value
                ? boardPins.touch.map(([pinName, pin]) => (
                    <Button
                      className={styles.touch}
                      onMouseUp={() => (pins.value = { ...pins.value, [pin]: 700 })}
                      onMouseDown={() => {
                        if (pins.value[pin] > 10) {
                          runtime.value.call(`touched:${pin}`);
                        }
                        pins.value = { ...pins.value, [pin]: 10 };
                      }}
                    >
                      {pinName}
                    </Button>
                  ))
                : boardPins.all
                    .filter(([_, pin]) => pins.value[pin] != null)
                    .sort((a, b) => {
                      const isAAdc = boardPins.adc.findIndex(([_, adc]) => adc === a[1]) !== -1;
                      const isBAdc = boardPins.adc.findIndex(([_, adc]) => adc === b[1]) !== -1;
                      return isBAdc - isAAdc;
                    })
                    .map(([pinName, pin]) => (
                      <Label
                        secondary
                        text={pinName}
                        className={classNames(styles.label, {
                          [styles.wide]: boardPins.adc.find(([_, adc]) => adc === pin),
                        })}
                      >
                        <ToggleButtons
                          rounded
                          items={[
                            {
                              icon: num0icon,
                              title: (
                                <Text
                                  id="esp32.blocks.digitalLow"
                                  defaultMessage="low"
                                />
                              ),
                              value: false,
                            },
                            {
                              icon: num1icon,
                              title: (
                                <Text
                                  id="esp32.blocks.digitalHigh"
                                  defaultMessage="high"
                                />
                              ),
                              value: true,
                            },
                          ]}
                          value={pins.value[pin] > 459}
                          onChange={(val) => (pins.value = { ...pins.value, [pin]: val ? 1023 : 0 })}
                        />

                        {boardPins.adc.findIndex(([_, adc]) => adc === pin) !== -1 && (
                          <>
                            <div className={classNames('scratchSliderDiv', styles.sliderWrapper)}>
                              <input
                                type="range"
                                className={classNames('scratchFieldSlider', styles.slider)}
                                min={0}
                                max={1023}
                                step={1}
                                value={pins.value[pin] ?? 0}
                                onInput={(e) =>
                                  (pins.value = {
                                    ...pins.value,
                                    [pin]: MathUtils.clamp(Math.round(e.target.value), 0, 1023),
                                  })
                                }
                              />
                            </div>

                            <BufferedInput
                              small
                              type="number"
                              value={pins.value[pin] ?? 0}
                              onSubmit={(val) =>
                                (pins.value = { ...pins.value, [pin]: MathUtils.clamp(Math.round(val), 0, 1023) })
                              }
                            />
                          </>
                        )}
                      </Label>
                    ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Runtime } from '@blockcode/blocks';
import { Konva } from '@blockcode/utils';

const screenFont = 'Verdana';
const screenWidth = 240;
const screenHeight = 320;

const getScreenX = (x) => x - 120;
const getScreenY = (y) => 166 - y;

// 屏幕方向配置（上2/下0/左1/右3），横向时逻辑尺寸交换为 320x240
const screenOrientations = {
  2: { width: screenWidth, height: screenHeight, x: getScreenX(0), y: getScreenY(0), rotation: 0 },
  0: {
    width: screenWidth,
    height: screenHeight,
    x: getScreenX(screenWidth),
    y: getScreenY(screenHeight),
    rotation: 180,
  },
  1: { width: screenHeight, height: screenWidth, x: getScreenX(0), y: getScreenY(screenHeight), rotation: 90 },
  3: { width: screenHeight, height: screenWidth, x: getScreenX(screenWidth), y: getScreenY(0), rotation: -90 },
};

export class AIotBitRuntime extends Runtime {
  _screenGroup = null;
  _backgroundRect = null;
  _logicalWidth = screenWidth;
  _logicalHeight = screenHeight;

  get times() {
    return this._times ? Date.now() - this._times : 0;
  }

  stop() {
    clearInterval(this._task);
    this.paintLayer.destroyChildren();
    this.paintLayer.opacity(1);
    this._screenGroup = null;
    this._backgroundRect = null;
    this._logicalWidth = screenWidth;
    this._logicalHeight = screenHeight;
    super.stop();
  }

  loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  _getScreenGroup() {
    if (!this._screenGroup) {
      const config = screenOrientations['2'];
      this._screenGroup = new Konva.Group({
        x: config.x,
        y: config.y,
        scaleX: 1,
        scaleY: -1,
        rotation: config.rotation,
      });
      this.paintLayer.add(this._screenGroup);
    }
    return this._screenGroup;
  }

  setScreen() {
    this.paintLayer.clip({
      x: getScreenX(-1),
      y: getScreenY(screenHeight + 1),
      width: screenWidth + 2,
      height: screenHeight + 2,
    });
  }

  clearScreen() {
    this._screenGroup?.destroyChildren();
    this.paintLayer.batchDraw();
  }

  setScreenOrientation(orientation) {
    const key = String(orientation);
    const config = screenOrientations[key] || screenOrientations['2'];
    this._logicalWidth = config.width;
    this._logicalHeight = config.height;
    this._getScreenGroup().setAttrs({
      x: config.x,
      y: config.y,
      rotation: config.rotation,
      scaleX: 1,
      scaleY: -1,
    });
    this.paintLayer.batchDraw();
  }

  setScreenBrightness(percent) {
    const value = Number(percent);
    const brightness = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 100;
    this.paintLayer.opacity(brightness / 100);
    this.paintLayer.batchDraw();
  }

  setScreenBackground(color = '#000000') {
    if (!this._backgroundRect) {
      this._backgroundRect = new Konva.Rect({
        x: getScreenX(0),
        y: getScreenY(screenHeight),
        width: screenWidth,
        height: screenHeight,
        fill: color,
      });
      this.paintLayer.add(this._backgroundRect);
    } else {
      this._backgroundRect.fill(color);
    }
    this._backgroundRect.moveToBottom();
    this.paintLayer.batchDraw();
  }

  setLed(index, color, brightness) {
    const led = this.spritesLayer.findOne('#led-' + index);
    if (led) {
      led.fill(color);
      if (brightness === 0) led.opacity(0.1);
      else led.opacity((brightness / 10) * 0.7 + 0.3);
    }
  }

  clearLeds() {
    for (let i = 0; i < 3; i++) {
      this.setLed(i, 'white', 10);
    }
  }

  drawText(text, x, y, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Text({
        text,
        x,
        y,
        fontFamily: screenFont,
        fontSize: 12,
        fill: color,
      }),
    );
  }

  drawTextLine(text, line, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Text({
        text,
        x: 2,
        y: line * 13,
        width: this._logicalWidth - 2,
        fontFamily: screenFont,
        fontSize: 12,
        fill: color,
      }),
    );
  }

  drawPixel(x, y, color = 'white') {
    this.drawLine(x, y, x, y + 1, color);
  }

  setLineWidth(width) {
    this._lineWidth = width;
  }

  drawLine(x1, y1, x2, y2, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Line({
        points: [x1, y1, x2, y2],
        stroke: color,
        strokeWidth: this._lineWidth || 1,
      }),
    );
  }

  drawEllipse(x, y, radiusX, radiusY, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Ellipse({
        radiusX,
        radiusY,
        x,
        y,
        stroke: color,
        strokeWidth: this._lineWidth || 1,
      }),
    );
  }

  fillEllipse(x, y, radiusX, radiusY, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Ellipse({
        radiusX,
        radiusY,
        x,
        y,
        fill: color,
      }),
    );
  }

  drawRect(x, y, width, height, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Rect({
        width,
        height,
        x,
        y,
        stroke: color,
        strokeWidth: this._lineWidth || 1,
      }),
    );
  }

  fillRect(x, y, width, height, color = 'white') {
    this._getScreenGroup().add(
      new Konva.Rect({
        width,
        height,
        x,
        y,
        fill: color,
      }),
    );
  }
}

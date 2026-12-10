import { themeColors, translate } from '@blockcode/core';

// 文本书写时每行的垂直间距（按 16px 中文字体，留出少量行间距）
const TEXT_LINE_HEIGHT = 18;

// 运行时 helper：统一的 LVGL 屏幕/摄像头/文本/图片操作
const displayHelper = `# ---- display / lvgl helpers ----
_DISP = {'scr': lv.screen_active(), 'cam': None, 'cam_run': False, 'images': {}, 'labels': {}, 'fs_drv': None, 'fs_ready': False, 'cam_jpeg': None, 'cam_rgb': None, 'cam_dsc': None, 'cam_view': None, 'cam_w': 0, 'cam_h': 0, 'canvas': None, 'canvas_buf': None, 'canvas_w': 0, 'canvas_h': 0, 'bg': (0, 0, 0), 'line_w': 1}
_DISP_LINE_H = ${TEXT_LINE_HEIGHT}

# 关闭屏幕滚动，避免图片/摄像头超出屏幕时出现滚动条
try:
    _DISP['scr'].remove_flag(lv.obj.FLAG.SCROLLABLE)
except Exception:
    pass
try:
    _DISP['scr'].set_scrollbar_mode(lv.SCROLLBAR_MODE.OFF)
except Exception:
    pass

# 任何显示类积木被使用时，先把背光设为 100%，避免屏幕过暗
try:
    boarddev.display.set_backlight(100)
except Exception:
    pass

def _disp_rgb(c):
    try:
        return lv.color_hex(((int(c[0]) & 0xFF) << 16) | ((int(c[1]) & 0xFF) << 8) | (int(c[2]) & 0xFF))
    except Exception:
        return lv.color_hex(0x000000)

def _disp_refresh():
    try:
        lv.timer_handler()
    except Exception:
        pass
    try:
        lv.refr_now(lv.display_get_default())
    except Exception:
        pass

def _disp_set_bg(color):
    _DISP['bg'] = color
    scr = _DISP['scr']
    try:
        scr.set_style_bg_color(_disp_rgb(color), 0)
        scr.set_style_bg_opa(255, 0)
    except Exception:
        pass
    cv = _DISP['canvas']
    if cv is not None:
        try:
            cv.fill_bg(_disp_rgb(color), 255)
        except Exception:
            pass
    _disp_refresh()

def _disp_set_brightness(p):
    try:
        boarddev.display.set_backlight(int(p))
    except Exception:
        pass

def _disp_drop_canvas():
    cv = _DISP['canvas']
    if cv is not None:
        try:
            cv.delete()
        except Exception:
            pass
    _DISP['canvas'] = None
    _DISP['canvas_buf'] = None

def _disp_set_rotation(rot):
    # 屏幕旋转（固件内部负责旋转时的分辨率与绘制缓冲重新分配）
    try:
        boarddev.display.set_rotation(int(rot))
    except Exception:
        pass
    # 旋转后分辨率改变，画布尺寸不再匹配，丢弃后按需重建
    _disp_drop_canvas()
    _disp_refresh()

def _disp_clear():
    scr = _DISP['scr']
    try:
        scr.clean()
    except Exception:
        pass
    _DISP['cam'] = None
    _DISP['cam_jpeg'] = None
    _DISP['cam_rgb'] = None
    _DISP['cam_dsc'] = None
    _DISP['cam_view'] = None
    _DISP['canvas'] = None
    _DISP['canvas_buf'] = None
    _DISP['images'].clear()
    _DISP['labels'].clear()
    try:
        scr.set_style_bg_color(lv.color_hex(0x000000), 0)
        scr.set_style_bg_opa(255, 0)
    except Exception:
        pass
    _disp_refresh()

def _disp_exists(p):
    try:
        os.stat(p)
        return True
    except Exception:
        return False

def _disp_show_image(path, x, y, key):
    try:
        os.stat('/sd')
    except Exception:
        boarddev.sdcard_init('/sd')
    # 注册 LVGL 文件系统驱动（仅一次）：让 lv.image 能直接读取文件，由 LVGL 内置解码器解码显示
    if not _DISP['fs_ready']:
        try:
            from fs_driver import fs_register
            fs_drv = lv.fs_drv_t()
            fs_register(fs_drv, 'S')
            _DISP['fs_drv'] = fs_drv
            _DISP['fs_ready'] = True
        except Exception as e:
            print('lvgl fs register failed:', e)
    p = str(path)
    if not p.startswith('/'):
        p = '/sd/' + p
    if not _disp_exists(p) and _disp_exists(p + '.jpg'):
        p = p + '.jpg'
    if not _disp_exists(p):
        print('image not found:', p)
        return
    # 交给 LVGL 图片控件按文件路径加载（格式由 LVGL 已启用的解码器决定：JPG/PNG/GIF）
    lv_path = 'S:' + p
    img = _DISP['images'].get(key)
    if img is None:
        img = lv.image(_DISP['scr'])
        _DISP['images'][key] = img
    try:
        img.set_src(lv_path)
    except Exception as e:
        print('image set_src failed:', e)
        return
    try:
        img.remove_flag(lv.obj.FLAG.SCROLLABLE)
    except Exception:
        pass
    img.set_pos(int(x), int(y))
    _disp_refresh()

def _disp_label(text, x, y, color, key):
    lb = _DISP['labels'].get(key)
    if lb is None:
        lb = lv.label(_DISP['scr'])
        try:
            lb.set_style_text_font(lv.font_puhui_16, 0)
        except Exception:
            pass
        _DISP['labels'][key] = lb
    try:
        lb.set_style_text_color(_disp_rgb(color), 0)
        lb.set_style_text_line_space(2, 0)
    except Exception:
        pass
    lb.set_text(str(text))
    lb.set_pos(int(x), int(y))
    _disp_refresh()

def _disp_cam_ready():
    if boarddev.camera is None:
        try:
            import camera
            boarddev.camera_init(framesize=camera.FRAME_320X320)
        except Exception as e:
            print('camera init failed:', e)
            return False
    return boarddev.camera is not None

def _disp_cam_show():
    if not _disp_cam_ready():
        return
    import jpeg
    import image
    if _DISP['cam_jpeg'] is None:
        # 首次：分配 JPEG 缓冲、RGB565 解码图、dsc，并创建 image 控件（仅一次）
        _DISP['cam_jpeg'] = jpeg.Buffer(128 * 1024)
        w, h = boarddev.camera.framesize()
        _DISP['cam_w'] = w
        _DISP['cam_h'] = h
        _DISP['cam_rgb'] = jpeg.Image(w, h, image.RGB565)
        _DISP['cam_view'] = memoryview(_DISP['cam_rgb'].bytearray())
        _DISP['cam_dsc'] = lv.image_dsc_t({'header': {'magic': lv.IMAGE_HEADER_MAGIC, 'cf': lv.COLOR_FORMAT.RGB565, 'w': w, 'h': h, 'stride': w * 2}, 'data_size': w * h * 2, 'data': _DISP['cam_view']})
        img = lv.image(_DISP['scr'])
        try:
            img.remove_flag(lv.obj.FLAG.SCROLLABLE)
        except Exception:
            pass
        try:
            img.set_scrollbar_mode(lv.SCROLLBAR_MODE.OFF)
        except Exception:
            pass
        try:
            img.set_src(_DISP['cam_dsc'])
        except Exception as e:
            print('camera set_src failed:', e)
        _DISP['cam'] = img
    w = _DISP['cam_w']
    h = _DISP['cam_h']
    try:
        if not boarddev.camera.snapshot(buffer=_DISP['cam_jpeg']):
            return
        jpeg.decode(_DISP['cam_jpeg'], w, h, format=image.RGB565, image=_DISP['cam_rgb'])
    except Exception as e:
        print('camera frame failed:', e)
        return
    img = _DISP['cam']
    try:
        img.align(lv.ALIGN.CENTER, 0, 0)
    except Exception:
        pass
    try:
        img.remove_flag(lv.obj.FLAG.HIDDEN)
    except Exception:
        try:
            img.remove_state(lv.STATE.HIDDEN)
        except Exception:
            pass
    try:
        img.invalidate()
    except Exception:
        pass
    _disp_refresh()

def _disp_cam_start():
    _DISP['cam_run'] = True
    _disp_cam_show()

def _disp_cam_close():
    _DISP['cam_run'] = False
    img = _DISP['cam']
    if img is None:
        return
    try:
        img.add_flag(lv.obj.FLAG.HIDDEN)
    except Exception:
        try:
            img.add_state(lv.STATE.HIDDEN)
        except Exception:
            pass
    _disp_refresh()

def _disp_photo(name):
    try:
        os.stat('/sd')
    except Exception:
        boarddev.sdcard_init('/sd')
    if not _disp_cam_ready():
        print('camera not ready')
        return
    try:
        jpg = boarddev.camera.jpeg()
    except Exception as e:
        print('capture failed:', e)
        return
    if not jpg:
        return
    p = str(name)
    if not p.startswith('/'):
        p = '/sd/' + p
    if not p.lower().endswith('.jpg'):
        p = p + '.jpg'
    try:
        f = open(p, 'wb')
        f.write(jpg)
        f.close()
    except Exception as e:
        print('save failed:', e)

# ---- 标准绘图（统一绘制到一块覆盖全屏的 RGB565 画布，保证绘制顺序）----
def _disp_canvas():
    cv = _DISP['canvas']
    if cv is not None:
        return cv
    try:
        w = int(boarddev.display.width)
        h = int(boarddev.display.height)
    except Exception:
        w = 240
        h = 320
    try:
        # 多留 4 字节对齐余量，像素数据从缓冲区起始位置开始
        buf = bytearray(w * h * 2 + 4)
        cv = lv.canvas(_DISP['scr'])
        cv.set_buffer(buf, w, h, lv.COLOR_FORMAT.RGB565)
        try:
            cv.remove_flag(lv.obj.FLAG.SCROLLABLE)
        except Exception:
            pass
        try:
            cv.set_scrollbar_mode(lv.SCROLLBAR_MODE.OFF)
        except Exception:
            pass
    except Exception as e:
        print('canvas init failed:', e)
        return None
    # 画布置于底层，文字/图片/摄像头仍可显示在绘制内容之上
    try:
        cv.move_background()
    except Exception:
        pass
    _DISP['canvas'] = cv
    _DISP['canvas_buf'] = buf
    _DISP['canvas_w'] = w
    _DISP['canvas_h'] = h
    try:
        cv.fill_bg(_disp_rgb(_DISP['bg']), 255)
    except Exception:
        pass
    _disp_refresh()
    return cv

def _disp_line_width(w):
    w = int(w)
    if w < 1:
        w = 1
    if w > 32:
        w = 32
    _DISP['line_w'] = w

def _disp_set_line_width(w):
    _disp_line_width(w)

def _disp_put(cv, w, h, x, y, color):
    # lv_canvas_set_px 无越界检查，必须先裁剪坐标
    if x < 0 or y < 0 or x >= w or y >= h:
        return
    cv.set_px(x, y, color, 255)

def _disp_dot(x, y, color):
    cv = _disp_canvas()
    if cv is None:
        return
    _disp_put(cv, _DISP['canvas_w'], _DISP['canvas_h'], int(x), int(y), _disp_rgb(color))
    _disp_refresh()

def _disp_layer_begin():
    # 以画布为目标开启一个 LVGL 绘制图层，之后用 lv.draw_* 原生绘制函数
    cv = _disp_canvas()
    if cv is None:
        return None, None
    layer = lv.layer_t()
    try:
        cv.init_layer(layer)
    except Exception as e:
        print('init_layer failed:', e)
        return None, None
    return cv, layer

def _disp_layer_end(cv, layer):
    try:
        cv.finish_layer(layer)
    except Exception as e:
        print('finish_layer failed:', e)
    try:
        cv.invalidate()
    except Exception:
        pass
    _disp_refresh()

def _disp_line(x1, y1, x2, y2, color):
    cv, layer = _disp_layer_begin()
    if cv is None:
        return
    try:
        dsc = lv.draw_line_dsc_t()
        dsc.init()
        dsc.color = _disp_rgb(color)
        dsc.opa = 255
        dsc.width = int(_DISP['line_w'])
        p1 = lv.point_precise_t()
        p1.x = int(x1)
        p1.y = int(y1)
        dsc.p1 = p1
        p2 = lv.point_precise_t()
        p2.x = int(x2)
        p2.y = int(y2)
        dsc.p2 = p2
        lv.draw_line(layer, dsc)
    except Exception as e:
        print('draw_line failed:', e)
    _disp_layer_end(cv, layer)

def _disp_rect(x, y, rw, rh, color):
    cv, layer = _disp_layer_begin()
    if cv is None:
        return
    try:
        rw = int(rw)
        rh = int(rh)
        if rw < 0:
            rw = -rw
        if rh < 0:
            rh = -rh
        dsc = lv.draw_rect_dsc_t()
        dsc.init()
        dsc.bg_opa = 0
        dsc.border_opa = 255
        dsc.border_width = int(_DISP['line_w'])
        dsc.border_color = _disp_rgb(color)
        dsc.radius = 0
        coords = lv.area_t()
        coords.x1 = int(x)
        coords.y1 = int(y)
        coords.x2 = int(x) + rw - 1
        coords.y2 = int(y) + rh - 1
        lv.draw_rect(layer, dsc, coords)
    except Exception as e:
        print('draw_rect failed:', e)
    _disp_layer_end(cv, layer)

def _disp_fill_rect(x, y, rw, rh, color):
    cv, layer = _disp_layer_begin()
    if cv is None:
        return
    try:
        rw = int(rw)
        rh = int(rh)
        if rw < 0:
            rw = -rw
        if rh < 0:
            rh = -rh
        dsc = lv.draw_rect_dsc_t()
        dsc.init()
        dsc.bg_opa = 255
        dsc.bg_color = _disp_rgb(color)
        dsc.border_width = 0
        dsc.radius = 0
        coords = lv.area_t()
        coords.x1 = int(x)
        coords.y1 = int(y)
        coords.x2 = int(x) + rw - 1
        coords.y2 = int(y) + rh - 1
        lv.draw_rect(layer, dsc, coords)
    except Exception as e:
        print('fill_rect failed:', e)
    _disp_layer_end(cv, layer)

def _disp_circle(x, y, r, color):
    # x,y 为圆心，r 为半径；用 LVGL 原生 lv.draw_arc 画正圆
    cv, layer = _disp_layer_begin()
    if cv is None:
        return
    try:
        r = int(r)
        if r < 0:
            r = -r
        dsc = lv.draw_arc_dsc_t()
        dsc.init()
        c = lv.point_t()
        c.x = int(x)
        c.y = int(y)
        dsc.center = c
        dsc.radius = r
        dsc.start_angle = 0
        dsc.end_angle = 360
        dsc.color = _disp_rgb(color)
        dsc.width = int(_DISP['line_w'])
        dsc.opa = 255
        dsc.rounded = True
        lv.draw_arc(layer, dsc)
    except Exception as e:
        print('draw_arc failed:', e)
    _disp_layer_end(cv, layer)

def _disp_fill_circle(x, y, r, color):
    # 填充正圆：用宽度等于半径的整圆弧实现实心圆
    cv, layer = _disp_layer_begin()
    if cv is None:
        return
    try:
        r = int(r)
        if r < 0:
            r = -r
        dsc = lv.draw_arc_dsc_t()
        dsc.init()
        c = lv.point_t()
        c.x = int(x)
        c.y = int(y)
        dsc.center = c
        dsc.radius = r
        dsc.start_angle = 0
        dsc.end_angle = 360
        dsc.color = _disp_rgb(color)
        dsc.width = r if r > 0 else 1
        dsc.opa = 255
        dsc.rounded = False
        lv.draw_arc(layer, dsc)
    except Exception as e:
        print('fill_arc failed:', e)
    _disp_layer_end(cv, layer)

# ---- 灯（WS2812 / NeoPixel）----
def _disp_led_count(leds):
    try:
        return len(leds)
    except Exception:
        return 3

def _disp_led_rgb(color, level):
    level = int(level)
    if level < 1:
        level = 1
    if level > 10:
        level = 10
    return (int(int(color[0]) * level / 10), int(int(color[1]) * level / 10), int(int(color[2]) * level / 10))

def _disp_led_index(index):
    try:
        return int(index)
    except Exception:
        # 下拉项返回非数字（例如“所有”）时视为全部
        return 0

def _disp_led_set(index, color, level):
    try:
        leds = boarddev.leds
    except Exception:
        leds = None
    if leds is None:
        return
    idx = _disp_led_index(index)
    rgb = _disp_led_rgb(color, level)
    n = _disp_led_count(leds)
    try:
        if idx <= 0:
            leds.fill(rgb)
        else:
            leds[(idx - 1) % n] = rgb
        leds.write()
    except Exception as e:
        print('led set failed:', e)

def _disp_led_off(index):
    try:
        leds = boarddev.leds
    except Exception:
        leds = None
    if leds is None:
        return
    idx = _disp_led_index(index)
    n = _disp_led_count(leds)
    try:
        if idx <= 0:
            leds.fill((0, 0, 0))
        else:
            leds[(idx - 1) % n] = (0, 0, 0)
        leds.write()
    except Exception as e:
        print('led off failed:', e)
`;

export default (i) => {
  const useDisplay = (defs) => {
    defs['import_lvgl'] = 'import lvgl as lv';
    defs['import_boarddev'] = 'import boarddev';
    defs['import_os'] = 'import os';
    defs['helper_display'] = displayHelper;
  };

  return {
    id: 'display',
    name: translate('aiotbit.blocks.display', 'display'),
    themeColor: themeColors.blocks.looks.primary,
    inputColor: themeColors.blocks.looks.secondary,
    otherColor: themeColors.blocks.looks.tertiary,
    order: i,
    blocks: [
      {
        // 初始化屏幕方向（上2/下0/左1/右3）
        id: 'screenOrientation',
        text: translate('aiotbit.blocks.screenOrientation', 'init screen orientation %1'),
        inputs: {
          ORIENTATION: {
            menu: [
              [translate('aiotbit.blocks.orientUp', 'up'), '2'],
              [translate('aiotbit.blocks.orientDown', 'down'), '0'],
              [translate('aiotbit.blocks.orientLeft', 'left'), '1'],
              [translate('aiotbit.blocks.orientRight', 'right'), '3'],
            ],
            defaultValue: '2',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_set_rotation(${args.ORIENTATION})\n`;
        },
      },
      {
        // 将屏幕亮度设为 n%
        id: 'screenBrightness',
        text: translate('aiotbit.blocks.screenBrightness', 'set screen brightness to %1%'),
        inputs: {
          PERCENT: {
            shadow: 'percent',
            defaultValue: 100,
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_set_brightness(${args.PERCENT})\n`;
        },
      },
      {
        id: 'percent',
        shadow: true,
        output: 'number',
        inputs: {
          PERCENT: {
            type: 'slider',
            defaultValue: 100,
            min: 0,
            max: 100,
          },
        },
        mpy(_, args) {
          return [args.PERCENT || 0];
        },
      },
      '---',
      {
        // 显示/关闭摄像头画面
        id: 'cameraPreview',
        text: translate('aiotbit.blocks.cameraPreview', 'camera preview %1'),
        inputs: {
          ACTION: {
            menu: [
              [translate('aiotbit.blocks.previewShow', 'show'), '1'],
              [translate('aiotbit.blocks.previewClose', 'close'), '0'],
            ],
            defaultValue: '1',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          if (args.ACTION === '0') {
            return '_disp_cam_close()\n';
          }
          defs['disp_cam_task'] =
            "@_tasks__.append\nasync def _disp_cam_task():\n    while True:\n        if _DISP['cam_run']:\n            _disp_cam_show()\n            await asyncio.sleep_ms(20)\n        else:\n            await asyncio.sleep_ms(100)\n";
          return '_disp_cam_start()\n';
        },
      },
      '---',
      {
        // 显示纯色背景
        id: 'screenBackground',
        text: translate('aiotbit.blocks.screenBackground', 'show background color %1'),
        inputs: {
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_set_bg(${args.COLOR})\n`;
        },
      },
      {
        // 清除屏幕
        id: 'screenClear',
        text: translate('aiotbit.blocks.screenClear', 'clear screen'),
        mpy(_, args, defs) {
          useDisplay(defs);
          return '_disp_clear()\n';
        },
      },
      '---',
      {
        // 显示TF卡图片
        id: 'displayImage',
        text: translate('aiotbit.blocks.displayImage', 'display TF image %3 at x:%1 y:%2'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          NAME: {
            type: 'string',
            defaultValue: 'photo.jpg',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, NAME } = args;
          return `_disp_show_image(${NAME}, ${X}, ${Y}, ('img', ${NAME}, ${X}, ${Y}))\n`;
        },
      },
      {
        // 拍照存储到TF卡（仅 jpg）
        id: 'capturePhoto',
        text: translate('aiotbit.blocks.capturePhoto', 'take photo save to TF card %1'),
        inputs: {
          NAME: {
            type: 'string',
            defaultValue: 'photo.jpg',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_photo(${args.NAME})\n`;
        },
      },
      '---',
      {
        // 在 x,y 书写文字
        id: 'drawText',
        text: translate('aiotbit.blocks.drawText', 'write %3 at x:%1 y:%2 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          TEXT: {
            type: 'string',
            defaultValue: 'hello',
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, TEXT, COLOR } = args;
          return `_disp_label(${TEXT}, ${X}, ${Y}, ${COLOR}, ('text', ${X}, ${Y}))\n`;
        },
      },
      {
        // 在第 n 行书写文字
        id: 'drawTextLine',
        text: translate('aiotbit.blocks.drawTextLine', 'write %2 at line %1 color %3'),
        inputs: {
          LINE: {
            type: 'integer',
            defaultValue: 1,
          },
          TEXT: {
            type: 'string',
            defaultValue: 'hello',
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { LINE, TEXT, COLOR } = args;
          return `_disp_label(${TEXT}, 2, (int(${LINE}) - 1) * _DISP_LINE_H, ${COLOR}, ('line', ${LINE}))\n`;
        },
      },
      '---',
      {
        // 在 x,y 画一个颜色的点
        id: 'drawDot',
        text: translate('aiotbit.blocks.drawDot', 'draw pixel at x:%1 y:%2 color %3'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, COLOR } = args;
          return `_disp_dot(${X}, ${Y}, ${COLOR})\n`;
        },
      },
      {
        // 将画线宽设为 n
        id: 'setLineWidth',
        text: translate('aiotbit.blocks.setLineWidth', 'set line width to %1'),
        inputs: {
          WIDTH: {
            type: 'integer',
            defaultValue: 1,
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_set_line_width(${args.WIDTH})\n`;
        },
      },
      {
        // 从 x1,y1 到 x2,y2 画线
        id: 'drawLine',
        text: translate('aiotbit.blocks.drawLine', 'draw line from x1:%1 y1:%2 to x2:%3 y2:%4 color %5'),
        inputs: {
          X1: {
            type: 'integer',
            defaultValue: 0,
          },
          Y1: {
            type: 'integer',
            defaultValue: 0,
          },
          X2: {
            type: 'integer',
            defaultValue: 100,
          },
          Y2: {
            type: 'integer',
            defaultValue: 100,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X1, Y1, X2, Y2, COLOR } = args;
          return `_disp_line(${X1}, ${Y1}, ${X2}, ${Y2}, ${COLOR})\n`;
        },
      },
      {
        // 画矩形（空心）
        id: 'drawRect',
        text: translate('aiotbit.blocks.drawRect', 'draw rectangle at x:%1 y:%2 width %3 height %4 color %5'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          WIDTH: {
            type: 'integer',
            defaultValue: 50,
          },
          HEIGHT: {
            type: 'integer',
            defaultValue: 50,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, WIDTH, HEIGHT, COLOR } = args;
          return `_disp_rect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${COLOR})\n`;
        },
      },
      {
        // 画圆（空心），x,y 为圆心
        id: 'drawCircle',
        text: translate('aiotbit.blocks.drawCircle', 'draw circle at x:%1 y:%2 radius %3 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          RADIUS: {
            type: 'integer',
            defaultValue: 30,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, RADIUS, COLOR } = args;
          return `_disp_circle(${X}, ${Y}, ${RADIUS}, ${COLOR})\n`;
        },
      },
      '---',
      {
        // 填充矩形
        id: 'fillRect',
        text: translate('aiotbit.blocks.fillRect', 'fill rectangle at x:%1 y:%2 width %3 height %4 color %5'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          WIDTH: {
            type: 'integer',
            defaultValue: 50,
          },
          HEIGHT: {
            type: 'integer',
            defaultValue: 50,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, WIDTH, HEIGHT, COLOR } = args;
          return `_disp_fill_rect(${X}, ${Y}, ${WIDTH}, ${HEIGHT}, ${COLOR})\n`;
        },
      },
      {
        // 填充正圆，x,y 为圆心
        id: 'fillCircle',
        text: translate('aiotbit.blocks.fillCircle', 'fill circle at x:%1 y:%2 radius %3 color %4'),
        inputs: {
          X: {
            type: 'integer',
            defaultValue: 0,
          },
          Y: {
            type: 'integer',
            defaultValue: 0,
          },
          RADIUS: {
            type: 'integer',
            defaultValue: 30,
          },
          COLOR: {
            type: 'color',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { X, Y, RADIUS, COLOR } = args;
          return `_disp_fill_circle(${X}, ${Y}, ${RADIUS}, ${COLOR})\n`;
        },
      },
      '---',
      {
        // 将第 n 个（或全部）灯设为指定颜色与亮度
        id: 'setLeds',
        text: translate('aiotbit.blocks.setLeds', 'set LED %1 to color %2 brightness %3'),
        inputs: {
          INDEX: {
            menu: 'LEDS',
            defaultValue: '1',
          },
          COLOR: {
            type: 'color',
          },
          BRIGHTNESS: {
            type: 'integer',
            defaultValue: 10,
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          const { INDEX, COLOR, BRIGHTNESS } = args;
          return `_disp_led_set('${INDEX}', ${COLOR}, ${BRIGHTNESS})\n`;
        },
      },
      {
        // 关闭第 n 个（或全部）灯
        id: 'closeLeds',
        text: translate('aiotbit.blocks.closeLeds', 'turn off LED %1'),
        inputs: {
          INDEX: {
            menu: 'LEDS',
            defaultValue: '1',
          },
        },
        mpy(_, args, defs) {
          useDisplay(defs);
          return `_disp_led_off('${args.INDEX}')\n`;
        },
      },
    ],
    menus: {
      LEDS: {
        items: [
          ['1', '1'],
          ['2', '2'],
          ['3', '3'],
          [translate('aiotbit.blocks.ledAll', 'all'), '0'],
        ],
      },
    },
  };
};

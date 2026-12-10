import { themeColors, translate } from '@blockcode/core';

// 声音类积木的运行时 helper：后台播放用 event flag 触发，录音直接 await
const soundHelper = `# ---- sound helpers ----
_SND = {'stop': False, 'path': ''}
_snd_play_evt = asyncio.Event()

def _snd_ensure():
    # 确保 SD 卡已挂载、音频编解码器已初始化
    try:
        os.stat('/sd')
    except Exception:
        boarddev.sdcard_init('/sd')
    if boarddev.audio is None:
        boarddev.audio_init(sample_rate=16000, channels=1)
    return boarddev.audio

def _snd_wav_header(data_size):
    # 生成 44 字节 WAV 头（16-bit 单声道 16kHz）
    h = bytearray(44)
    h[0:4] = b'RIFF'
    h[4:8] = (36 + data_size).to_bytes(4, 'little')
    h[8:12] = b'WAVE'
    h[12:16] = b'fmt '
    h[16:20] = (16).to_bytes(4, 'little')
    h[20:22] = (1).to_bytes(2, 'little')
    h[22:24] = (1).to_bytes(2, 'little')
    h[24:28] = (16000).to_bytes(4, 'little')
    h[28:32] = (32000).to_bytes(4, 'little')
    h[32:34] = (2).to_bytes(2, 'little')
    h[34:36] = (16).to_bytes(2, 'little')
    h[36:40] = b'data'
    h[40:44] = (data_size).to_bytes(4, 'little')
    return h

def _snd_wav_info(f):
    # 解析 WAV 块，返回 (sample_rate, channels, bits_per_sample, data_offset)
    # 调用前已确认 RIFF/WAVE 头，f 定位在第一个块
    fmt = None
    data_offset = None
    while True:
        header = f.read(8)
        if len(header) < 8:
            break
        cid = header[0:4]
        size = int.from_bytes(header[4:8], 'little')
        if cid == b'fmt ':
            fmt = f.read(size)
        elif cid == b'data':
            data_offset = f.tell()
            f.seek(size, 1)
        else:
            f.seek(size, 1)
        if size % 2:
            f.seek(1, 1)
    if fmt is None or data_offset is None or len(fmt) < 16:
        return None
    sr = int.from_bytes(fmt[4:8], 'little')
    ch = int.from_bytes(fmt[2:4], 'little')
    bits = int.from_bytes(fmt[14:16], 'little')
    return (sr, ch, bits, data_offset)

async def _snd_play_file(path):
    codec = _snd_ensure()
    if codec is None:
        return
    f = open(path, 'rb')
    try:
        head = f.read(12)
        if len(head) >= 12 and head[0:4] == b'RIFF' and head[8:12] == b'WAVE':
            # WAV：解析头后读 PCM，按需做位深/采样率/声道对齐
            info = _snd_wav_info(f)
            if info is None:
                return
            sr, ch, bits, data_offset = info
            bc = None
            rc = None
            cc = None
            if bits != 16:
                bc = audio.BitConverter(src_bits=bits, dest_bits=16, channels=ch, sample_rate=sr)
            if sr != 16000:
                rc = audio.RateConverter(src_rate=sr, dest_rate=16000, channels=ch, bits_per_sample=16)
            if ch != 1:
                cc = audio.ChannelConverter(src_ch=ch, dest_ch=1, sample_rate=16000, bits_per_sample=16)
            frame_bytes = ch * ((bits + 7) // 8)
            chunk_size = 2048 - (2048 % frame_bytes) if frame_bytes else 2048
            f.seek(data_offset)
            while not _SND['stop']:
                chunk = f.read(chunk_size)
                if not chunk:
                    break
                pcm = chunk
                if bc is not None:
                    pcm = bc.process(pcm)
                if rc is not None:
                    pcm = rc.process(pcm)
                if cc is not None:
                    pcm = cc.process(pcm)
                codec.write(pcm)
                await asyncio.sleep_ms(0)
            if bc is not None:
                bc.deinit()
            if rc is not None:
                rc.deinit()
            if cc is not None:
                cc.deinit()
        else:
            # MP3：解码后按实际码流做采样率/声道对齐
            f.seek(0)
            mp3 = audio.MP3(sample_rate=16000, channels=1)
            rc = None
            cc = None
            while not _SND['stop']:
                chunk = f.read(2048)
                if not chunk:
                    break
                pcm = mp3.decode(chunk)
                if not pcm:
                    await asyncio.sleep_ms(0)
                    continue
                # 首次解码后按实际码流格式创建对齐转换器
                if rc is None and mp3.sample_rate != 16000:
                    rc = audio.RateConverter(src_rate=mp3.sample_rate, dest_rate=16000, channels=mp3.channels, bits_per_sample=16)
                if cc is None and mp3.channels != 1:
                    cc = audio.ChannelConverter(src_ch=mp3.channels, dest_ch=1, sample_rate=16000, bits_per_sample=16)
                if rc is not None:
                    pcm = rc.process(pcm)
                if cc is not None:
                    pcm = cc.process(pcm)
                codec.write(pcm)
                await asyncio.sleep_ms(0)
            mp3.deinit()
            if rc is not None:
                rc.deinit()
            if cc is not None:
                cc.deinit()
    finally:
        f.close()

async def _snd_record_file(duration, path):
    # 直接 await 录音，录满指定时长
    codec = _snd_ensure()
    if codec is None:
        return
    frame_size = codec.frame_size * codec.channels * 2
    buf = audio.Buffer(frame_size)
    mv = memoryview(buf)
    data_size = 0
    with open(path, 'wb') as f:
        f.write(_snd_wav_header(0))
        end = time.ticks_add(time.ticks_ms(), int(duration) * 1000)
        while time.ticks_diff(end, time.ticks_ms()) > 0:
            n = codec.readinto(buf)
            if n > 0:
                f.write(mv[:n])
                data_size += n
            await asyncio.sleep_ms(0)
        # 回填 RIFF / data 大小字段
        f.seek(4)
        f.write((36 + data_size).to_bytes(4, 'little'))
        f.seek(40)
        f.write((data_size).to_bytes(4, 'little'))
    buf.free()

@_tasks__.append
async def _snd_task():
    # 用 event flag 触发后台播放，避免轮询空转
    while True:
        await _snd_play_evt.wait()
        _snd_play_evt.clear()
        if _SND['stop']:
            continue
        try:
            await _snd_play_file(_SND['path'])
        except Exception:
            pass
`;

export default (i) => {
  const useSound = (defs) => {
    defs['import_boarddev'] = 'import boarddev';
    defs['import_audio'] = 'import audio';
    defs['import_os'] = 'import os';
    defs['helper_sound'] = soundHelper;
  };

  return {
    id: 'sound',
    name: '%{BKY_CATEGORY_SOUND}',
    themeColor: themeColors.blocks.sounds.primary,
    inputColor: themeColors.blocks.sounds.secondary,
    otherColor: themeColors.blocks.sounds.tertiary,
    order: i,
    blocks: [
      {
        // 播放TF卡音频(sample.mp3)并等待
        id: 'soundPlayWait',
        text: translate('aiotbit.blocks.soundPlayWait', 'play TF card sound %1 until done'),
        inputs: {
          FILE: {
            type: 'string',
            defaultValue: 'sample.mp3',
          },
        },
        mpy(_, args, defs) {
          useSound(defs);
          return `_SND['stop'] = False\nawait _snd_play_file('/sd/' + ${args.FILE})\n`;
        },
      },
      {
        // 播放TF卡音频(sample.mp3)（后台播放）
        id: 'soundPlay',
        text: translate('aiotbit.blocks.soundPlay', 'start TF card sound %1'),
        inputs: {
          FILE: {
            type: 'string',
            defaultValue: 'sample.mp3',
          },
        },
        mpy(_, args, defs) {
          useSound(defs);
          return `_SND['stop'] = False\n_SND['path'] = '/sd/' + ${args.FILE}\n_snd_play_evt.set()\n`;
        },
      },
      {
        // 停止播放TF卡音频
        id: 'soundStop',
        text: translate('aiotbit.blocks.soundStop', 'stop TF card sound'),
        mpy(_, args, defs) {
          useSound(defs);
          return `_SND['stop'] = True\n`;
        },
      },
      '---',
      {
        // 录制(10)秒音频保存到TF卡(record.wav)
        id: 'soundRecord',
        text: translate('aiotbit.blocks.soundRecord', 'record %1 seconds sound save to TF card %2'),
        inputs: {
          DURATION: {
            type: 'integer',
            defaultValue: 10,
          },
          FILE: {
            type: 'string',
            defaultValue: 'record.wav',
          },
        },
        mpy(_, args, defs) {
          useSound(defs);
          return `await _snd_record_file(${args.DURATION}, '/sd/' + ${args.FILE})\n`;
        },
      },
    ],
    menus: {},
  };
};

/**
 * fit-parser.js — 自制 FIT 二进制解析器（无外部依赖）
 *
 * FIT 格式关键字段（潜水专用）：
 *   Record (msg 20):
 *     field 253 : timestamp    uint32  FIT纪元秒数
 *     field  13 : temperature  sint8   °C
 *     field 108 : depth        uint32  mm → ÷1000 = 米  ★ 标准潜水深度字段
 *     field  29 : enhanced_altitude uint32  (÷5 - 500)m，负值=水下
 *     field   2 : altitude     uint16  (÷5 - 500)m
 *     field   3 : heart_rate   uint8   bpm
 *   Session (msg 18):
 *     field   2 : start_time          uint32  FIT纪元秒数
 *     field   7 : total_elapsed_time  uint32  ÷1000 = 秒
 *     field  63 : avg_depth           uint32  ÷1000 = 米
 *     field  64 : max_depth           uint32  ÷1000 = 米
 *     field  53 : avg_temperature     sint8   °C
 *
 * FIT纪元 = 1989-12-31 00:00:00 UTC = Unix时间戳 631065600
 */

window.FitParserWrapper = (function () {

  // FIT 纪元偏移（秒）
  const FIT_EPOCH = 631065600;

  // Base type → [字节数] 的映射
  const BASE_TYPE_SIZE = {
    0x00: 1, 0x01: 1, 0x02: 1, 0x83: 2, 0x84: 2,
    0x85: 4, 0x86: 4, 0x88: 4, 0x89: 8,
    0x0A: 1, 0x8B: 2, 0x8C: 4, 0x07: 1, // string: 1 byte per char, uses field size
    0x0D: 1, 0x8E: 8, 0x8F: 8, 0x90: 8,
  };

  // 无效值（需忽略）
  const INVALID = {
    0x00: 0xFF, 0x02: 0xFF, 0x0A: 0x00,
    0x01: 0x7F,
    0x83: 0x7FFF, 0x84: 0xFFFF, 0x8B: 0x0000,
    0x85: 0x7FFFFFFF, 0x86: 0xFFFFFFFF, 0x8C: 0x00000000,
  };

  function isInvalid(baseType, value) {
    const t = baseType & 0x9F;
    const inv = INVALID[t];
    return inv !== undefined && value === inv;
  }

  function readValue(view, bytes, offset, baseType, size, le) {
    const t = baseType & 0x9F;
    try {
      switch (t) {
        case 0x00: case 0x02: case 0x0A: case 0x0D:
          return bytes[offset];
        case 0x01:
          return view.getInt8(offset);
        case 0x83:
          return view.getInt16(offset, le);
        case 0x84: case 0x8B:
          return view.getUint16(offset, le);
        case 0x85:
          return view.getInt32(offset, le);
        case 0x86: case 0x8C:
          return view.getUint32(offset, le);
        case 0x88:
          return view.getFloat32(offset, le);
        case 0x89:
          return view.getFloat64(offset, le);
        case 0x07: {
          let s = '';
          for (let i = 0; i < size; i++) {
            const c = bytes[offset + i];
            if (c === 0) break;
            s += String.fromCharCode(c);
          }
          return s;
        }
        case 0x8E: {
          const lo = view.getUint32(offset, le);
          const hi = view.getUint32(offset + 4, le);
          return le ? lo + hi * 4294967296 : hi + lo * 4294967296;
        }
        case 0x8F: case 0x90: {
          const lo = view.getUint32(offset, le);
          const hi = view.getUint32(offset + 4, le);
          return le ? lo + hi * 4294967296 : hi + lo * 4294967296;
        }
        default:
          if (size === 1) return bytes[offset];
          if (size === 2) return view.getUint16(offset, le);
          if (size === 4) return view.getUint32(offset, le);
          return null;
      }
    } catch {
      return null;
    }
  }

  // ─── 主解析函数 ───
  function parseFIT(arrayBuffer) {
    const bytes  = new Uint8Array(arrayBuffer);
    const view   = new DataView(arrayBuffer);

    // 校验头部
    if (bytes.length < 12) throw new Error('文件过小，不是有效 FIT 文件');
    const dataType = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (dataType !== '.FIT') throw new Error('不是有效的 FIT 文件（魔数不符）');

    const headerSize = bytes[0];
    const dataSize   = view.getUint32(4, true);
    const dataEnd    = Math.min(headerSize + dataSize, bytes.length - 2);

    const localDefs = {};       // localMsgNum → definition
    const records   = [];
    const sessions  = [];
    let lastRawTs   = null;     // 最近一次原始时间戳

    let offset = headerSize;

    while (offset < dataEnd) {
      if (offset >= bytes.length) break;
      const recHeader = bytes[offset++];

      // ── 压缩时间戳头部 ──
      if (recHeader & 0x80) {
        const localNum  = (recHeader >> 5) & 0x03;
        const timeOffset = recHeader & 0x1F;
        if (lastRawTs !== null) {
          lastRawTs = (lastRawTs & 0xFFFFFFE0) | timeOffset;
        }
        if (localDefs[localNum]) {
          const def = localDefs[localNum];
          const sz  = def.fields.reduce((s, f) => s + f.size, 0)
                    + def.devFields.reduce((s, f) => s + f.size, 0);
          if (offset + sz <= bytes.length) {
            processData(view, bytes, offset, def, lastRawTs, records, sessions);
          }
          offset += sz;
        }
        continue;
      }

      const isDef       = (recHeader & 0x40) !== 0;
      const hasDevData  = (recHeader & 0x20) !== 0;
      const localNum    = recHeader & 0x0F;

      if (isDef) {
        // ── 定义消息 ──
        offset++; // reserved
        const arch = bytes[offset++];
        const le   = arch === 0;
        const globalNum = le
          ? view.getUint16(offset, true)
          : view.getUint16(offset, false);
        offset += 2;

        const numFields = bytes[offset++];
        const fields = [];
        for (let i = 0; i < numFields; i++) {
          const fieldNum = bytes[offset++];
          const size     = bytes[offset++];
          const baseType = bytes[offset++];
          fields.push({ fieldNum, size, baseType });
        }

        const devFields = [];
        if (hasDevData) {
          const numDev = bytes[offset++];
          for (let i = 0; i < numDev; i++) {
            const fieldNum    = bytes[offset++];
            const size        = bytes[offset++];
            const devDataIdx  = bytes[offset++];
            devFields.push({ fieldNum, size, devDataIdx });
          }
        }

        localDefs[localNum] = { globalNum, le, fields, devFields };

      } else {
        // ── 数据消息 ──
        const def = localDefs[localNum];
        if (!def) {
          // 无定义，跳过（无法确定大小，尝试恢复）
          break;
        }

        const values    = {};
        const devValues = {};

        for (const f of def.fields) {
          if (offset + f.size > bytes.length) { offset += f.size; continue; }
          const v = readValue(view, bytes, offset, f.baseType, f.size, def.le);
          values[f.fieldNum] = { v, baseType: f.baseType, size: f.size };
          offset += f.size;
        }
        for (const f of def.devFields) {
          if (offset + f.size > bytes.length) { offset += f.size; continue; }
          // 开发者字段：读为 float32 或 uint8 * size
          let v;
          if (f.size === 4) v = view.getFloat32(offset, def.le);
          else if (f.size === 2) v = view.getUint16(offset, def.le);
          else v = bytes[offset];
          devValues[`${f.devDataIdx}_${f.fieldNum}`] = { v, size: f.size };
          offset += f.size;
        }

        // 更新时间戳
        if (values[253]) {
          const raw = values[253].v;
          if (!isInvalid(0x86, raw)) lastRawTs = raw;
        }

        processData(view, bytes, offset, def, lastRawTs, records, sessions, values, devValues);
      }
    }

    return { records, sessions };
  }

  function processData(_view, _bytes, _offset, def, lastRawTs, records, sessions, values, devValues) {
    // 如果从压缩头部调用时 values 未传入
    if (!values) return;

    const gn = def.globalNum;

    // ── Record (msg 20) ──
    if (gn === 20) {
      const rec = {};

      // 时间戳
      if (lastRawTs !== null) {
        rec.rawTs = lastRawTs;
        rec.timestamp = new Date((lastRawTs + FIT_EPOCH) * 1000);
      }

      // 温度 field 13, sint8
      const t13 = values[13];
      if (t13 && !isInvalid(0x01, t13.v)) {
        rec.temperature = t13.v;
      }

      // 心率 field 3, uint8
      const t3 = values[3];
      if (t3 && !isInvalid(0x02, t3.v)) {
        rec.heartRate = t3.v;
      }

      // 连续 GPS (position_lat = 0, position_long = 1)
      const lat = values[0];
      const lng = values[1];
      if (lat && lng && !isInvalid(0x85, lat.v) && !isInvalid(0x85, lng.v)) {
        rec.lat = lat.v * (180 / Math.pow(2, 31));
        rec.lng = lng.v * (180 / Math.pow(2, 31));
      }

      // ★ field 92: Zepp 私有深度字段（mm → ÷1000 = 米）
      const t92 = values[92];
      if (t92 && !isInvalid(0x86, t92.v) && t92.v !== null && t92.v >= 0) {
        rec.depth = t92.v / 1000;
      }

      // 标准 FIT 潜水深度 field 108（Garmin Descent 等），uint32，mm → 米
      if (rec.depth === undefined) {
        const t108 = values[108];
        if (t108 && !isInvalid(0x86, t108.v) && t108.v !== null) {
          rec.depth = t108.v / 1000;
        }
      }

      // 后备：enhanced_altitude (field 29, uint32, ÷5 - 500)
      if (rec.depth === undefined) {
        const t29 = values[29];
        if (t29 && !isInvalid(0x86, t29.v)) {
          const alt = t29.v / 5 - 500;
          if (alt <= -0.1) rec.depth = Math.abs(alt);
        }
      }

      // 后备：altitude (field 2, uint16, ÷5 - 500)
      if (rec.depth === undefined) {
        const t2 = values[2];
        if (t2 && !isInvalid(0x84, t2.v)) {
          const alt = t2.v / 5 - 500;
          if (alt <= -0.1) rec.depth = Math.abs(alt);
        }
      }

      // 开发者字段：尝试所有 4 字节浮点字段
      if (rec.depth === undefined && devValues) {
        for (const dv of Object.values(devValues)) {
          if (dv.size === 4 && dv.v > 0 && dv.v < 100) {
            rec.depth = parseFloat(dv.v.toFixed(3));
            break;
          }
        }
      }

      records.push(rec);
    }

    // ── Session (msg 18) ──
    if (gn === 18) {
      const sess = {};

      // start_time field 2, uint32
      const s2 = values[2];
      if (s2 && !isInvalid(0x86, s2.v)) {
        sess.startTime = new Date((s2.v + FIT_EPOCH) * 1000).toISOString();
        sess.startRawTs = s2.v;
      }

      // start_position_lat field 29, sint32
      const s29 = values[29];
      if (s29 && !isInvalid(0x85, s29.v)) sess.startLat = s29.v * (180 / Math.pow(2, 31));

      // start_position_long field 30, sint32
      const s30 = values[30];
      if (s30 && !isInvalid(0x85, s30.v)) sess.startLng = s30.v * (180 / Math.pow(2, 31));

      // total_elapsed_time field 7, uint32, ÷1000 = 秒
      const s7 = values[7];
      if (s7 && !isInvalid(0x86, s7.v)) sess.totalElapsedTime = s7.v / 1000;

      // total_timer_time field 8, uint32, ÷1000 = 秒
      const s8 = values[8];
      if (s8 && !isInvalid(0x86, s8.v)) sess.totalTimerTime = s8.v / 1000;

      // avg_depth field 63
      // 标准 FIT: uint32 ÷1000；Zepp 可能未包含此字段
      const s63 = values[63];
      if (s63 && !isInvalid(0x86, s63.v)) sess.avgDepth = s63.v / 1000;

      // 注：不再使用 Zepp 的非标准 size=1 字段来推断 session.maxDepth
      // 因为 Zepp 可能把平均深度存到了原先的 max_depth (64) 字段里。
      // 我们统一通过 profile (深度采样点) 来计算 maxDepth 和 avgDepth。
      const s64 = values[64];
      if (s64 && s64.v !== null) {
        if (s64.size >= 4 && !isInvalid(0x86, s64.v)) {
          sess.maxDepth = s64.v / 1000;
        }
      }

      // avg_temperature field 53, sint8
      const s53 = values[53];
      if (s53 && !isInvalid(0x01, s53.v)) sess.avgTemperature = s53.v;

      sessions.push(sess);
    }
  }

  // ─── 公开 API（与原 FitParserWrapper 接口一致）───
  return {
    async parse(file) {
      const buffer = await file.arrayBuffer();

      let raw;
      try {
        raw = parseFIT(buffer);
      } catch (err) {
        throw new Error('FIT 文件解析失败：' + err.message);
      }

      const session = raw.sessions[0] || {};
      const records = raw.records;

      // 确定开始时间戳（原始 FIT 纪元秒数）：优先使用第一条有效记录的时间，确保所有时间戳非负
      const startRawTs = (records.find(r => r.rawTs) || {}).rawTs || session.startRawTs || null;

      // 构建深度剖面
      const profile = records
        .filter(r => r.depth !== undefined || r.rawTs !== undefined || r.lat !== undefined)
        .map(r => ({
          time:  startRawTs !== null ? r.rawTs - startRawTs : 0,
          depth: r.depth !== undefined ? parseFloat(r.depth.toFixed(2)) : undefined,
          temp:  r.temperature !== undefined ? r.temperature : null,
          lat:   r.lat,
          lng:   r.lng
        }))
        .filter(p => p.time >= 0)
        .sort((a, b) => a.time - b.time);

      // 水温（取有值的平均）
      const tempsArr = profile.filter(p => p.temp !== null && p.temp > 0);
      const waterTemp = tempsArr.length
        ? parseFloat((tempsArr.reduce((s, p) => s + p.temp, 0) / tempsArr.length).toFixed(1))
        : null;

      // 最大/平均深度
      const depthsArr = profile.map(p => p.depth).filter(d => d !== undefined);
      const computedMaxDepth = depthsArr.length ? Math.max(...depthsArr) : 0;
      const computedAvgDepth = depthsArr.length ? (depthsArr.reduce((s, v) => s + v, 0) / depthsArr.length) : 0;
      
      const maxDepth = computedMaxDepth > 0 ? computedMaxDepth : (session.maxDepth || 0);
      const avgDepth = computedAvgDepth > 0 ? computedAvgDepth : (session.avgDepth || 0);

      const startTime = session.startTime
        || (startRawTs !== null
          ? new Date((startRawTs + FIT_EPOCH) * 1000).toISOString()
          : new Date().toISOString());

      const profileDuration = profile.length ? profile[profile.length - 1].time : 0;
      let duration = profileDuration > 0 ? profileDuration : (session.totalElapsedTime || session.totalTimerTime || 0);

      return {
        startTime,
        duration:  Math.round(duration),
        maxDepth:  parseFloat(maxDepth.toFixed(1)),
        avgDepth:  parseFloat(avgDepth.toFixed(1)),
        waterTemp,
        startLat:  session.startLat,
        startLng:  session.startLng,
        gpsCount:  profile.filter(p => p.lat !== undefined && p.lng !== undefined).length,
        profile,
        _source:       'fit',
        _recordCount:  records.length,
        _hasDepth:     profile.length > 0,
        _sessionCount: raw.sessions.length,
      };
    },

    formatDuration(seconds) {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}分${s > 0 ? s + '秒' : ''}`;
    },
  };

})();

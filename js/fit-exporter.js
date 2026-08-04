/**
 * fit-exporter.js - 纯 JS 生成标准 FIT 文件
 * 用于将修改后的潜水数据导出为 Diving Log 等软件原生支持的 .fit 格式
 */

window.FITExporter = {
  async export(dive, filename = 'dive.fit') {
    const EPOCH = 631065600;
    const startTs = Math.round(new Date(dive.startTime).getTime() / 1000) - EPOCH;
    const endTs = startTs + Math.round(dive.duration);
    
    let buffer = new ArrayBuffer(1024 * 1024); // 最大 1MB
    let view = new DataView(buffer);
    let bytes = new Uint8Array(buffer);
    let offset = 14; // 预留 Header 空间

    // --- 写入定义和数据消息的辅助函数 ---
    function writeDef(localNum, globalNum, fields) {
      bytes[offset++] = 0x40 | localNum; // Definition message
      bytes[offset++] = 0; // Reserved
      bytes[offset++] = 0; // Architecture: Little Endian
      view.setUint16(offset, globalNum, true); offset += 2;
      bytes[offset++] = fields.length;
      fields.forEach(f => {
        bytes[offset++] = f.def;
        bytes[offset++] = f.size;
        bytes[offset++] = f.type;
      });
    }

    function writeData(localNum, writeCb) {
      bytes[offset++] = localNum; // Data message
      writeCb();
    }

    // --- 1. file_id (0) ---
    const fileIdFields = [
      { def: 0, size: 1, type: 0x00 }, // type (enum)
      { def: 1, size: 2, type: 0x84 }, // manufacturer (uint16)
      { def: 2, size: 2, type: 0x84 }, // product (uint16)
      { def: 4, size: 4, type: 0x86 }, // time_created (uint32)
    ];
    writeDef(0, 0, fileIdFields);
    writeData(0, () => {
      bytes[offset++] = 4; // type = activity
      view.setUint16(offset, 255, true); offset += 2; // manufacturer = development
      view.setUint16(offset, 0, true); offset += 2;   // product
      view.setUint32(offset, startTs, true); offset += 4;
    });

    // --- 2. event (21) - start ---
    const eventFields = [
      { def: 253, size: 4, type: 0x86 }, // timestamp
      { def: 0, size: 1, type: 0x00 }, // event (enum)
      { def: 1, size: 1, type: 0x00 }, // event_type (enum)
    ];
    writeDef(1, 21, eventFields);
    writeData(1, () => {
      view.setUint32(offset, startTs, true); offset += 4;
      bytes[offset++] = 0; // timer
      bytes[offset++] = 0; // start
    });

    // --- 3. record (20) ---
    const recordFields = [
      { def: 253, size: 4, type: 0x86 }, // timestamp (uint32)
      { def: 108, size: 4, type: 0x86 }, // depth (uint32, mm)
      { def: 13, size: 1, type: 0x01 },  // temperature (sint8)
    ];
    writeDef(2, 20, recordFields);
    
    const profile = dive.profile || [];
    profile.forEach(p => {
      writeData(2, () => {
        view.setUint32(offset, startTs + Math.round(p.time), true); offset += 4;
        view.setUint32(offset, Math.round(p.depth * 1000), true); offset += 4;
        bytes[offset++] = p.temp !== null ? Math.round(p.temp) : 0x7F; // 0x7F is invalid for sint8
      });
    });

    // --- 4. event (21) - stop ---
    writeData(1, () => {
      view.setUint32(offset, endTs, true); offset += 4;
      bytes[offset++] = 0; // timer
      bytes[offset++] = 4; // stop_all
    });

    // --- 5. dive_gas (259) ---
    const tank = dive.tank || {};
    const o2 = tank.o2Percent ? Math.round(tank.o2Percent) : 21;
    const he = tank.hePercent ? Math.round(tank.hePercent) : 0;
    const gasFields = [
      { def: 254, size: 2, type: 0x84 }, // message_index (uint16)
      { def: 1, size: 1, type: 0x02 },   // oxygen_content (uint8)
      { def: 2, size: 1, type: 0x02 },   // helium_content (uint8)
    ];
    writeDef(3, 259, gasFields);
    writeData(3, () => {
      view.setUint16(offset, 0, true); offset += 2;
      bytes[offset++] = o2;
      bytes[offset++] = he;
    });

    // --- 6. session (18) ---
    const sessionFields = [
      { def: 253, size: 4, type: 0x86 }, // timestamp
      { def: 2, size: 4, type: 0x86 },   // start_time
      { def: 7, size: 4, type: 0x86 },   // total_elapsed_time (s)
      { def: 8, size: 4, type: 0x86 },   // total_timer_time (s)
      { def: 49, size: 1, type: 0x00 },  // sport
      { def: 52, size: 1, type: 0x00 },  // sub_sport
      { def: 64, size: 4, type: 0x86 },  // max_depth (uint32, mm)
      { def: 63, size: 4, type: 0x86 },  // avg_depth (uint32, mm)
      { def: 53, size: 1, type: 0x01 },  // avg_temperature (sint8)
      { def: 29, size: 4, type: 0x85 },  // start_position_lat (sint32)
      { def: 30, size: 4, type: 0x85 },  // start_position_long (sint32)
    ];
    writeDef(4, 18, sessionFields);
    writeData(4, () => {
      view.setUint32(offset, endTs, true); offset += 4;
      view.setUint32(offset, startTs, true); offset += 4;
      view.setUint32(offset, Math.round(dive.duration), true); offset += 4;
      view.setUint32(offset, Math.round(dive.duration), true); offset += 4;
      bytes[offset++] = 53; // sport = diving
      bytes[offset++] = 54; // sub_sport = single_gas
      view.setUint32(offset, Math.round((dive.maxDepth || 0) * 1000), true); offset += 4;
      view.setUint32(offset, Math.round((dive.avgDepth || 0) * 1000), true); offset += 4;
      bytes[offset++] = dive.waterTemp ? Math.round(dive.waterTemp) : 0x7F;
      
      const latSC = dive.startLat ? Math.round(dive.startLat * (Math.pow(2, 31) / 180)) : 0x7FFFFFFF;
      const lngSC = dive.startLng ? Math.round(dive.startLng * (Math.pow(2, 31) / 180)) : 0x7FFFFFFF;
      view.setInt32(offset, latSC, true); offset += 4;
      view.setInt32(offset, lngSC, true); offset += 4;
    });

    // --- 7. 更新 Header ---
    const dataSize = offset - 14;
    bytes[0] = 14; // header size
    bytes[1] = 10; // protocol version (1.0)
    view.setUint16(2, 2142, true); // profile version (21.42)
    view.setUint32(4, dataSize, true); // data size
    bytes[8] = 0x2E; bytes[9] = 0x46; bytes[10] = 0x49; bytes[11] = 0x54; // ".FIT"
    view.setUint16(12, 0, true); // header crc (optional, 0 is ok)

    // --- 8. 计算文件 CRC ---
    const crc = this._calcCRC(bytes, offset);
    view.setUint16(offset, crc, true);
    offset += 2;

    // --- 生成并下载 ---
    const finalBuffer = buffer.slice(0, offset);
    const blob = new Blob([finalBuffer], { type: 'application/octet-stream' });
    
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && navigator.share) {
      const url = URL.createObjectURL(blob);
      const file = new File([blob], filename, { type: 'application/octet-stream' });
      navigator.share({ title: 'FIT 潜水记录', files: [file] }).catch(() => window.open(url, '_blank'));
      return;
    }

    if (window.showSaveFilePicker) {
      try {
        const opts = {
          suggestedName: filename,
          types: [{ description: 'FIT File', accept: { 'application/octet-stream': ['.fit'] } }]
        };
        const lastHandle = await DB.getSetting('lastExportHandle');
        if (lastHandle) opts.startIn = lastHandle;
        const fileHandle = await window.showSaveFilePicker(opts);
        await DB.setSetting('lastExportHandle', fileHandle);
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      } catch (err) {
        if (err.name !== 'AbortError') console.error(err);
        else return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  },

  _calcCRC(bytes, length) {
    const crcTable = [
      0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401,
      0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400
    ];
    let crc = 0;
    for (let i = 0; i < length; i++) {
      let tmp = crcTable[crc & 0xF];
      crc = (crc >> 4) & 0x0FFF;
      crc = crc ^ tmp ^ crcTable[bytes[i] & 0xF];
      tmp = crcTable[crc & 0xF];
      crc = (crc >> 4) & 0x0FFF;
      crc = crc ^ tmp ^ crcTable[(bytes[i] >> 4) & 0xF];
    }
    return crc;
  }
};

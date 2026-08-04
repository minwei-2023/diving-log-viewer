/**
 * uddf-exporter.js — UDDF 3.2 格式导出
 * 生成 DivingLog 可导入的标准潜水日志文件
 */

window.UDDFExporter = {

  /**
   * 导出单条潜水记录为 UDDF XML 字符串
   */
  exportSingle(dive, diverInfo = {}) {
    return this._buildUDDF([dive], diverInfo);
  },

  /**
   * 导出多条潜水记录为 UDDF XML 字符串
   */
  exportAll(dives, diverInfo = {}) {
    return this._buildUDDF(dives, diverInfo);
  },

  /**
   * 触发文件下载（Android Chrome / Desktop）
   */
  async downloadFile(xmlStr, filename) {
    const blob = new Blob([xmlStr], { type: 'application/xml;charset=utf-8' });

    // iOS Safari: 使用 navigator.share 或新标签页
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      const url  = URL.createObjectURL(blob);
      if (navigator.share) {
        const file = new File([blob], filename, { type: 'application/xml' });
        navigator.share({
          title: '潜水日志导出',
          files: [file],
        }).catch(() => {
          // 降级：新标签页打开
          window.open(url, '_blank');
        });
      } else {
        window.open(url, '_blank');
      }
      return;
    }

    if (window.showSaveFilePicker) {
      try {
        const opts = {
          suggestedName: filename,
          types: [{
            description: 'UDDF / XML File',
            accept: { 'application/xml': ['.uddf', '.xml'] },
          }],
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

    // Android / Desktop Fallback
    const url  = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  },

  // ─── 内部方法 ───

  _buildUDDF(dives, diverInfo) {
    const sites = this._collectSites(dives);
    const gases  = this._collectGases(dives);
    const xmlns  = 'http://www.streit.cc/uddf/3.2/';

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<uddf xmlns="${xmlns}" version="3.2.2">

  <!-- 生成器信息 -->
  <generator>
    <name>Diving Log Viewer</name>
    <version>1.0</version>
    <datetime>${new Date().toISOString()}</datetime>
  </generator>

  <!-- 潜水员信息 -->
  <diver>
    <owner id="owner1">
      <personal>
        <firstname>${this._esc(diverInfo.firstname || '')}</firstname>
        <lastname>${this._esc(diverInfo.lastname || '')}</lastname>
      </personal>
      ${diverInfo.certLevel ? `<certification>
        <level>${this._esc(diverInfo.certLevel)}</level>
        <agency>${this._esc(diverInfo.certAgency || '')}</agency>
        <number>${this._esc(diverInfo.certNumber || '')}</number>
      </certification>` : ''}
    </owner>
  </diver>

  <!-- 气体定义 -->
  <gasdefinitions>
    ${gases.map(g => this._gasXml(g)).join('\n    ')}
  </gasdefinitions>

  <!-- 潜水地点 -->
  ${sites.length ? `<divesite>
    ${sites.map(s => this._siteXml(s)).join('\n    ')}
  </divesite>` : ''}

  <!-- 潜水记录 -->
  <profiledata>
    <repetitiongroup id="rg1">
      ${dives.map((d, i) => this._diveXml(d, i + 1)).join('\n      ')}
    </repetitiongroup>
  </profiledata>

</uddf>`;

    return xml;
  },

  _gasXml(gas) {
    return `<mix id="${gas.id}">
      <name>${this._esc(gas.name)}</name>
      <o2>${gas.o2.toFixed(4)}</o2>
      <he>${(gas.he || 0).toFixed(4)}</he>
      <n2>${(1 - gas.o2 - (gas.he || 0)).toFixed(4)}</n2>
    </mix>`;
  },

  _siteXml(site) {
    return `<site id="${site.id}">
      <name>${this._esc(site.name)}</name>
      <geography>
        ${site.country ? `<country>${this._esc(site.country)}</country>` : ''}
        ${site.coords ? `<latitude>${site.coords.lat}</latitude>
        <longitude>${site.coords.lng}</longitude>` : ''}
      </geography>
      ${site.waterType ? `<environment>
        <watertype>${site.waterType}</watertype>
      </environment>` : ''}
    </site>`;
  },

  _diveXml(dive, num) {
    const gasId  = this._gasId(dive.tank);
    const siteId = dive.site?.name ? this._slugify(dive.site.name) : null;
    const dt     = dive.startTime ? new Date(dive.startTime) : new Date();

    // 格式化日期时间
    const dtStr = dt.toISOString().replace('Z', '');

    // 气瓶数据（压力单位：Pa，UDDF标准）
    const pBegin = dive.tank?.pressureBegin ? dive.tank.pressureBegin * 100000 : null;
    const pEnd   = dive.tank?.pressureEnd   ? dive.tank.pressureEnd   * 100000 : null;

    // 剖面采样点（只导出有深度数据的点）
    const samples = (dive.profile || [])
      .filter(p => p.depth !== undefined && p.depth !== null)
      .map(p =>
      `        <waypoint>
          <divetime>${Math.round(p.time)}</divetime>
          <depth>${p.depth.toFixed(2)}</depth>
          ${p.temp != null ? `<temperature>${(p.temp + 273.15).toFixed(2)}</temperature>` : ''}
        </waypoint>`
    ).join('\n');

    return `<dive id="dive${num}">

        <!-- 潜水前信息 -->
        <informationbeforedive>
          <divenumber>${num}</divenumber>
          <datetime>${dtStr}</datetime>
          ${siteId ? `<link ref="${siteId}" />` : ''}
          ${dive.buddy ? `<buddy><link ref="owner1" /></buddy>` : ''}
        </informationbeforedive>

        ${(pBegin || pEnd || dive.tank?.volume) ? `<!-- 气瓶数据 -->
        <tankdata>
          ${dive.tank?.volume ? `<tankvolume>${dive.tank.volume}</tankvolume>` : ''}
          ${pBegin ? `<tankpressurebegin>${pBegin}</tankpressurebegin>` : ''}
          ${pEnd ? `<tankpressureend>${pEnd}</tankpressureend>` : ''}
          <link ref="${gasId}" />
        </tankdata>` : ''}

        <!-- 剖面数据 -->
        ${samples ? `<samples>
${samples}
        </samples>` : ''}

        <!-- 潜水后信息 -->
        <informationafterdive>
          <greatestdepth>${(dive.maxDepth || 0).toFixed(2)}</greatestdepth>
          ${(dive.avgDepth || 0) > 0 ? `<averagedepth>${dive.avgDepth.toFixed(2)}</averagedepth>` : ''}
          <diveduration>${Math.round(dive.duration || 0)}</diveduration>
          ${dive.environment?.visibility ? `<visibility>${dive.environment.visibility}</visibility>` : ''}
          ${dive.waterTemp ? `<watertemperature>${(dive.waterTemp + 273.15).toFixed(2)}</watertemperature>` : ''}
          ${dive.environment?.surfaceTemp ? `<surfacetemperature>${(dive.environment.surfaceTemp + 273.15).toFixed(2)}</surfacetemperature>` : ''}
          ${dive.rating ? `<rating><ratingvalue>${dive.rating}</ratingvalue></rating>` : ''}
          ${(dive.notes || dive.updatedAt) ? `<notes><text>${this._esc(dive.notes || '')}${dive.updatedAt ? `\n__updatedAt:${dive.updatedAt}__` : ''}</text></notes>` : ''}
          ${dive.equipment?.weight ? `<equipment>
            <weight>
              <weightquantity>${dive.equipment.weight}</weightquantity>
            </weight>
          </equipment>` : ''}
        </informationafterdive>

      </dive>`;
  },

  // 收集所有独特气体配置
  _collectGases(dives) {
    const map = {};
    dives.forEach(d => {
      const gas = d.tank || {};
      const id  = this._gasId(gas);
      if (!map[id]) {
        map[id] = {
          id,
          name: this._gasName(gas),
          o2: (gas.o2Percent || 21) / 100,
          he: (gas.hePercent || 0) / 100,
        };
      }
    });
    // 确保始终有空气
    if (!map['air']) {
      map['air'] = { id: 'air', name: '空气 (Air)', o2: 0.21, he: 0 };
    }
    return Object.values(map);
  },

  // 收集所有独特潜水地点
  _collectSites(dives) {
    const map = {};
    dives.forEach(d => {
      const site = d.site;
      if (site?.name) {
        const id = this._slugify(site.name);
        if (!map[id]) map[id] = { ...site, id };
      }
    });
    return Object.values(map);
  },

  _gasId(tank) {
    if (!tank?.gasMix || tank.gasMix === 'air') return 'air';
    const o2 = Math.round(tank.o2Percent || 21);
    return `nitrox${o2}`;
  },

  _gasName(tank) {
    if (!tank?.gasMix || tank.gasMix === 'air') return '空气 (Air)';
    const o2 = Math.round(tank.o2Percent || 21);
    if (tank.gasMix === 'nitrox') return `Nitrox ${o2}%`;
    if (tank.gasMix === 'trimix') return `Trimix ${o2}/${Math.round(tank.hePercent || 0)}`;
    return `混合气体 O2:${o2}%`;
  },

  _slugify(str) {
    return str.toLowerCase().replace(/\s+/g, '_').replace(/[^\w_]/g, '').slice(0, 32) || 'site1';
  },

  _esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },
};

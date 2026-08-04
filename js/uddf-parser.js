/**
 * uddf-parser.js — UDDF 3.2 格式导入解析器
 * 从标准 UDDF XML 提取潜水数据，支持 updatedAt 高低位合并
 */

window.UDDFParser = {
  async parse(file) {
    const text = await file.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');
    
    // 检查是否有解析错误
    const parserError = xml.querySelector('parsererror');
    if (parserError) {
      throw new Error('无效的 XML 文件');
    }

    const diveNodes = xml.querySelectorAll('dive');
    const resultDives = [];

    diveNodes.forEach(diveNode => {
      try {
        const dive = this._parseDiveNode(diveNode);
        if (dive) resultDives.push(dive);
      } catch (err) {
        console.error('Failed to parse a dive node', err);
      }
    });

    return resultDives;
  },

  _parseDiveNode(diveNode) {
    const dive = {};
    
    // 1. 开始时间
    const infoBefore = diveNode.querySelector('informationbeforedive');
    if (infoBefore) {
      const dtNode = infoBefore.querySelector('datetime');
      if (dtNode) {
        dive.startTime = dtNode.textContent.trim();
        // 尝试转换为 ISO，如果无效则抛出
        if (isNaN(new Date(dive.startTime).getTime())) {
          throw new Error('Invalid datetime');
        }
      }
    }
    if (!dive.startTime) return null; // 必须有开始时间作为指纹

    // 2. 潜水后信息
    const infoAfter = diveNode.querySelector('informationafterdive');
    if (infoAfter) {
      const maxDepthNode = infoAfter.querySelector('greatestdepth');
      if (maxDepthNode) dive.maxDepth = parseFloat(maxDepthNode.textContent);

      const avgDepthNode = infoAfter.querySelector('averagedepth');
      if (avgDepthNode) dive.avgDepth = parseFloat(avgDepthNode.textContent);

      const durationNode = infoAfter.querySelector('diveduration');
      if (durationNode) dive.duration = parseInt(durationNode.textContent, 10);
      
      const waterTempNode = infoAfter.querySelector('watertemperature');
      if (waterTempNode) {
        dive.waterTemp = parseFloat((parseFloat(waterTempNode.textContent) - 273.15).toFixed(1));
      }

      // 提取 notes 以及隐藏的 updatedAt
      const notesNodes = infoAfter.querySelectorAll('notes > text');
      let notesText = '';
      notesNodes.forEach(n => { notesText += n.textContent + '\n'; });
      notesText = notesText.trim();
      
      const updateMatch = notesText.match(/__updatedAt:(\d+)__/);
      if (updateMatch) {
        dive.updatedAt = parseInt(updateMatch[1], 10);
        notesText = notesText.replace(/__updatedAt:\d+__\n?/, '').trim();
      }
      
      if (notesText) dive.notes = notesText;
    }

    // 3. 采样数据 (profile)
    const samplesNode = diveNode.querySelector('samples');
    if (samplesNode) {
      const waypoints = samplesNode.querySelectorAll('waypoint');
      if (waypoints.length > 0) {
        dive.profile = [];
        waypoints.forEach(wp => {
          const timeNode = wp.querySelector('divetime');
          const depthNode = wp.querySelector('depth');
          const tempNode = wp.querySelector('temperature');
          
          if (timeNode && depthNode) {
            const p = {
              time: parseFloat(timeNode.textContent),
              depth: parseFloat(depthNode.textContent)
            };
            if (tempNode) {
              p.temp = parseFloat((parseFloat(tempNode.textContent) - 273.15).toFixed(1));
            }
            dive.profile.push(p);
          }
        });
        
        // 如果没有时长，从 profile 推断
        if (!dive.duration && dive.profile.length > 0) {
          dive.duration = dive.profile[dive.profile.length - 1].time;
        }
      }
    }
    
    // 初始化其他必需字段避免为空
    if (!dive.site) dive.site = { name: '导入的 UDDF 记录', country: '未知', waterType: 'salt' };
    dive._source = 'uddf';
    
    return dive;
  }
};

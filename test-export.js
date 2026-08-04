const fs = require('fs');

// Mock DOM/Browser environment
window = {};

const uddfCode = fs.readFileSync('c:\\code\\zepp\\zepp-workout-data-exporter\\js\\uddf-exporter.js', 'utf8');
eval(uddfCode);

const dives = [
  {
    id: "test",
    startTime: "2026-05-25T05:48:00.000Z",
    maxDepth: 10,
    duration: 100,
    updatedAt: 123456789
  }
];

try {
  const xml = window.UDDFExporter.exportAll(dives, { diver: { name: 'Test' } });
  console.log("Success:", xml.substring(0, 50));
} catch(e) {
  console.error("Error:", e);
}

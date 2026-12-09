#!/usr/bin/env node
// Generate TTS mp3 per narration segment (Google Translate TTS, free, no key).
// Chunks text into <190-char pieces at sentence boundaries, fetches each, concatenates.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DIR = '/home/hatch/workspace/hackathon-arbiter-hacks/demo-video';
fs.mkdirSync(DIR, { recursive: true });

const SEGMENTS = {
  s1: "Indonesia produces 51.8 million tonnes of waste every year — and 74 percent of it is still not properly managed. Most of that failure starts at home, in the kitchen bin, where recyclables get mixed with food waste and end up in landfill. PILAH is a free app that fixes the first step: knowing which bin every item belongs in.",
  s2: "Open Check Waste and type any item. Search for battery. PILAH says hazardous: one battery can pollute 600 thousand litres of water, so collect it and take it to a drop point. Search for a plastic bottle. Recyclable: rinse it, flatten it, remove the cap. 64 everyday Indonesian items, each with the right bin and a concrete tip on how to prepare it.",
  s3: "Knowing is one thing — doing it fast is another. Play Pilah is a ten-round trainer. Sort each item before the time runs out. Get it right, score ten points, and keep a streak going for a bonus. Get it wrong, and the app shows you the correct bin right away, so the mistake becomes the lesson. Two minutes of play, and your sorting accuracy jumps.",
  s4: "Then make it a habit. In Log Waste, weigh what you sort and record it by category. PILAH tracks your weekly goal — here, one and a half kilos out of five — and estimates the CO2 you've avoided, with the estimation method stated openly. No account, no server: everything stays on your phone.",
  s5: "And sorted waste has value. The Waste Bank tab points you to Waste4Change, Indonesia's largest recycling service, finds the nearest community waste bank on the map, and lets you save your own local drop-off point.",
  s6: "PILAH works in Indonesian and English, offline, and costs nothing — to build, to host, or to use. Sort it right, or it ends up in landfill.",
};

function chunk(text) {
  const parts = text.split(/(?<=[.!?])\s+/);
  const out = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).trim().length > 190 && cur) { out.push(cur.trim()); cur = p; }
    else cur = (cur + ' ' + p).trim();
  }
  if (cur) out.push(cur.trim());
  return out;
}

function dur(file) {
  try {
    const o = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
    return parseFloat(o.trim());
  } catch { return 0; }
}

const report = {};
for (const [name, text] of Object.entries(SEGMENTS)) {
  const chunks = chunk(text);
  const pieces = [];
  chunks.forEach((c, i) => {
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=' + encodeURIComponent(c);
    const f = path.join(DIR, `${name}-part${i}.mp3`);
    execFileSync('curl', ['-s', '--ipv4', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', url, '-o', f], { stdio: 'inherit' });
    if (fs.statSync(f).size < 1000) throw new Error(`TTS failed for ${name} part ${i} (${fs.statSync(f).size} bytes)`);
    pieces.push(f);
  });
  // concat via ffmpeg concat demuxer
  const listFile = path.join(DIR, `${name}-list.txt`);
  fs.writeFileSync(listFile, pieces.map(p => `file '${p}'`).join('\n'));
  const outFile = path.join(DIR, `${name}.mp3`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', outFile]);
  const d = dur(outFile);
  report[name] = { seconds: Math.round(d * 100) / 100, words: text.split(/\s+/).length };
  console.log(name, '->', report[name].seconds + 's', '(' + report[name].words + ' words)');
  pieces.forEach(p => fs.unlinkSync(p));
  fs.unlinkSync(listFile);
}
fs.writeFileSync(path.join(DIR, 'tts-durations.json'), JSON.stringify(report, null, 2));
const total = Object.values(report).reduce((a, r) => a + r.seconds, 0);
console.log('TOTAL narration:', Math.round(total * 100) / 100, 's');

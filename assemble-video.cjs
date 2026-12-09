#!/usr/bin/env node
// Assemble final demo video:
//   [title.png 4s] + [screen recording] + [end.png 4s]
//   + narration mp3s placed at the logged segment offsets (+4s title).
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DIR = '/home/hatch/workspace/hackathon-arbiter-hacks/demo-video';
const TITLE_S = 4, END_S = 4;

const offsets = JSON.parse(fs.readFileSync(path.join(DIR, 'offsets.json'), 'utf8'));
const videoFile = fs.readdirSync(DIR).find(f => f.endsWith('.webm'));
if (!videoFile) throw new Error('no screen recording found in ' + DIR);
console.log('screen recording:', videoFile);

const screenDur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${path.join(DIR, videoFile)}"`, { encoding: 'utf8' }).trim());
console.log('screen duration:', screenDur.toFixed(2) + 's');

// Build delayed audio inputs: each segment mp3 delayed to (TITLE_S + segment start)
const segs = ['s1', 's2', 's3', 's4', 's5', 's6'];
const inputs = [];
const filters = [];
segs.forEach((s, i) => {
  const delayMs = Math.round((TITLE_S + offsets[s].startMs / 1000) * 1000);
  inputs.push('-i', path.join(DIR, `${s}.mp3`));
  filters.push(`[${i + 1}]adelay=${delayMs}:all=1[a${i}]`); // +1: input 0 is the video
});
const amix = segs.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${segs.length}:normalize=0[aout]`;
const filterComplex = filters.join(';') + ';' + amix;

// Step 1: concat video parts (title + screen + end) — re-encode to common format
const tmpVideo = path.join(DIR, 'video-only.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error',
  '-loop', '1', '-t', String(TITLE_S), '-i', path.join(DIR, 'title.png'),
  '-i', path.join(DIR, videoFile),
  '-loop', '1', '-t', String(END_S), '-i', path.join(DIR, 'end.png'),
  '-filter_complex',
  '[0:v]scale=1280:720,setsar=1,fps=30[v0];' +
  '[1:v]scale=1280:720,setsar=1,fps=30[v1];' +
  '[2:v]scale=1280:720,setsar=1,fps=30[v2];' +
  '[v0][v1][v2]concat=n=3:v=1:a=0[vout]',
  '-map', '[vout]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30', tmpVideo],
  { stdio: 'inherit' });

// Step 2: mux delayed narration
const final = path.join(DIR, 'pilah-demo-final.mp4');
const totalDur = TITLE_S + screenDur + END_S;
execFileSync('ffmpeg', ['-y', '-v', 'error',
  '-i', tmpVideo, ...inputs,
  '-filter_complex', filterComplex,
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k',
  '-t', totalDur.toFixed(2), final], { stdio: 'inherit' });

const outDur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${final}"`, { encoding: 'utf8' }).trim());
const sizeMB = (fs.statSync(final).size / 1048576).toFixed(1);
console.log('FINAL:', final);
console.log('duration:', outDur.toFixed(1) + 's', '| size:', sizeMB + ' MB');
console.log(outDur <= 180 ? 'OK: under 3:00 limit ✔' : 'WARNING: OVER 3:00 LIMIT');
fs.unlinkSync(tmpVideo);

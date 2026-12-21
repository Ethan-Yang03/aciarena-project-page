// Run node media-source/render.cjs with Playwright and Chromium.
// WebCodecs renders each frame at 24 fps independently of playback speed.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const url = file => pathToFileURL(file).href;
const out = path.join(__dirname, '../assets');
const fps = 24;

// The browser supplies VP9 video. Both final formats use the same 40 s narration master.
function publish(video,seconds){
  const narration = path.join(__dirname,'narration.wav');
  const encode = (args,name) => execFileSync(process.env.FFMPEG || 'ffmpeg',[
    '-hide_banner','-loglevel','error','-nostdin','-y','-i','pipe:0','-i',narration,
    '-map','0:v:0','-map','1:a:0','-t',String(seconds),'-ar','48000',
    '-metadata:s:a:0','language=eng','-b:a','96k',...args,path.join(out,name)
  ],{input:video,stdio:['pipe','inherit','inherit']});
  encode(['-c:v','copy','-c:a','libopus'],'results.webm');
  encode(['-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','17','-preset','medium','-threads','4','-g','48',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
    '-force_key_frames','0,5,11,19,27,34','-c:a','aac','-movflags','+faststart'],'results.mp4');
}

function uint(n) {
  const bytes = [];
  do { bytes.unshift(n % 256); n = Math.floor(n / 256); } while(n);
  return Buffer.from(bytes);
}
function element(id, ...buffers) {
  const data = Buffer.concat(buffers);
  let width = 1;
  while (data.length >= 2 ** (7 * width) - 1) ++width;
  return Buffer.concat([uint(id), uint(data.length + 2 ** (7 * width)), data]);
}
const num = (id,n) => element(id, uint(n));
const str = (id,s) => element(id, Buffer.from(s));

// Mux one WebM video track using millisecond timestamps and one indexed cluster per keyframe.
function mux(frames, seconds) {
  const version = element(0x1a45dfa3, num(0x4286,1), num(0x42f7,1), num(0x42f2,4),
    num(0x42f3,8), str(0x4282,'webm'), num(0x4287,4), num(0x4285,2));
  const duration = Buffer.alloc(8);
  duration.writeDoubleBE(seconds * 1000);
  const info = element(0x1549a966, num(0x2ad7b1,1e6), str(0x4d80,'ACIArena Charts'),
    str(0x5741,'Chromium WebCodecs'), element(0x4489, duration));
  const track = element(0x1654ae6b, element(0xae, num(0xd7,1), num(0x73c5,1),
    num(0x83,1), num(0x9c,0), str(0x86,'V_VP9'), num(0x23e383,Math.round(1e9/fps)),
    element(0xe0, num(0xb0,1280), num(0xba,720))));
  let cluster, start;
  const clusters = [], cues = [];
  let offset = info.length + track.length;
  function commit() {
    const data = element(0x1f43b675,...cluster);
    clusters.push(data);
    cues.push(element(0xbb, num(0xb3,start), element(0xb7,num(0xf7,1),num(0xf1,offset))));
    offset += data.length;
  }
  for(const {data,ts,key} of frames) {
    if(key) {
      if(cluster) commit();
      start = ts;
      cluster = [num(0xe7, start)];
    }
    const header = Buffer.from([0x81, 0, 0, key ? 0x80 : 0]);
    header.writeInt16BE(ts - start, 1);
    cluster.push(element(0xa3, header, Buffer.from(data, 'base64')));
  }
  commit();
  const seg = element(0x18538067, info, track, ...clusters, element(0x1c53bb6b,...cues));
  return Buffer.concat([version, seg]);
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1280, height:720}});
    await page.goto(url(path.join(__dirname, 'film.html')) + '?render');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => draw(2));
    await page.screenshot({path:path.join(out,'poster.png')});
    const {frames, seconds} = await page.evaluate(async fps => {
      const frames = [];
      const config = { codec:'vp09.00.31.08', width:1280, height:720,
        framerate:fps, bitrate:2800000, latencyMode:'quality',
        hardwareAcceleration:'prefer-software' };
      if(!(await VideoEncoder.isConfigSupported(config)).supported)
        throw new Error('Chromium must support VP9 encoding via WebCodecs');
      let error;
      const encoder = new VideoEncoder({
        output(chunk) {
          const bytes = new Uint8Array(chunk.byteLength);
          chunk.copyTo(bytes);
          let raw = '';
          for(let i = 0; i < bytes.length; i += 8192)
            raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
          frames.push({ts:Math.round(chunk.timestamp/1000),
            key:chunk.type === 'key', data:btoa(raw)});
        },
        error(e) { error = e; }
      });
      encoder.configure(config);
      for(let i = 0; i < fps * duration; i++) {
        if(error) throw error;
        if(encoder.encodeQueueSize > 8)
          await new Promise(done => encoder.addEventListener('dequeue',done,{once:true}));
        const t = i / fps;
        draw(t);
        const frame = new VideoFrame(canvas, { timestamp:Math.round(t * 1e6),
          duration:Math.round((i+1) * 1e6/fps) - Math.round(t * 1e6) });
        encoder.encode(frame,{keyFrame: i % (fps * 2) === 0 || chapters.some(([start]) => t === start)});
        frame.close();
      }
      await encoder.flush();
      encoder.close();
      return {frames, seconds:duration};
    }, fps);
    if(frames.length !== fps * seconds) throw new Error('Unexpected frame count');
    const video = mux(frames, seconds);
    const file = path.join(out, 'results.webm');
    publish(video, seconds);

    // Load the output and verify duration, size and seeking across chapters.
    const stats = await page.evaluate(async url => {
      const v = document.createElement('video');
      v.muted = true;
      v.src = url;
      await new Promise((ok, fail) => {
        v.onloadeddata = ok; v.onerror = () => fail(Error(v.error.message));
      });
      const positions = [];
      for(const t of [2,8,16,23,32,38,39.95,0]) {
        await new Promise((ok, fail) => {
          v.onseeked = ok; v.onerror = () => fail(Error(v.error.message));
          v.currentTime = t;
        });
        positions.push(v.currentTime);
      }
      return {width:v.videoWidth,height:v.videoHeight, duration:v.duration,positions};
    },url(file));
    if(Math.abs(stats.duration-seconds)>1/fps || stats.width !== 1280 || stats.height !== 720)
      throw new Error(JSON.stringify(stats));
    console.log({file, size:fs.statSync(file).size, frames:frames.length, ...stats});
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });

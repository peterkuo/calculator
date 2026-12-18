import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const u = (x + .5) / n, v = (y + .5) / n;
    const rect = (cx, cy, w, h, r) =>
      Math.hypot(Math.max(0, Math.abs(cx-u)-w/2+r), Math.max(0, Math.abs(cy-v)-h/2+r)) <= r;
    let color = 0xeeece5;
    if (rect(.5, .3, .66, .22, .04)) color = 0x53625e;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      if (rect(.26 + col*.24, .55 + row*.2, .18, .16, .038))
        color = col === 2 ? 0xd65b31 : 0x53625e;
    }
    data.writeUIntBE(color, y*(n*3+1)+1+x*3, 3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}

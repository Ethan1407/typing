// 更新 index.html 裡 CSS／JS 的版本號（?v=...），讓瀏覽器在網站更新後一定會抓新檔案，不會新舊混用
//   node tools/bump-version.js
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'index.html');
const v = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
const html = fs.readFileSync(file, 'utf8').replace(
  /((?:src|href)=")((?!https?:|\/\/|\/_vercel)[^"?]+\.(?:js|css))(?:\?v=\w+)?"/g,
  (_, a, url) => `${a}${url}?v=${v}"`);
fs.writeFileSync(file, html);
console.log('version', v);

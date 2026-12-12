const fs = require('fs');
const path = require('path');

const routes = [
  { name: '/', file: '.next/server/app/index.html' },
  { name: '/pricing', file: '.next/server/app/pricing.html' },
  { name: '/docs', file: '.next/server/app/docs.html' },
  { name: '/release-notes', file: '.next/server/app/release-notes.html' },
  { name: '/support', file: '.next/server/app/support.html' },
  { name: '/download', file: '.next/server/app/download.html' },
  { name: '/download/success', file: '.next/server/app/download/success.html' },
  { name: '/admin', file: '.next/server/app/admin.html' },
  { name: '/admin/users', file: '.next/server/app/admin/users.html' },
  { name: '/profile', file: '.next/server/app/profile.html' },
  { name: '/sign-in', file: '.next/server/app/sign-in.html' },
  { name: '/sign-up', file: '.next/server/app/sign-up.html' },
  { name: '/verify-otp', file: '.next/server/app/verify-otp.html' },
];

console.log('--- Initial Route Measurement (Before Optimization) ---');
const table = [];
routes.forEach(r => {
  if (fs.existsSync(r.file)) {
    const html = fs.readFileSync(r.file, 'utf8');
    const matches = [...html.matchAll(/src="(\/_next\/static\/chunks\/[^"]+)"/g)].map(m => m[1]);
    const unique = [...new Set(matches)];
    let totalBytes = 0;
    unique.forEach(s => {
      const p = path.join('.next', s.replace('/_next/', ''));
      if (fs.existsSync(p)) {
        totalBytes += fs.statSync(p).size;
      }
    });
    table.push({
      Route: r.name,
      'Scripts Count': unique.length,
      'Total JS (KB)': (totalBytes / 1024).toFixed(1),
    });
  } else {
    table.push({
      Route: r.name,
      'Scripts Count': '-',
      'Total JS (KB)': 'Not found',
    });
  }
});
console.table(table);

console.log('\n--- Chunks on Home Page (/) ---');
const homeHtml = fs.readFileSync('.next/server/app/index.html', 'utf8');
const homeMatches = [...new Set([...homeHtml.matchAll(/src="(\/_next\/static\/chunks\/[^"]+)"/g)].map(m => m[1]))];
homeMatches.forEach(s => {
  const p = path.join('.next', s.replace('/_next/', ''));
  const size = fs.existsSync(p) ? (fs.statSync(p).size / 1024).toFixed(1) : 'missing';
  console.log(s, size + ' KB');
});

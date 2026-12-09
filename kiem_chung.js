// kiem_chung.js - danh sách lệnh kiểm chứng cho việc "gợi ý tên khi gõ sai tên" (S1).
// Chạy:  node kiem_chung.js [thư mục repo]   (mặc định ./todo-s1)
// Mỗi mục: lenh (chạy trong repo), mong (mong đợi bằng lời) và cách kiểm:
//   co: các chuỗi/RegExp phải có trong đầu ra   khong: các chuỗi không được có
//   bang: đầu ra phải đúng bằng chuỗi này        bangTep: đầu ra phải giống hệt tệp này (trong repo)
//   ma: mã thoát phải bằng số này                 rong: đầu ra phải rỗng
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOI_Y = 'Trong nhóm có: An, Bình, Hà, Nam';

const checks = [
  {
    lenh: 'node src/app.js 2026-12-11 Lan',
    mong: 'Lệnh cũ, tên không có trong nhóm: vẫn có dòng "Không có ai tên Lan trong nhóm"',
    co: ['Không có ai tên Lan trong nhóm'],
  },
  {
    lenh: 'node src/app.js 2026-12-11 Lan',
    mong: `In đúng hai dòng: "Không có ai tên Lan trong nhóm" rồi "${GOI_Y}"`,
    bang: `Không có ai tên Lan trong nhóm\n${GOI_Y}`,
  },
  {
    lenh: 'node src/app.js 2026-12-11 nam',
    mong: `Gõ chữ thường vẫn là không tìm thấy, có dòng gợi ý "${GOI_Y}", không in báo cáo của Nam`,
    co: ['Không có ai tên nam trong nhóm', GOI_Y],
    khong: ['Báo cáo tuần của'],
  },
  {
    lenh: 'node src/app.js 2026-12-11 Nam',
    mong: 'Lệnh cũ: báo cáo riêng của Nam giữ nguyên 5 dòng, không có dòng gợi ý',
    bang: 'Báo cáo tuần của Nam đến 11/12/2026\nQuá hạn: 2\n- Gửi báo cáo tuần · Nam · 09/12\n- Sửa lỗi đăng nhập · Nam · 10/12\nSắp đến hạn (thứ Bảy – thứ Hai):',
  },
  {
    lenh: 'node src/app.js 2026-12-11',
    mong: 'Lệnh cũ: báo cáo chung giống hệt ban_luu.txt',
    bangTep: 'ban_luu.txt',
  },
  {
    lenh: 'npm test',
    mong: 'npm test: # fail 0',
    co: [/^\s*(#|ℹ)\s*fail 0\s*$/m, /^\s*(#|ℹ)\s*pass [1-9]\d*\s*$/m],
  },
  {
    lenh: 'git diff --name-only HEAD~1 HEAD -- src',
    mong: 'Commit mới chỉ đổi src/report.js trong src/',
    ma: 0,
    bang: 'src/report.js',
  },
  {
    lenh: 'git status --short && git diff --name-only HEAD~1 HEAD -- test/report.test.js test/filters.test.js',
    mong: 'Đã commit hết (git status trống) và hai tệp test cũ không đổi so với commit gốc',
    ma: 0,
    rong: true,
  },
];

const chuan = s => String(s).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\s+$/, '');

function chay(lenh, repo) {
  const r = spawnSync(lenh, { cwd: repo, shell: true, encoding: 'utf8', timeout: 120000,
    env: { ...process.env, GIT_PAGER: 'cat', NO_COLOR: '1', FORCE_COLOR: '0' } });
  return { ma: r.status, out: chuan(r.stdout || ''), ra: chuan((r.stdout || '') + (r.stderr || '')) };
}

function kiem(c, repo) {
  const r = chay(c.lenh, repo);
  const loi = [];
  const coChua = x => (x instanceof RegExp ? x.test(r.ra) : r.ra.includes(x));
  if (c.ma !== undefined && r.ma !== c.ma) loi.push(`mã thoát ${r.ma}, mong ${c.ma}`);
  for (const x of c.co || []) if (!coChua(x)) loi.push(`thiếu ${x}`);
  for (const x of c.khong || []) if (coChua(x)) loi.push(`không được có ${x}`);
  if (c.bang !== undefined && r.out !== chuan(c.bang)) loi.push('đầu ra khác mong đợi');
  if (c.bangTep) {
    const tep = path.join(repo, c.bangTep);
    if (!fs.existsSync(tep)) loi.push(`không thấy ${c.bangTep}`);
    else if (r.out !== chuan(fs.readFileSync(tep, 'utf8'))) loi.push(`khác ${c.bangTep}`);
  }
  if (c.rong && r.out !== '') loi.push('đầu ra không rỗng');
  return { dat: loi.length === 0, loi, ra: r.ra };
}

if (require.main === module) {
  const repo = path.resolve(process.argv[2] || path.join(__dirname, 'todo-s1'));
  if (!fs.existsSync(repo)) { console.log(`Không thấy ${repo}`); process.exit(2); }
  let dat = 0;
  checks.forEach((c, i) => {
    const k = kiem(c, repo);
    if (k.dat) dat++;
    console.log(`${k.dat ? 'Đạt     ' : 'Chưa đạt'}  ${i + 1}. ${c.lenh}\n          ${c.mong}` +
      (k.dat ? '' : `\n          -> ${k.loi.join('; ')}\n          ra: ${k.ra.split('\n').slice(0, 6).join(' | ')}`));
  });
  console.log(`Kết quả: ${dat}/${checks.length} mục đạt`);
  process.exitCode = dat === checks.length ? 0 : 1;
}

module.exports = { checks, kiem };

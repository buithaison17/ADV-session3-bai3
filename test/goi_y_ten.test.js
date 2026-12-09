const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { team } = require('../src/team');
const { personalReport } = require('../src/report');
// Test mới cho việc "gợi ý tên khi gõ sai tên" (S1).
const now = new Date(2026, 11, 11, 17, 0);
test('tên không có trong nhóm: giữ dòng báo cũ, thêm dòng gợi ý', () =>
  assert.deepStrictEqual(personalReport(tasks, now, 'nam').split('\n'),
    ['Không có ai tên nam trong nhóm', 'Trong nhóm có: An, Bình, Hà, Nam']));
test('dòng gợi ý lấy theo team, không ghi cứng', () => {
  team.push('Lan');
  try {
    assert.strictEqual(personalReport(tasks, now, 'Minh').split('\n')[1], 'Trong nhóm có: An, Bình, Hà, Nam, Lan');
  } finally {
    team.pop();
  }
});
test('tên có trong nhóm: không có dòng gợi ý', () =>
  assert.ok(!personalReport(tasks, now, 'Nam').includes('Trong nhóm có')));

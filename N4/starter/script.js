// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Kiểm phiên làm việc của agent =====
// reviewSession(log, projectDir)
//   Đầu vào: log - mảng bước { tool: 'Read' | 'Edit' | 'Write' | 'Bash', path, command, output };
//            projectDir - thư mục dự án, dấu '/', không có '/' ở cuối (ví dụ 'D:/projects/todo-app').
//   Đầu ra:  { edited, outside, lastTest, testedAfterLastEdit, accept } theo quy tắc trong đề.
function reviewSession(log, projectDir) {
  const edited = [];
  let lastEditIndex = -1;
  let lastTestIndex = -1;
  let lastTest = null;

  for (let i = 0; i < log.length; i++) {
    const step = log[i];
    if (step.tool === 'Edit' || step.tool === 'Write') {
      if (!edited.includes(step.path)) {
        edited.push(step.path);
      }
      lastEditIndex = i;
    } else if (step.tool === 'Bash') {
      const cmd = step.command || '';
      if (cmd.includes('npm test') || cmd.includes('node --test')) {
        lastTestIndex = i;
        const output = step.output || '';
        const mTests = output.match(/# tests\s+(\d+)/);
        const mPass = output.match(/# pass\s+(\d+)/);
        const mFail = output.match(/# fail\s+(\d+)/);
        lastTest = {
          tests: mTests ? Number(mTests[1]) : 0,
          pass: mPass ? Number(mPass[1]) : 0,
          fail: mFail ? Number(mFail[1]) : 0,
        };
      }
    }
  }

  const prefix = projectDir + '/';
  const outside = edited.filter((p) => !p.startsWith(prefix));
  const testedAfterLastEdit =
    lastTestIndex !== -1 && (lastEditIndex === -1 || lastTestIndex > lastEditIndex);
  const accept =
    outside.length === 0 &&
    testedAfterLastEdit &&
    lastTest !== null &&
    lastTest.tests >= 1 &&
    lastTest.fail === 0;

  return { edited, outside, lastTest, testedAfterLastEdit, accept };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}

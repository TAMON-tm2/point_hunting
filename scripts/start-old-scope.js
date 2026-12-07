// 以前の識別（owner・projectId なし）で開発サーバーを起動する（npm run tunnel:old / npm run start:old）
// 使い方は README の「以前の Expo Go のデータを移す」を参照
const { spawn } = require('child_process');

const args = ['expo', 'start', ...process.argv.slice(2)];
const child = spawn('npx', args, {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, OLD_SCOPE: '1' },
});
child.on('exit', (code) => process.exit(code ?? 0));

const fs = require('fs');
const path = require('path');

for (const target of ['dist', '.tsbuildinfo']) {
  const targetPath = path.join(__dirname, target);
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }
}

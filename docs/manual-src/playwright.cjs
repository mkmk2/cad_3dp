// playwright を探す (プロジェクトに入っていなければ、全体 (-g) に入れたものを使う)
try {
  module.exports = require('playwright');
} catch {
  const root = require('child_process').execSync('npm root -g').toString().trim();
  module.exports = require(root + '/playwright');
}

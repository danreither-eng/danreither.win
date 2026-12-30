// Sets the revision date at the bottom of the homepage to the day of the latest real site update.
// Automated maintenance commits count only when they change the cyber-event listings.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { isMeaningful } = require('./build-recent-updates');

const root = __dirname;
const page = path.join(root, 'index.html');
const events = 'cyber-events.json';
const tag = /(<time class="revision-date" datetime=")[^"]*("[^>]*>)[^<]*(<\/time>)/;
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const show = revision => { try { return git('show', `${revision}:${events}`); } catch { return ''; } };

// Calendar day in the site owner's time zone, as YYYY-MM-DD.
const dayOf = date => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(date);

function applyDate(html, day) {
  if (!tag.test(html)) throw new Error('revision date not found in index.html');
  const [year, month, date] = day.split('-');
  return html.replace(tag, `$1${day}$2${month}/${date}/${year.slice(2)}$3`);
}

function latestUpdate() {
  if (isMeaningful(events, show('HEAD'), fs.readFileSync(path.join(root, events), 'utf8'))) return new Date();
  const log = git('log', '--first-parent', '-n', '300', '--format=%H%x09%cI%x09%an').trim().split('\n');
  for (const line of log) {
    const [sha, date, author] = line.split('\t');
    if (author !== 'github-actions[bot]' || isMeaningful(events, show(`${sha}^`), show(sha))) return new Date(date);
  }
  return null;
}

if (require.main === module) {
  const latest = latestUpdate();
  if (latest) {
    const before = fs.readFileSync(page, 'utf8');
    const after = applyDate(before, dayOf(latest));
    if (after !== before) fs.writeFileSync(page, after);
    console.log(`Homepage revision date: ${dayOf(latest)}`);
  }
}
module.exports = { applyDate, dayOf };

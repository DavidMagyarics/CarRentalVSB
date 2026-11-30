// Turns the Playwright results (.tmp/results.json) into the acceptance protocol
// ACCEPTANCE-REPORT.md: every criterion of every use case with ✓ (met) or ✗ (not met).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { useCases } = JSON.parse(fs.readFileSync(path.join(root, 'criteria.json'), 'utf8'));
const results = JSON.parse(fs.readFileSync(path.join(root, '.tmp', 'results.json'), 'utf8'));
const ISSUES = 'https://github.com/DavidMagyarics/CarRentalVSB/issues/';

// criterion id -> { met, note }
const outcome = new Map();
(function walk(suites) {
  for (const suite of suites ?? []) {
    for (const spec of suite.specs ?? []) {
      const id = spec.title.split(' ')[0];
      const t = spec.tests[0];
      const status = t.results.at(-1)?.status;
      const bug = [...(t.annotations ?? []), ...(spec.annotations ?? [])].find((a) => a.type === 'bug');
      const met = status === 'passed' && t.expectedStatus === 'passed';
      let note = '';
      if (bug && t.expectedStatus === 'failed' && status === 'failed') note = `známá chyba [${bug.description}](${ISSUES}${bug.description.replace('#', '')})`;
      else if (!met && status === 'passed') note = 'test nečekaně prošel – chyba je asi opravená';
      else if (!met) note = `test selhal (${status})`;
      outcome.set(id, { met, note });
    }
    walk(suite.suites);
  }
})(results.suites);

const all = useCases.flatMap((uc) => uc.criteria);
const met = all.filter((c) => outcome.get(c.id)?.met).length;
const missing = all.filter((c) => !outcome.has(c.id)).map((c) => c.id);
const when = new Date(results.stats?.startTime ?? Date.now()).toLocaleString('cs-CZ');

let md = `# Akceptační protokol – CarRentalVSB (AI verze)\n\n`;
md += `Automaticky vygenerováno z běhu akceptačních testů (\`npm test\` a \`npm run report\` ve složce \`ai-version/acceptance-tests\`), ${when}.\n\n`;
md += `**Splněno ${met} z ${all.length} kritérií** (✓ splněno, ✗ nesplněno).\n\n`;
md += `| Případ užití | Kritérií | ✓ | ✗ |\n|---|---|---|---|\n`;
for (const uc of useCases) {
  const ok = uc.criteria.filter((c) => outcome.get(c.id)?.met).length;
  md += `| ${uc.id} ${uc.name} | ${uc.criteria.length} | ${ok} | ${uc.criteria.length - ok} |\n`;
}
for (const uc of useCases) {
  md += `\n## ${uc.id} – ${uc.name}\n\n| | Kritérium | Scénář ověření | Poznámka |\n|---|---|---|---|\n`;
  for (const c of uc.criteria) {
    const o = outcome.get(c.id);
    md += `| ${o?.met ? '✓' : '✗'} | **${c.id}** ${c.title} | ${c.scenario.join(' → ')} | ${o ? o.note : 'test neběžel'} |\n`;
  }
}
if (missing.length) md += `\n> Bez testu: ${missing.join(', ')}\n`;

fs.writeFileSync(path.join(root, 'ACCEPTANCE-REPORT.md'), md);
fs.writeFileSync(path.join(root, '.tmp', 'summary.json'), JSON.stringify({ met, total: all.length, outcome: Object.fromEntries(outcome) }, null, 2));
console.log(`ACCEPTANCE-REPORT.md: ${met}/${all.length} criteria met${missing.length ? `, without a test: ${missing.join(', ')}` : ''}`);

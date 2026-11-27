import { validateLevels } from './validate-core.mjs';

const log = typeof print === 'function' ? print : (message) => console.log(message);

const report = validateLevels();

report.results.forEach((result) => {
  log(`${result.ok ? 'ok  ' : 'FAIL'} ${result.message}`);
});

log('');
log(`Controlli eseguiti: ${report.total}`);
log(`Errori: ${report.failures}`);

if (!report.ok) {
  throw new Error(`Validazione fallita con ${report.failures} errori`);
}

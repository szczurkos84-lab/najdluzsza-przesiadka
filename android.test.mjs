// Uruchamia zainstalowaną aplikację na emulatorze i przechodzi drogę użytkownika.
import { _android } from 'playwright';
const pkg = 'pl.najdluzszaprzesiadka.app';
const [dev] = await _android.devices();
await dev.shell(`am start -n ${pkg}/.MainActivity`);
const page = await (await dev.webView({ pkg }, { timeout: 90000 })).page();
page.setDefaultTimeout(60000);
await page.waitForSelector('#list article');
const check = (ok, name) => { console.log(ok ? 'OK  ' : 'BŁĄD', name); if (!ok) process.exitCode = 1; };
check(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Yeseva One"'))), 'czcionka z pakietu');
check(await page.evaluate(() => !!window.Capacitor?.Plugins?.Share), 'systemowe udostępnianie');
check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'brak przewijania w bok');
check(await page.evaluate(() => getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(document.querySelector('nav')).backgroundColor !== 'rgba(0, 0, 0, 0)'), 'kolory działają w tym WebView: ' + await page.evaluate(() => navigator.userAgent.match(/Chrome\/\d+/)[0]));
const date = new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10);
await page.evaluate(d => { document.querySelector('#from').value = 'Gdańsk, Kraków'; document.querySelector('#to').value = 'Lizbona'; document.querySelector('#date').value = d; document.querySelector('#go').click(); }, date);
await page.waitForFunction(() => !document.querySelector('#go').disabled, null, { timeout: 240000 });
const status = await page.textContent('#status');
console.log('STATUS', status, '|', await page.textContent('#rt'), '|', (await page.textContent('#list')).slice(0, 260));
check(/przesiadką: [1-9]/.test(status), 'prawdziwe wyszukiwanie dla dwóch miast');
if (await page.locator('[data-a=save]').count()) {
  await page.evaluate(() => document.querySelector('[data-a=save]').click());
  await page.evaluate(() => { location.hash = '#plany'; });
  await page.reload(); await page.waitForSelector('#saved article');
  check(await page.locator('#saved article').count() === 1, 'plan zapisany po ponownym otwarciu');
}
await dev.screenshot({ path: 'plany.png' });
await page.evaluate(() => { location.hash = '#szukaj'; scrollTo(0, 0); });
await page.waitForTimeout(800);
const pos = () => page.evaluate(() => getComputedStyle(document.querySelector('.plane')).transform);
if (await page.evaluate(() => !document.querySelector('#motion').hidden)) { console.log('System ogranicza animacje, włączam w aplikacji'); await page.evaluate(() => document.querySelector('#motion').click()); }
const p1 = await pos(); await page.waitForTimeout(1500);
check(p1 !== await pos(), 'samolot się porusza');
await dev.screenshot({ path: 'ekran.png' });
await page.evaluate(() => { location.hash = '#wiecej'; document.querySelector('#chk').click(); });
await page.waitForFunction(() => !document.querySelector('#chk').disabled);
const upd = await page.textContent('#ver') + ' ' + await page.textContent('#updres');
const info = await fetch('https://github.com/szczurkos84-lab/najdluzsza-przesiadka/releases/latest/download/wersja.json');
if (info.ok) check(/Masz wersję 1\.0\.\d+/.test(upd) && /najnowszą|nowa wersja/.test(upd), 'aktualizacja: ' + upd);
else console.log('Poprzednie wydanie nie ma jeszcze wersja.json, wynik:', upd, await page.getAttribute('#updres', 'data-err'));
const native = await page.evaluate(async () => { const r = await Capacitor.Plugins.CapacitorHttp.request({ url: 'https://raw.githubusercontent.com/szczurkos84-lab/najdluzsza-przesiadka/main/capacitor.config.json', method: 'GET', headers: { 'User-Agent': 'przesiadka' }, responseType: 'text' }); return r.status + ' ' + typeof r.data; });
check(native.startsWith('200'), 'pobieranie z GitHuba w aplikacji: ' + native);
await dev.screenshot({ path: 'wiecej.png' });
await dev.close();

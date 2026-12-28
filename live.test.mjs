// Sprawdza na żywo, czy klient z aplikacji dostaje loty z Kiwi.com.
import { readFileSync } from 'node:fs';
const src = readFileSync('index.html', 'utf8').split('/*MCP*/')[1].split('/*/MCP*/')[0];
const search = new Function(src + ';return async i=>unpack(await direct(i))')();
const d = new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10).split('-').reverse().join('/');
const base = { flyTo: 'Lizbona', departureDate: d, currency: 'PLN', locale: 'pl', max_sector_stopovers: 1, stopover_from: 4, stopover_to: 10, allow_overnight_stopovers: false, allow_diff_airport_connection: false, sort: 'price' };
for (const flyFrom of ['Gdańsk', 'Kraków']) {
  let its = [];
  for (let i = 1; i <= 5 && !its.length; i++) { its = await search({ ...base, flyFrom }); if (!its.length) { console.log(flyFrom, 'pusta odpowiedź, próba', i); await new Promise(r => setTimeout(r, 2000 * i)); } }
  const two = its.filter(i => i.outbound?.segments?.length === 2);
  console.log(flyFrom, d, 'wyników:', its.length, 'z jedną przesiadką:', two.length, two[0]?.outbound.route?.join('-'), two[0]?.priceFormatted);
  if (!two.length) throw new Error('Brak lotów z przesiadką');
}
const c = await fetch('https://mcp.kiwi.com/', { method: 'OPTIONS', headers: { Origin: 'https://example.github.io', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
console.log('CORS', c.status, c.headers.get('access-control-allow-origin'), c.headers.get('access-control-allow-headers'), c.headers.get('access-control-expose-headers'));

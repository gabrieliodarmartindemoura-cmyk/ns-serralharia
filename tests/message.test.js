/* Testes da montagem da mensagem do WhatsApp.
   Executar: node --test tests/message.test.js  (Node 18+) */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { buildMessage, whatsappUrl, fieldValue } = require('../js/message.js');
const { SERVICES, SERVICE_FIELDS, COMMON_FIELDS, QUOTE } = require('../js/catalog.js');

const common = (form) => COMMON_FIELDS.filter((f) => !f.forms || f.forms.includes(form));
const opts = (form) => ({
  intro: QUOTE.intro, heading: QUOTE.heading, serviceLabel: QUOTE.serviceLabel, obsTitle: QUOTE.obsTitle,
  refLine: QUOTE.refLine, closing: QUOTE.closing,
  groups: [{ title: QUOTE.groupTitles[0], fields: SERVICE_FIELDS[form] }, { title: QUOTE.groupTitles[1], fields: common(form) }]
});
const sample = (f) => (f.type === 'chips' ? f.options[0] : f.type === 'multi' ? f.options.slice(0, 2) : f.type === 'date' ? '2027-03-10' : f.type === 'number' ? '3' : `Teste ${f.id}`);
const shown = (f) => (f.type === 'multi' ? f.options.slice(0, 2).join(', ') : f.type === 'date' ? '10/03/2027' : String(sample(f)));

test('cada serviço gera a mensagem completa, sem campos vazios', () => {
  SERVICES.forEach((s) => {
    const fields = [...SERVICE_FIELDS[s.form], ...common(s.form)];
    const values = Object.fromEntries(fields.map((f) => [f.id, sample(f)]));
    const msg = buildMessage({ greeting: 'Olá! Tudo bem?', nome: 'Ana Costa', serviceName: s.name, values, observacoes: 'Nota.', hasReference: true }, opts(s.form));
    assert.match(msg, /^Olá! Tudo bem\?\n\n/);
    assert.ok(msg.includes(`Nome: Ana Costa.\n${QUOTE.serviceLabel}: ${s.name}.`), s.id);
    fields.forEach((f) => assert.ok(msg.includes(`- ${f.msg}: ${shown(f)}.`), `${s.id}: ${f.id}`));
    assert.ok(msg.includes(QUOTE.refLine) && msg.includes('Observações:\nNota.'), s.id);
    assert.match(msg, /Obrigado!$/);
    assert.doesNotMatch(msg, /undefined|null|: \.|\n\n\n/);
  });
});

test('mensagem mínima traz só nome, serviço e localidade', () => {
  const s = SERVICES[0];
  const req = common(s.form).filter((f) => f.required);
  const values = Object.fromEntries(req.map((f) => [f.id, 'Sintra']));
  const msg = buildMessage({ nome: 'Rui', serviceName: s.name, values }, opts(s.form));
  assert.ok(!msg.includes(QUOTE.groupTitles[0]) && !/Observações|Fotografia/.test(msg));
  req.forEach((f) => assert.ok(msg.includes(`- ${f.msg}: Sintra.`)));
});

test('datas inválidas, números vazios e listas vazias são ignorados', () => {
  assert.strictEqual(fieldValue({ type: 'date' }, '15-02-2027'), '');
  assert.strictEqual(fieldValue({ type: 'date' }, '2027-02-15'), '15/02/2027');
  assert.strictEqual(fieldValue({ type: 'number' }, '0'), '');
  assert.strictEqual(fieldValue({ type: 'multi' }, [' ', '']), '');
});

test('cada serviço tem fotografias, perguntas, textos e localidade obrigatória', () => {
  const ids = new Set();
  SERVICES.forEach((s) => {
    assert.ok(!ids.has(s.id), 'id repetido: ' + s.id); ids.add(s.id);
    assert.ok(s.images.length > 0 && s.name && s.short && s.description, s.id);
    assert.ok(SERVICE_FIELDS[s.form], 'sem perguntas: ' + s.form);
    assert.ok(common(s.form).some((f) => f.required), 'sem localidade obrigatória: ' + s.id);
    s.images.forEach((im) => {
      assert.ok(im.alt, s.id);
      assert.ok(fs.existsSync(path.join(__dirname, '..', im.src)), im.src);
      assert.ok(fs.existsSync(path.join(__dirname, '..', im.sm)), im.sm);
    });
  });
});

test('ligação do WhatsApp com e sem número', () => {
  assert.strictEqual(whatsappUrl('+351 912 345 678', 'Olá'), 'https://wa.me/351912345678?text=Ol%C3%A1');
  assert.strictEqual(whatsappUrl('', 'a b'), 'https://wa.me/?text=a%20b');
});

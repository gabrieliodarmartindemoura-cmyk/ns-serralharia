/* ==========================================================================
   MONTAGEM DA MENSAGEM DO WHATSAPP (sites de serviços)
   Função pura (sem DOM) — testada em tests/message.test.js
   Regras: nenhum campo vazio entra na mensagem; nada é inventado.
   ========================================================================== */
(function (root) {
  'use strict';

  const clean = (v) => (v == null ? '' : String(v).replace(/\s+/g, ' ').trim());
  const cleanBlock = (v) => (v == null ? '' : String(v).replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim());
  const dot = (s) => (/[.!?…:]$/.test(s) ? s : s + '.');
  const line = (label, value) => { const v = clean(value); return v ? `${label}: ${dot(v)}` : ''; };

  /** Valor de um campo pronto para a mensagem, ou '' se estiver vazio. */
  function fieldValue(f, raw) {
    let v = raw;
    if (Array.isArray(v)) v = v.map(clean).filter(Boolean).join(', ');
    v = clean(v);
    if (!v) return '';
    if (f.type === 'number' && !(Number(v) > 0)) return '';
    if (f.type === 'date') {
      const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return '';
      v = `${m[3]}/${m[2]}/${m[1]}`;
    }
    if (f.suffix) v = `${v} ${f.suffix}`;
    return v;
  }

  /**
   * @param {object} s    { greeting, nome, serviceName, values, observacoes, hasReference }
   * @param {object} opts { intro, heading, serviceLabel, groups: [{ title, fields }], obsTitle, refLine, closing }
   */
  function buildMessage(s, opts) {
    s = s || {};
    opts = opts || {};
    const values = s.values || {};
    const out = [];

    out.push(clean(s.greeting) || 'Olá! Tudo bem?', '');
    out.push(opts.intro || 'Gostaria de pedir um orçamento.', '');
    out.push(opts.heading || '*PEDIDO DE ORÇAMENTO*', '');

    pushGroup(out, [line('Nome', s.nome), line(opts.serviceLabel || 'Serviço', s.serviceName)].filter(Boolean));

    (opts.groups || []).forEach((g) => {
      const lines = [];
      (g.fields || []).forEach((f) => {
        const v = fieldValue(f, values[f.id]);
        if (v) lines.push(`- ${f.msg}: ${dot(v)}`);
      });
      if (lines.length) pushGroup(out, g.title ? [g.title, ...lines] : lines);
    });

    const obs = cleanBlock(s.observacoes);
    if (obs) pushGroup(out, [opts.obsTitle || 'Observações:', obs]);

    if (s.hasReference) pushGroup(out, [opts.refLine || 'Fotografias: vou enviá-las logo a seguir, nesta conversa.']);

    out.push(opts.closing || 'Fico a aguardar o orçamento.', '');
    out.push('Obrigado!');
    return out.join('\n');
  }

  function pushGroup(out, lines) {
    if (!lines.length) return;
    out.push(...lines, '');
  }

  function whatsappUrl(number, text) {
    const digits = String(number || '').replace(/\D/g, '');
    const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(text)}`;
  }

  const api = { buildMessage, whatsappUrl, fieldValue };
  root.PM_MESSAGE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

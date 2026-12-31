# NS Serralharia — site

Site estático (HTML, CSS e JavaScript, sem dependências) em português de Portugal.
O visitante escolhe o serviço, responde a algumas perguntas e o pedido de orçamento abre no WhatsApp já escrito.

## Editar
- Contactos e número de WhatsApp: `js/config.js`
- Serviços, fotografias e perguntas do orçamento: `js/catalog.js`
- Textos das secções: `index.html`

## Testar
```
node --test tests/message.test.js
```

## Publicar
Hostinger, site estático ligado ao ramo `main` deste repositório.
Depois de alterar CSS ou JS, aumente o `?v=` nos links de `index.html`.

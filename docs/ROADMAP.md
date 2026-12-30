# Roadmap — backlog

- [ ] Bug cajón por red/LibUSB (`printer-adapter.js` → `printer.cashdraw()`): `escpos@3.0.0-alpha` arma el pulso con un string y lo codifica en UTF-8, así que sale `1b 70 00 19 c3 ba` en vez de `1b 70 00 19 fa` (el 250 se vuelve 2 bytes). Muchas gavetas abren igual, pero el tiempo del pulso queda mal. Encontrado al portar las plantillas al instalable (frontend ISSUE-182, que manda los bytes correctos)
- [ ] Validar pin del cajón (solo 2 o 5) en el handler IPC `config:set` (`main.js`) — hoy solo valida la UI
- [ ] Modo debug para pruebas locales: mostrar en consola cuándo se dispara una impresión y cuándo se abre el cajón

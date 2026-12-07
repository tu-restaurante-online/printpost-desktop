# Roadmap — backlog

- [ ] Validar pin del cajón (solo 2 o 5) en el handler IPC `config:set` (`main.js`) — hoy solo valida la UI
- [ ] **Sucursal en recibos y comandas** (ISSUE-172 de frontend/backend, Kronos `3c152e93`): el payload de `/print` ya trae `branch_name` (string o null). Imprimirlo debajo del nombre del restaurante en `recibo`, `comanda`, `ticket`, `ticket_comanda` y `cierre_caja`; si es null, sin línea. Toca las funciones de template: `CLAUDE.md` dice que no se modifican, así que confirmarlo antes de empezar. Mismo cambio en `printpos-app` (contrato en `printpos-app/manuales/templates-impresion.md`)
- [ ] Modo debug para pruebas locales: mostrar en consola cuándo se dispara una impresión y cuándo se abre el cajón

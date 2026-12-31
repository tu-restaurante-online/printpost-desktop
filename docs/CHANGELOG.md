# Changelog

## v1.5.0 — 2026-12-30

### Agregado
- Plantillas `recibo_detallado` y `recibo_detallado_comanda` (RestaurantesWeb ISSUE-225): logo del negocio, dirección, teléfono y ciudad de la sucursal, y la leyenda "Este recibo no es un documento fiscal". Si el logo no se puede descargar, el recibo sale sin él.
- Botón de prueba "Recibo detallado".

### Compatibilidad
- Las demás plantillas salen igual que en v1.4.0. PrintPOS Android todavía no tiene las nuevas.

## v1.4.0 — 2026-12-14

### Agregado
- Campo opcional `branch_name` (RestaurantesWeb ISSUE-172): imprime `Sucursal: <nombre>` debajo del nombre del negocio en `recibo`, `ticket` y `recibo_tienda`, debajo del tipo de venta en `comanda` y debajo del usuario en `cierre_caja`. En el cierre se quita del usuario el sufijo `" - <sucursal>"` que manda la web. Mismas posiciones que PrintPOS Android.

### Mejorado
- El pie de la ventana muestra la versión y la fecha/hora del build (`v1.4.0 · build 2026-12-14 23:15`), generadas al empaquetar. En desarrollo muestra `dev`. Reemplaza el código fijo `202606200000`, que estaba desactualizado.
- `CLAUDE.md`: la regla "no tocar templates" pasa a "templates = contrato compartido" (cambian solo con el contrato y en los tres clientes a la vez).

### Compatibilidad
- Sin `branch_name` (o `null`) todos los tickets salen igual que en v1.3.0.

## v1.3.0 — 2026-11-28

### Agregado
- `recibo_tienda`: campos opcionales `title` (reemplaza "Recibo" en el encabezado, ej. "Proforma") y `footer` (reemplaza "Gracias por su compra!", varias líneas con `\n`). Lo usa eshop_v2 (≥ 2.1.0) para proformas y recibos de pago.

### Corregido
- La ventana mostraba "PrintPost v1.2.0" fijo en el título y el encabezado; ahora toma la versión de `package.json` (`app.getVersion()` vía IPC `app:version`).

### Compatibilidad
- Sin `title` ni `footer` el ticket sale igual que en v1.2.1. Las demás plantillas no cambian.
- Un sistema que ya mandara `title` o `footer` en `recibo_tienda` (antes se ignoraban) ahora los verá impresos.

## v1.2.1 — 2026-11-04

### Agregado
- `cierre_caja`: subtotal por corte de billete y `TOTAL CORTES` al pie de la sección de cortes. `amount` acepta `200`, `"200.00"` o `"Bs. 200"`.
- `manuales/prompt-consumidor.md`: guía de integración para sistemas que consumen la API (endpoints, campos obligatorios, tipos, cajón).

### Corregido
- LibUSB: `Advertencia al cerrar impresora: usb.removeAllListeners is not a function` y listener `detach` sin liberar en cada impresión. Los arreglos de `escpos-usb@3.0.0-alpha.4` quedan en `patches/` y se aplican solos con `patch-package` en cada `npm install`.

### Mejorado
- Eliminado Tailwind sin uso (`assets/css/tailwind.css`, `tailwind.config.js`).

## v1.2.0 — 2026-11-03

### Agregado
- Multi-conexión: Red TCP/IP, USB con driver Windows (`electron-pos-printer`, sin Zadig) y USB con LibUSB. Abstracción en `printer-adapter.js`.
- Config persistente en `userData/config.json` vía IPC (`config:get`, `config:set`, `printers:list`, `usb:list`).
- Modal de configuración (tipo de conexión, impresora Windows, dispositivo USB, cajón) + badge de modo activo.
- Selección de dispositivo LibUSB por `vid:pid`.
- Campo `employee` opcional en las impresiones.
- `cierre_caja`: imprime Esperado y Real cuando llega `real_amount`.
- `POST /drawer`: abre el cajón sin imprimir.

### Mejorado
- Cajón de dinero se abre solo si la petición trae `open_drawer: true` (antes se abría en cada impresión) — RestaurantesWeb ISSUE-114.
- `forge.config.js`: claves inválidas eliminadas y archivos de desarrollo/docs excluidos del paquete.

### Compatibilidad
- `?ip=...&port=...` en la query sigue funcionando y sobrescribe la config de disco solo para esa petición.

## v1.1.0

### Agregado
- Template `recibo_tienda` (farmacia/retail).
- Template `inventario`.
- Template `cierre_caja` con lista de ventas y arqueo de caja.

### Corregido
- Impresión secuencial (ticket + comanda).
- Generación del ejecutable.

### Mejorado
- UI migrada de Tailwind a Bootstrap.
- Refactor de `server.js`.

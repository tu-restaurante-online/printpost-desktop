# Changelog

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

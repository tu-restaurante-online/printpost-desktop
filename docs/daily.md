# Daily

## 2026-12-30
- [feature] Recibo detallado: logo, dirección, teléfono y ciudad de la sucursal, y leyenda de que no es un documento fiscal

## 2026-12-14
- [mejora] El pie de la ventana muestra versión y fecha del build automáticas (antes un código fijo desactualizado)
- [feature] Release v1.4.0: sucursal en los tickets + fecha del build en el pie

## 2026-12-09
- [feature] Sucursal impresa en recibo, ticket, comanda, recibo de tienda y cierre de caja (`branch_name`); sin el campo imprime igual que antes

## 2026-11-28
- [bugfix] La UI mostraba v1.2.0 fijo: el título y el encabezado toman la versión de package.json
- [feature] recibo_tienda: campos opcionales `title` y `footer` (proformas y recibos de pago de eshop_v2); sin los campos imprime igual que antes

## 2026-11-04
- [feature] Cierre de caja detallado: subtotal por corte de billete y TOTAL CORTES al pie
- [bugfix] Advertencia y fuga de memoria al cerrar impresora LibUSB; arreglos de escpos-usb guardados con patch-package

## 2026-11-03
- [análisis] Recibo real sin método de pago: el sistema no envía payment_type; prompt de integración para consumidores en manuales/
- [mejora] Eliminado Tailwind sin uso (css + config); la UI usa Bootstrap por CDN
- [mejora] Estructura docs/ creada; roadmap v1.2.0 terminado pasado a changelog y pendientes al backlog
- [mejora] Versión 1.2.0 publicada: instalador generado y probado (arranca y responde), paquete sin archivos de desarrollo

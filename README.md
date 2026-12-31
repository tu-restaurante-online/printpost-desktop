# Print Post
Software para imprimir en impresoras térmicas ESC/POS desde peticiones HTTP.

## Tecnologías
- Node.js 21
- Electron 33
- Express 4
- escpos / escpos-usb / escpos-network 3.0.0-alpha
- electron-pos-printer (driver Windows nativo)
- Bootstrap 5.3.2

## Requisitos
- Node.js >= 21
- Driver de impresora según modo de conexión (ver sección Configuración)

## Instalación
```bash
npm i
npm start
```

---

## Configuración de conexión

La app soporta tres modos de conexión configurables desde la UI:

| `connectionType` | `usbMode`   | Descripción |
|------------------|-------------|-------------|
| `network`        | —           | TCP/IP. Requiere IP y puerto de la impresora. |
| `usb`            | `windows`   | Driver Windows nativo vía `electron-pos-printer`. No requiere Zadig. |
| `usb`            | `libusb`    | LibUSB vía `escpos-usb`. Requiere Zadig/WinUSB. |

La configuración persiste en disco (`userData/config.json`). Schema:

```json
{
  "connectionType": "network",
  "usbMode": "windows",
  "network": { "ip": "192.168.1.1", "port": 9100 },
  "usb": { "printerName": "EPSON TM-T20", "deviceId": "" },
  "cashDrawer": { "enabled": false, "pin": 2 }
}
```

> **Compatibilidad hacia atrás:** Si la petición HTTP incluye `?ip=...&port=...` como query params, esos valores sobrescriben la config guardada **solo para esa petición**. No persisten en disco.

---

## API HTTP

### Prueba de conexión
`GET http://localhost:3010/test`

Verifica la conexión e imprime una página de prueba.

---

### Abrir el cajón de dinero
`POST http://localhost:3010/drawer`

Abre el cajón sin imprimir (el sistema lo usa al cobrar en efectivo una venta desde la lista de ventas). Solo abre si `cashDrawer.enabled` está activo en la config; si no, responde `{ success: 1, opened: false }`.

> Desde la v1.5.1 del sistema el cajón **no** se abre con cada impresión: solo cuando la petición lo pide (`open_drawer` en `/print` o `POST /drawer`) **y** está habilitado en la config.

---

### Imprimir
`POST http://localhost:3010/print`

El campo `template` del body determina qué se imprime. Los campos marcados como *opcional* pueden omitirse o enviarse vacíos.

#### Campo `open_drawer` (opcional)
`true` abre el cajón junto con la impresión, si está habilitado en la config (también acepta `?open_drawer=1`). En plantillas que imprimen dos partes (`ticket_comanda`, sin template) se abre una sola vez. Sin el campo, el cajón no se abre.

#### Campo `employee` (opcional)
Disponible en `recibo`, `comanda` y `recibo_tienda`. Si se envía y no está vacío, imprime `Atendido por: <nombre>` a la izquierda de la fecha/hora al pie del comprobante.

---

#### `recibo` — Recibo de restaurante

```json
{
    "template": "recibo",
    "company_name": "Mi Restaurante",
    "sale_number": "001",
    "sale_type": "Mesa",
    "table_number": 5,
    "customer": "Juan Pérez",
    "payment_type": "Efectivo",
    "discount": 0,
    "font_size": 0,
    "employee": "Carlos",
    "details": [
        { "product": "Pollo económico",      "quantity": 1, "total": 12 },
        { "product": "Hamburguesa completa", "quantity": 2, "total": 24 },
        { "product": "Coca cola 1 lt.",      "quantity": 1, "total": 10 }
    ]
}
```

Opcionales: `sale_type`, `table_number`, `customer`, `payment_type`, `discount`, `font_size`, `employee`.

---

#### `recibo_detallado` — Recibo con logo y datos de la sucursal

Desde v1.5.0. Es el `recibo` con logo arriba, datos de la sucursal debajo del nombre y "Este recibo no es un documento fiscal" al pie.
Lleva los mismos campos que `recibo` más estos, todos opcionales (vacío o `null` = no se imprime esa línea):

| Campo | Notas |
|---|---|
| `logo_url` | URL http(s) de un **PNG** sin login, hasta 1 MB y 2000×2000. Se achica a 300×200 puntos y se pasa a blanco y negro. Se recuerda por URL: si cambia el logo, cambiar la URL. Si no se puede descargar en 3 s, el recibo sale sin logo. |
| `branch_address`, `branch_phone`, `branch_city` | Texto. El teléfono sale como `Tel.: <número>`. |

```json
{
  "template": "recibo_detallado",
  "company_name": "Mi Restaurante",
  "logo_url": "https://ejemplo.com/logo.png",
  "branch_name": "Casa Matriz",
  "branch_address": "Av. 6 de Agosto #120",
  "branch_phone": "70000001",
  "branch_city": "Trinidad",
  "sale_number": "001",
  "details": [ { "product": "Pollo económico", "quantity": 1, "total": 12 } ]
}
```

`recibo_detallado_comanda` imprime eso y después la `comanda`, con el mismo body.
⚠️ Una versión anterior a la 1.5.0, y PrintPOS Android, no conocen estas plantillas: imprimen recibo común + comanda.

---

#### `ticket` — Ticket de pedido simple

Ticket reducido con número de venta y mesa, sin items.

```json
{
    "template": "ticket",
    "company_name": "Mi Restaurante",
    "sale_number": "001",
    "sale_type": "Mesa",
    "table_number": 5
}
```

Opcionales: `table_number`.

---

#### `comanda` — Comanda de cocina

```json
{
    "template": "comanda",
    "sale_number": "001",
    "sale_type": "Mesa",
    "table_number": 5,
    "customer": "Juan Pérez",
    "observations": "Sin aceitunas",
    "font_size": 0,
    "employee": "Carlos",
    "details": [
        { "product": "Pollo económico",      "quantity": 1, "total": 12 },
        { "product": "Hamburguesa completa", "quantity": 2, "total": 24 }
    ]
}
```

Opcionales: `sale_type`, `table_number`, `customer`, `observations`, `font_size`, `employee`.

---

#### `ticket_comanda` — Ticket + comanda

Imprime primero el ticket simple y luego la comanda. Acepta los mismos campos que `comanda` más `company_name`.

```json
{
    "template": "ticket_comanda",
    "company_name": "Mi Restaurante",
    "sale_number": "001",
    "sale_type": "Mesa",
    "table_number": 5,
    "customer": "Juan Pérez",
    "observations": "Sin aceitunas",
    "employee": "Carlos",
    "details": [
        { "product": "Pollo económico", "quantity": 1, "total": 12 }
    ]
}
```

---

#### `recibo_tienda` — Recibo para tienda o farmacia

Recibo con precio unitario por ítem. Apto para comercios y farmacias.

```json
{
    "template": "recibo_tienda",
    "company_name": "Farmacia Central",
    "sale_number": "001",
    "customer": "Juan Pérez",
    "payment_type": "Efectivo",
    "discount": 1.00,
    "tax": 1.08,
    "font_size": 0,
    "employee": "Ana",
    "details": [
        { "product": "Paracetamol 500mg", "quantity": 2, "unit_price": 5.00, "total": 10.00 },
        { "product": "Ibuprofeno 400mg",  "quantity": 1, "unit_price": 3.50, "total": 3.50  }
    ]
}
```

Opcionales: `customer`, `payment_type`, `discount`, `tax`, `font_size`, `employee`, `title`, `footer`.

- `title`: reemplaza la palabra del encabezado (`Recibo`). Ej.: `"Proforma"` imprime `Proforma 001`.
- `footer`: reemplaza `Gracias por su compra!`. Varias líneas separadas por `\n` (ej. `"Válida hasta: 05/12/2026\nSin valor fiscal"`).

---

#### `cierre_caja` — Cierre de caja

Resumen de cierre con arqueo, inventario de productos, ventas por producto y cortes de billetes.

```json
{
    "template": "cierre_caja",
    "user": "Admin",
    "date": "15/05/2026",
    "opening_amount": 500.00,
    "income_amount": 1200.00,
    "expenses_amount": 150.00,
    "closed_amount": 1550.00,
    "real_amount": 1550.00,
    "missing_amount": 0.00,
    "surplus_amount": 0.00,
    "qr_amount": 200.00,
    "total_sales_amount": 1200.00,
    "products": [
        { "name": "Pollo económico",  "opening": 20, "closed": 10 },
        { "name": "Hamburguesa",      "opening": 15, "closed": 8  }
    ],
    "sales": [
        { "product": "Pollo económico",  "quantity": "10", "total": "120.00" },
        { "product": "Hamburguesa",       "quantity": "7",  "total": "84.00"  }
    ],
    "money": [
        { "amount": "Bs. 200", "quantity": "3" },
        { "amount": "Bs. 100", "quantity": "5" }
    ]
}
```

Opcionales: `products`, `sales`, `money`. Si se omiten, esas secciones no se imprimen.

En `money`, cada corte imprime su subtotal (`amount × quantity`) y al pie `TOTAL CORTES`. `amount` puede ser número (`200`), texto numérico (`"200.00"`) o con prefijo (`"Bs. 200"`).

---

#### `inventario` — Inventario

```json
{
    "template": "inventario",
    "user": "Admin",
    "branch": "Sucursal Central",
    "products": [
        { "name": "Paracetamol 500mg", "stock": 120 },
        { "name": "Ibuprofeno 400mg",  "stock": 45  }
    ]
}
```

Opcionales: `user`, `branch`.

---

#### Sin template / valor desconocido

Si `template` no se envía o no coincide, imprime recibo + comanda juntos. Equivalente a `recibo` seguido de `comanda`.

---

## Generar ejecutable
```bash
npm run make
```

---

## Problemas frecuentes

### Bug en escpos-usb `3.0.0-alpha.4`
Corregido con `patch-package` (`patches/escpos-usb+3.0.0-alpha.4.patch`), que se aplica solo en cada `npm install` (`postinstall`). Corrige `usb.on` → `usb.usb.on` (línea 52) y `usb.removeAllListeners` → `usb.usb.removeAllListeners` (línea 169). Sin la segunda, cada impresión por LibUSB dejaba un listener `detach` sin liberar y mostraba `Advertencia al cerrar impresora: usb.removeAllListeners is not a function`.

### Driver incompatible (modo LibUSB)
1. Descarga [Zadig](https://zadig.akeo.ie/).
2. Conecta la impresora USB.
3. Abre Zadig → **Options > List All Devices**.
4. Selecciona tu impresora.
5. En desplegable de controladores elige **libusb-win32** o **WinUSB**.
6. Clic en **Replace Driver**.

> Para evitar esto, usar modo `usb` + `usbMode: "windows"` que no requiere Zadig.

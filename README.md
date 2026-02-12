# Crypto Monitor

Plataforma de monitoreo de criptoactivos en tiempo real construida con Angular 17+, Signals, Web Workers y WebSockets.

## Características

- **Real-time WebSocket**: Conexión directa a Binance WebSocket API
- **Fallback Automático**: Sistema simulado si la conexión WebSocket falla
- **Web Workers**: Cálculos estadísticos en segundo plano (SMA, volatilidad)
- **Angular Signals**: Estado reactivo con mínimo overhead
- **Animaciones**: Efectos visuales en cambios de precio
- **Sistema de Alertas**: Configuración de umbrales personalizados
- **Responsive**: Diseño adaptativo móvil/tablet/desktop

## Tecnologías

- Angular 17+ (Standalone Components)
- TypeScript 5.9+
- SCSS
- Web Workers
- WebSocket API
- Signals (`signal`, `computed`)
- ChangeDetectionStrategy.OnPush

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

La aplicación estará disponible en `http://localhost:4200`

## Build

```bash
npm run build
```

## Estructura del Proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── crypto.service.ts       # Servicio WebSocket + fallback
│   │   └── models.ts                # Interfaces TypeScript
│   ├── features/
│   │   ├── dashboard/               # Componente smart principal
│   │   │   ├── dashboard.component.ts
│   │   │   ├── dashboard.component.html
│   │   │   └── dashboard.component.scss
│   │   └── components/
│   │       └── crypto-card/         # Componente presentacional
│   │           ├── crypto-card.component.ts
│   │           ├── crypto-card.component.html
│   │           └── crypto-card.component.scss
│   ├── shared/
│   │   └── directives/
│   │       └── highlight-change.directive.ts  # Animación de cambios
│   └── workers/
│       └── stats.worker.ts          # Cálculos estadísticos
├── global_styles.css                # Estilos globales y tema
└── main.ts                          # Bootstrap de la aplicación
```

## Cómo Funciona

### WebSocket con Fallback

El servicio `CryptoService` intenta conectarse al WebSocket de Binance:

```
wss://stream.binance.com:9443/ws
```

**Comportamiento:**

1. Intenta conexión WebSocket real
2. Si falla en 5 segundos → activa fallback simulado
3. El fallback genera precios realistas cada 1000ms
4. El usuario ve datos en tiempo real independientemente de la conexión

### Criptomonedas Monitoreadas

- **BTCUSDT** - Bitcoin
- **ETHUSDT** - Ethereum
- **BNBUSDT** - Binance Coin
- **SOLUSDT** - Solana
- **ADAUSDT** - Cardano
 - **DOGEUSDT** - Dogecoin

### Web Worker (Multithreading)

El Worker calcula en segundo plano:

- **SMA (Simple Moving Average)**: Promedio móvil de 20 períodos
- **Volatilidad**: Desviación estándar como porcentaje del precio medio

Esto evita bloquear el thread principal durante los cálculos.

### Sistema de Alertas

Cada tarjeta permite configurar un umbral de precio:

- Input numérico para definir el precio objetivo
- Cuando el precio cruza el umbral → borde dorado + sombra
- Visual feedback inmediato

### Directiva `appHighlightChange`

Detecta cambios en el precio y aplica:

- **Flash verde** si el precio sube
- **Flash rojo** si el precio baja
- Animación temporal de 600ms

## Arquitectura

### Smart vs Presentational Components

- **DashboardComponent** (Smart): Maneja lógica, Workers, estado global
- **CryptoCardComponent** (Presentational): Solo recibe datos y emite eventos

### Optimizaciones

- `ChangeDetectionStrategy.OnPush`
- `trackBy` en bucles
- Signals para reactividad eficiente
- Web Workers para cálculos pesados

## Tema Visual

Inspirado en Binance con colores oscuros:

- Fondo: `#1E2026`
- Tarjetas: `#2B3139`
- Acento: `#FCD535` (amarillo)
- Verde: `#0ECB81`
- Rojo: `#F6465D`

## Responsive Breakpoints

- **Desktop**: 3 columnas (≥1024px)
- **Tablet**: 2 columnas (768px - 1023px)
- **Móvil**: 1 columna (<768px)

## Navegadores Soportados

- Chrome (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Safari (últimas 2 versiones)
- Edge (últimas 2 versiones)

## Notas Técnicas

- Sin dependencias externas (NgRx, RxJS operators, etc.)
- Sin pruebas unitarias (proyecto mínimo viable)
- Web Worker compatible con Angular 17+ build system
- Fallback automático garantiza funcionalidad offline

## Licencia

MIT

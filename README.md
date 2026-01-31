# Basic Express + TypeScript Starter

Este proyecto configura una API mínima con Express y TypeScript.

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
npm install
```

## Comandos útiles

- `npm run dev`: ejecuta el servidor en modo desarrollo con recarga en caliente.
- `npm run build`: compila TypeScript y genera la salida en `dist/`.
- `npm start`: ejecuta el código compilado desde `dist/`.

## Estructura

```
.
├── package.json
├── tsconfig.json
├── src
│   ├── constants/
│   │   └── schedule-rules.ts
│   ├── controllers/
│   │   └── slots.controller.ts
│   ├── data/
│   │   └── reserved-slots.json
│   ├── errors/
│   │   └── errors.ts
│   ├── services/
│   │   └── slots.service.ts
│   └── index.ts
└── dist (generado tras la compilación)
```

## Almacenamiento en memoria

Para simplificar el desarrollo inicial, las reservas se mantienen en memoria a partir del archivo `src/data/reserved-slots.json`. Cualquier reserva creada durante la ejecución se conservará solo mientras el proceso del servidor permanezca activo.

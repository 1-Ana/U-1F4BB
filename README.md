# U-1F4BB
Repositorio Proyecto Modular

## Estructura prevista para el proyecto

```
U-1F4BB/
├── README.md                     # Qué es, stack, cómo levantarlo, integrantes
├── .gitignore                    # node_modules, .env, uploads, datos reales
├── .editorconfig
├── docker-compose.yml            # MongoDB replica set local (después)
│
├── database/                     # ← lo que necesitas YA para el documento
│   └── mongodb/
│       ├── README.md             # Orden de ejecución y versión del diccionario
│       ├── init/
│       │   └── 01_init_tutorudg_v0_3.js   # Tu TutorUDG_Inicializacion_MongoDB_v0_3.js
│       ├── validators/           # $jsonSchema por colección (si los separas)
│       ├── indexes/              # Índices por periodo, únicos, TTL de sesión
│       ├── seeds/                # SOLO datos sintéticos/anonimizados
│       └── migrations/           # Cambios de esquema versionados (v0.4, v1.0…)
│
├── backend/                      # Node.js · API REST · monolito modular
│   ├── package.json
│   ├── .env.example              # Variables SIN valores reales
│   ├── src/
│   │   ├── app.js                # Express: middlewares globales + rutas
│   │   ├── server.js             # Arranque HTTP
│   │   ├── config/               # env, db, gridfs, oauth, crypto keys
│   │   ├── shared/
│   │   │   ├── middlewares/      # auth, rbac, sessionTimeout, auditTrail, errorHandler
│   │   │   ├── crypto/           # AES-256-GCM (RF-15, RF-30)
│   │   │   ├── storage/          # GridFS + compensación de huérfanos
│   │   │   ├── errors/           # HttpError, códigos semánticos
│   │   │   └── utils/            # cálculo de semestre por ciclo/generación
│   │   └── modules/
│   │       ├── identity/         # Identidad y Acceso   [RF-26, RF-28, RF-29, RF-33]
│   │       ├── academic/         # Gestión Académica     [RF-01, RF-02]
│   │       ├── attendance/       # Actividades y Asist.  [RF-08, RF-11, RF-12]
│   │       ├── requests/         # Solicitudes Especial. [RF-13]
│   │       ├── referrals/        # Canalización          [RF-15, RF-30]
│   │       ├── documents/        # Informes/Constancias/Reportes [RF-16, RF-22–24, RF-31]
│   │       └── audit/            # Auditoría y Monitoreo [RF-32, RF-35, RF-36]
│   └── tests/
│       ├── integration/
│       └── fixtures/             # CSV SIIAU sintéticos
│
├── frontend/                     # React PWA
│   ├── package.json
│   ├── public/                   # manifest.json, íconos PWA
│   └── src/
│       ├── app/                  # router, providers, guards por rol
│       ├── features/             # mismos módulos que el backend
│       │   ├── identity/ academic/ attendance/ requests/
│       │   └── referrals/ documents/ audit/
│       ├── components/ui/        # Design system (desde Figma)
│       ├── services/api/         # Cliente HTTP
│       ├── hooks/
│       └── styles/               # tokens institucionales
│
└── docs/                         # Respaldo del documento final
    ├── 01-requisitos/            # ERS, HU, CU, tabla RF
    ├── 02-arquitectura/          # ADR, .drawio (clases, componentes, despliegue)
    ├── 03-datos/                 # Diccionario, modelo documental
    ├── 04-uiux/                  # Enlaces Figma, resultados de usabilidad
    └── 05-pruebas/               # Plan y evidencias
```

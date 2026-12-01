# U-1F4BB · TutorUDG

Plataforma web (PWA) para gestionar el Departamento de Tutorías de CUAltos (UDG): nómina SIIAU, asistencia, solicitudes de tutoría especializada, informes y constancias.

**Stack:** React PWA · Node.js (monolito modular MVC) · MongoDB 7 + GridFS · Google OIDC (@alumnos / @academicos.udg.mx)

**Equipo:** Ana Paula Barrón Torres · Carlos González Rodríguez · Cristhian Germán Ramírez Ruiz

## Estructura

```
U-1F4BB/
├── README.md
├── docker-compose.yml        # Pendiente: replica set local (DEP-10)
├── database/                 # Equivale a /sql
│   ├── README.md             # Cómo levantar MongoDB y ejecutar el script
│   ├── init/01_TutorUDG_Inicializacion_MongoDB_v0_4.js
│   ├── validators/  indexes/  seeds/  migrations/   # Reservadas (Sprint 1)
├── backend/                  # API Node.js (src/app.js, src/server.js)
├── frontend/                 # React PWA (public/, src/)
└── docs/
    ├── 01-requisitos/        # ERS v1.1, HU, CU, tabla RF
    ├── 02-arquitectura/      # Equivale a /uml: P04 y .drawio
    ├── 03-datos/             # Diccionario v0.4, modelo documental
    └── 04-uiux/              # Equivale a /figma-links: Figma, P06, usabilidad
```

## Cómo empezar

1. Levanta la base siguiendo `database/README.md`.
2. Lee el DDS (`docs/`) y el backlog del Sprint 1 (DDS §8.2).

Figma: https://www.figma.com/design/i9o5rKQzGV2z7HIDdD5fsb/TutorUDG---Google-System-Desing
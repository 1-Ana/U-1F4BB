# Base de datos de TutorUDG

TutorUDG usa **MongoDB 7** con GridFS (decisión DEC-03 del DDS). Por eso el esquema no es un `.sql`: es un script de `mongosh` que crea la base `tutorudg` con:

- 18 colecciones de negocio con validadores `$jsonSchema`;
- índices únicos y parciales;
- las 2 colecciones de GridFS (`archivos.files` y `archivos.chunks`);
- el rol `tutorudg_bitacora_append_only`, para que la bitácora solo admita inserciones (RF-32, RF-36).

## Contenido de la carpeta

| Ruta | Contenido |
|---|---|
| `init/01_TutorUDG_Inicializacion_MongoDB_v0_4.js` | Script de inicialización v0.4, alineado con la ERS v1.1 y el diccionario v0.4 |
| `validators/` | Reservada: validadores `$jsonSchema` separados por colección (Sprint 1) |
| `indexes/` | Reservada: índices por colección (Sprint 1) |
| `seeds/` | Reservada: solo datos sintéticos o anonimizados |
| `migrations/` | Reservada: cambios de esquema versionados |

| Dato | Valor |
|---|---|
| Base que crea | `tutorudg` |
| Resultado esperado | `{ database: 'tutorudg', businessCollections: 18, gridfsCollections: 2, status: 'INITIALIZED' }` |
| Última ejecución en limpio | 01/12/2026, 16:58 CST · MongoDB 7 en Podman (Fedora) |

> ⚠️ El script se detiene si la base ya tiene colecciones: solo corre sobre una base **vacía**. No lo ejecutes contra producción.
>
> `docker-compose.yml` todavía no está configurado. Por ahora se usa un MongoDB de nodo único, sin replica set ni transacciones (deuda DEP-10 del DDS).

Todos los comandos se ejecutan desde la **raíz del repositorio** (`U-1F4BB/`).

---

## Opción 1 · Linux (Fedora) con Podman — la que usó el equipo

MongoDB no publica paquetes para Fedora, así que se usa la imagen oficial en un contenedor. La imagen ya incluye `mongosh`.

### 1. Verificar Podman
```bash
podman --version
# si no está instalado:
sudo dnf install podman
```

### 2. Levantar MongoDB 7
```bash
podman run -d --name tutorudg-mongo -p 27017:27017 docker.io/library/mongo:7
podman ps            # tutorudg-mongo debe aparecer como "Up"
```

### 3. Copiar y ejecutar el script
```bash
podman cp database/init/01_TutorUDG_Inicializacion_MongoDB_v0_4.js tutorudg-mongo:/tmp/01_init.js
date
podman exec -it tutorudg-mongo mongosh "mongodb://localhost:27017/" --file /tmp/01_init.js
```

### 4. Verificar
```bash
podman exec -it tutorudg-mongo mongosh tutorudg --quiet --eval 'db.getCollectionNames().sort()'
```

Deben aparecer **20 colecciones**:

```
archivos.chunks, archivos.files, asignaciones_tutoria, bitacora_auditoria,
canalizaciones, catalogo_tutores_especializados, catalogos, constancias,
grupos, habilitaciones_concejal, importaciones_nomina, incidencias_importacion,
informes_finales, notificaciones_internas, roles_usuario, sesiones_tutoria,
sesiones_usuario, solicitudes_constancia, solicitudes_especializadas, usuarios
```

### Comandos útiles
```bash
podman stop tutorudg-mongo        # apagar
podman start tutorudg-mongo       # encender (conserva los datos)
podman exec -it tutorudg-mongo mongosh tutorudg --quiet --eval 'db.dropDatabase()'   # vaciar para repetir en limpio
podman rm -f tutorudg-mongo       # eliminar el contenedor y sus datos
```

---

## Opción 2 · Windows con Docker Desktop

1. Instala **Docker Desktop** desde https://www.docker.com/products/docker-desktop/ y ábrelo. Requiere WSL 2; el instalador lo configura.
2. En **PowerShell**, desde la raíz del repositorio:

```powershell
docker run -d --name tutorudg-mongo -p 27017:27017 mongo:7
docker ps
docker cp .\database\init\01_TutorUDG_Inicializacion_MongoDB_v0_4.js tutorudg-mongo:/tmp/01_init.js
Get-Date
docker exec -it tutorudg-mongo mongosh "mongodb://localhost:27017/" --file /tmp/01_init.js
docker exec -it tutorudg-mongo mongosh tutorudg --quiet --eval "db.getCollectionNames().sort()"
```

Para apagar, encender, vaciar o borrar, usa los comandos útiles de la opción 1 cambiando `podman` por `docker`.

---

## Opción 3 · Windows con instalación nativa

1. Instala **MongoDB Community Server 7.0** (`msi`) desde https://www.mongodb.com/try/download/community.
   - Elige la instalación **Complete**.
   - Deja marcada **Install MongoD as a Service**, para que arranque con Windows.
2. Instala **MongoDB Shell (`mongosh`)** desde https://www.mongodb.com/try/download/shell. El servidor ya no lo incluye.
3. En PowerShell, desde la raíz del repositorio:

```powershell
Get-Service MongoDB          # Status: Running
mongosh --version
Get-Date
mongosh "mongodb://localhost:27017/" --file .\database\init\01_TutorUDG_Inicializacion_MongoDB_v0_4.js
mongosh tutorudg --quiet --eval "db.getCollectionNames().sort()"
```

Si `mongosh` no se reconoce, reabre PowerShell o agrega su carpeta al `PATH`.

Para vaciar la base: `mongosh tutorudg --quiet --eval "db.dropDatabase()"`

---

## Evidencia para el DDS (§4.5)

Captura de la terminal donde se vean tres cosas:

- la fecha (`date` o `Get-Date`);
- `status: 'INITIALIZED'`;
- la lista de las 20 colecciones.

Atajos para la captura: en KDE, `Impr Pant` o `Meta + Shift + S`; en Windows, `Win + Shift + S`.

## Problemas comunes

| Mensaje | Causa | Solución |
|---|---|---|
| `Ya existen colecciones: ...` | La base `tutorudg` no está vacía | Ejecuta `db.dropDatabase()` y repite |
| Puerto 27017 en uso | Ya hay otro MongoDB corriendo | Usa `-p 27018:27017` y conéctate a `mongodb://localhost:27018/` |
| `AVISO: no se pudo crear el rol ...` | Faltan privilegios para administrar roles | No detiene el script; revisa la autenticación |
| `mongosh` no se reconoce (Windows) | No está en el `PATH` | Reabre PowerShell o agrega su carpeta al `PATH` |
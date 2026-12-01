"use strict";
// TutorUDG v0.4: alineado con ERS v1.1 (RF-14 Must, estudiantes con cuenta, constancias para tutor,
// tutor especializado y estudiante) y con el modelo de clases v1.1.
// Cambios respecto a v0.3: ver bloque "CAMBIOS v0.4" al final del archivo.
// Revisado estaticamente. Pendiente de ejecucion real en MongoDB.
// Inicializador para base nueva; no es una migracion. Solo define un rol de solo-adicion para la bitacora (RF-32/RF-36).
const database = db.getSiblingDB("tutorudg");
const schemas = {
  "usuarios": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "codigoUDG": {
        "bsonType": "string",
        "description": "Código UDG como cadena, identificador institucional.",
        "minLength": 1
      },
      "correoInstitucional": {
        "bsonType": "string",
        "description": "Correo institucional normalizado a minúsculas; no prueba identidad.",
        "pattern": "^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(alumnos|academicos)\\.udg\\.mx$"
      },
      "googleSub": {
        "bsonType": "string",
        "description": "Identificador de cuenta Google autenticada; omitir antes de vincular.",
        "minLength": 1
      },
      "nombre": {
        "bsonType": "object",
        "additionalProperties": false,
        "properties": {
          "primero": {
            "bsonType": "string",
            "description": "Primer nombre.",
            "minLength": 1
          },
          "segundo": {
            "anyOf": [
              {
                "bsonType": "string",
                "description": "Segundo nombre."
              },
              {
                "bsonType": "null"
              }
            ]
          },
          "apellidoPaterno": {
            "bsonType": "string",
            "description": "Apellido paterno.",
            "minLength": 1
          },
          "apellidoMaterno": {
            "anyOf": [
              {
                "bsonType": "string",
                "description": "Apellido materno."
              },
              {
                "bsonType": "null"
              }
            ]
          }
        },
        "required": [
          "primero",
          "apellidoPaterno"
        ]
      },
      "perfiles": {
        "bsonType": "object",
        "additionalProperties": false,
        "properties": {
          "estudiante": {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "carreraClave": {
                "bsonType": "string",
                "description": "Clave del catálogo de carreras.",
                "minLength": 1
              },
              "cicloIngreso": {
                "bsonType": "string",
                "description": "Ciclo escolar AAAA[A|B].",
                "pattern": "^[0-9]{4}[AB]$"
              },
              "grupoActualId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Grupo actual del estudiante: grupos._id."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "estatusAcademico": {
                "anyOf": [
                  {
                    "bsonType": "string",
                    "description": "Situación académica del estudiante."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              }
            },
            "required": [
              "carreraClave",
              "cicloIngreso"
            ]
          },
          "academico": {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "noEmpleado": {
                "bsonType": "string",
                "description": "Identificador institucional del empleado; no es una cantidad.",
                "minLength": 1
              },
              "departamentoClave": {
                "bsonType": "string",
                "description": "Clave del catálogo de departamentos.",
                "minLength": 1
              },
              "cubiculo": {
                "anyOf": [
                  {
                    "bsonType": "string",
                    "description": "Ubicación del cubículo."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              }
            },
            "required": [
              "noEmpleado",
              "departamentoClave"
            ]
          }
        },
        "minProperties": 1
      },
      "activo": {
        "bsonType": "bool",
        "description": "Cuenta habilitada para operar."
      },
      "fechaAlta": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      }
    },
    "required": [
      "correoInstitucional",
      "nombre",
      "perfiles",
      "activo",
      "fechaAlta",
      "schemaVersion"
    ],
    "anyOf": [
      {
        "required": [
          "codigoUDG"
        ]
      },
      {
        "properties": {
          "perfiles": {
            "not": {
              "required": [
                "estudiante"
              ]
            }
          }
        }
      }
    ]
  },
  "roles_usuario": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "usuarioId": {
        "bsonType": "objectId",
        "description": "Titular del rol: usuarios._id."
      },
      "tipo": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "JEFE_DEPARTAMENTO",
          "ENCARGADA_TUTORIAS",
          "TUTOR_GRUPO",
          "TUTOR_ESPECIALIZADO",
          "ESPECIALISTA_CANALIZACION",
          "ADMINISTRADOR_SISTEMA",
          "ESTUDIANTE_REGULAR"
        ]
      },
      "departamentoClave": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Ámbito departamental del rol, cuando aplique.",
            "minLength": 1
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "fechaInicio": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaFin": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "otorgadoPorId": {
        "bsonType": "objectId",
        "description": "Usuario otorgante; obligatorio en el script, resolver alta inicial."
      }
    },
    "required": [
      "usuarioId",
      "tipo",
      "fechaInicio",
      "otorgadoPorId",
      "schemaVersion"
    ]
  },
  "habilitaciones_concejal": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "estudianteId": {
        "bsonType": "objectId",
        "description": "Usuario con perfil estudiante habilitado como concejal."
      },
      "asignacionId": {
        "bsonType": "objectId",
        "description": "Asignación que otorga la habilitación."
      },
      "fechaInicio": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaFin": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "activa": {
        "bsonType": "bool",
        "description": "Indicador lógico."
      }
    },
    "required": [
      "estudianteId",
      "asignacionId",
      "fechaInicio",
      "activa",
      "schemaVersion"
    ]
  },
  "sesiones_usuario": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "usuarioId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "tokenHash": {
        "bsonType": "string",
        "description": "Hash SHA-256 hexadecimal en minúsculas.",
        "pattern": "^[a-f0-9]{64}$"
      },
      "fechaInicio": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "ultimaActividad": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "expiraEn": {
        "bsonType": "date",
        "description": "Expiración que el backend debe comprobar en cada solicitud."
      },
      "fechaCierre": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "motivoCierre": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Causa del cierre de acceso."
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "usuarioId",
      "tokenHash",
      "fechaInicio",
      "ultimaActividad",
      "expiraEn",
      "schemaVersion"
    ]
  },
  "grupos": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "carreraClave": {
        "bsonType": "string",
        "description": "Clave del catálogo de carreras.",
        "minLength": 1
      },
      "generacion": {
        "bsonType": "string",
        "description": "Ciclo escolar AAAA[A|B].",
        "pattern": "^[0-9]{4}[AB]$"
      },
      "cicloIngreso": {
        "bsonType": "string",
        "description": "Ciclo escolar AAAA[A|B].",
        "pattern": "^[0-9]{4}[AB]$"
      },
      "seccion": {
        "bsonType": "string",
        "description": "Sección de la generación.",
        "minLength": 1
      },
      "activo": {
        "bsonType": "bool",
        "description": "Indicador lógico."
      }
    },
    "required": [
      "carreraClave",
      "generacion",
      "cicloIngreso",
      "seccion",
      "activo",
      "schemaVersion"
    ]
  },
  "asignaciones_tutoria": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "grupoId": {
        "bsonType": "objectId",
        "description": "Grupo asignado: grupos._id."
      },
      "tutorId": {
        "bsonType": "objectId",
        "description": "Usuario tutor con perfil académico y rol vigente."
      },
      "fechaInicio": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaFin": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "VIGENTE",
          "FINALIZADA"
        ]
      },
      "registradaPorId": {
        "bsonType": "objectId",
        "description": "Autor del registro: usuarios._id."
      },
      "fechaRegistro": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "motivoFinalizacion": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Motivo del cierre de asignación."
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "grupoId",
      "tutorId",
      "fechaInicio",
      "estado",
      "registradaPorId",
      "fechaRegistro",
      "schemaVersion"
    ]
  },
  "importaciones_nomina": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "grupoId": {
        "bsonType": "objectId",
        "description": "Grupo destino de la nómina."
      },
      "nombreArchivo": {
        "bsonType": "string",
        "description": "Nombre del CSV original.",
        "minLength": 1
      },
      "archivoId": {
        "bsonType": "objectId",
        "description": "CSV original en archivos.files._id; opcional."
      },
      "hashArchivo": {
        "bsonType": "string",
        "description": "Hash SHA-256 hexadecimal en minúsculas.",
        "pattern": "^[a-f0-9]{64}$"
      },
      "fechaImportacion": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "realizadaPorId": {
        "bsonType": "objectId",
        "description": "Usuario que ejecutó la importación."
      },
      "totalFilas": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Cantidad entera no negativa.",
        "minimum": 0
      },
      "filasImportadas": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Cantidad entera no negativa.",
        "minimum": 0
      },
      "filasRechazadas": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Cantidad entera no negativa.",
        "minimum": 0
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "PROCESADA",
          "PROCESADA_CON_INCIDENCIAS",
          "RECHAZADA"
        ]
      }
    },
    "required": [
      "grupoId",
      "nombreArchivo",
      "hashArchivo",
      "fechaImportacion",
      "realizadaPorId",
      "totalFilas",
      "filasImportadas",
      "filasRechazadas",
      "estado",
      "schemaVersion"
    ]
  },
  "incidencias_importacion": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "importacionId": {
        "bsonType": "objectId",
        "description": "Importación a la que pertenece la incidencia."
      },
      "numeroFila": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Número de fila problemática; no es clave primaria.",
        "minimum": 1
      },
      "codigoLeido": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Código original leído, si pudo recuperarse."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "motivo": {
        "bsonType": "string",
        "description": "Causa concreta del rechazo o incidencia.",
        "minLength": 1
      }
    },
    "required": [
      "importacionId",
      "numeroFila",
      "motivo",
      "schemaVersion"
    ]
  },
  "sesiones_tutoria": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "asignacionId": {
        "bsonType": "objectId",
        "description": "Asignación de tutoría de la sesión."
      },
      "periodo": {
        "bsonType": "string",
        "description": "Ciclo escolar AAAA[A|B].",
        "pattern": "^[0-9]{4}[AB]$"
      },
      "numero": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Consecutivo por asignación y periodo.",
        "minimum": 1
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "PLANEADA",
          "REALIZADA",
          "CANCELADA"
        ]
      },
      "fechaPlaneada": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaRealizacion": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "modalidad": {
        "bsonType": "string",
        "description": "Modalidad; el script no restringe enumeración.",
        "minLength": 1
      },
      "tema": {
        "bsonType": "string",
        "description": "Tema de la actividad tutorial.",
        "minLength": 1
      },
      "objetivo": {
        "bsonType": "string",
        "description": "Objetivo de la sesión.",
        "minLength": 1
      },
      "estudiantesEsperados": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Cantidad entera no negativa.",
        "minimum": 0
      },
      "actividadesPlaneadas": {
        "bsonType": "string",
        "description": "Actividades previstas.",
        "minLength": 1
      },
      "actividadesRealizadas": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Actividades efectivamente realizadas."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "observaciones": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Observaciones de la sesión."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "listaAsistencia": {
        "anyOf": [
          {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "idLista": {
                "bsonType": "objectId",
                "description": "Identificador embebido de lista; sin índice propio."
              },
              "fechaGeneracion": {
                "bsonType": "date",
                "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
              },
              "renglonesPorHoja": {
                "bsonType": "int",
                "description": "Renglones del formato oficial.",
                "enum": [
                  40
                ]
              },
              "totalHojas": {
                "bsonType": [
                  "int",
                  "long"
                ],
                "description": "Cantidad entera positiva.",
                "minimum": 1
              },
              "plantillaArchivoId": {
                "bsonType": "objectId",
                "description": "Referencia al PDF de plantilla en archivos.files._id."
              },
              "escaneoArchivoId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Referencia al escaneo firmado en archivos.files._id."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "tipoArchivoEscaneo": {
                "anyOf": [
                  {
                    "bsonType": "string",
                    "description": "Valor controlado.",
                    "enum": [
                      "application/pdf",
                      "image/jpeg"
                    ]
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "tamanoEscaneoBytes": {
                "anyOf": [
                  {
                    "bsonType": [
                      "int",
                      "long"
                    ],
                    "description": "Tamaño del escaneo; convención decimal del script, pendiente de ratificar.",
                    "minimum": 1,
                    "maximum": 9999999
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "registros": {
                "bsonType": "array",
                "items": {
                  "bsonType": "object",
                  "additionalProperties": false,
                  "properties": {
                    "estudianteId": {
                      "bsonType": "objectId",
                      "description": "Referencia a usuarios._id; requiere perfil estudiante."
                    },
                    "codigoUDGSnapshot": {
                      "bsonType": "string",
                      "description": "Código conservado al emitir la lista; no se sincroniza automáticamente.",
                      "minLength": 1
                    },
                    "nombreSnapshot": {
                      "bsonType": "string",
                      "description": "Nombre conservado al emitir la lista; no se sincroniza automáticamente.",
                      "minLength": 1
                    },
                    "asistio": {
                      "bsonType": "bool",
                      "description": "Indica asistencia a la sesión."
                    },
                    "fechaMarcado": {
                      "anyOf": [
                        {
                          "bsonType": "date",
                          "description": "Momento de marcado de asistencia."
                        },
                        {
                          "bsonType": "null"
                        }
                      ]
                    }
                  },
                  "required": [
                    "estudianteId",
                    "codigoUDGSnapshot",
                    "nombreSnapshot",
                    "asistio"
                  ]
                },
                "minItems": 0
              }
            },
            "required": [
              "idLista",
              "fechaGeneracion",
              "renglonesPorHoja",
              "totalHojas",
              "plantillaArchivoId",
              "registros"
            ]
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "evidencias": {
        "bsonType": "array",
        "items": {
          "bsonType": "object",
          "additionalProperties": false,
          "properties": {
            "idEvidencia": {
              "bsonType": "objectId",
              "description": "Identificador de evidencia embebida."
            },
            "tipo": {
              "bsonType": "string",
              "description": "Valor controlado.",
              "enum": [
                "ARCHIVO",
                "ENLACE"
              ]
            },
            "archivoId": {
              "bsonType": "objectId",
              "description": "Referencia a archivos.files._id, solo para ARCHIVO."
            },
            "url": {
              "bsonType": "string",
              "description": "Enlace HTTPS, solo para ENLACE.",
              "pattern": "^https://"
            },
            "descripcion": {
              "bsonType": "string",
              "description": "Descripción de la evidencia."
            },
            "subidaPorId": {
              "bsonType": "objectId",
              "description": "Autor de la carga: usuarios._id."
            },
            "fechaAlta": {
              "bsonType": "date",
              "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
            }
          },
          "required": [
            "idEvidencia",
            "tipo",
            "subidaPorId",
            "fechaAlta"
          ],
          "oneOf": [
            {
              "properties": {
                "tipo": {
                  "enum": [
                    "ARCHIVO"
                  ]
                }
              },
              "required": [
                "archivoId"
              ],
              "not": {
                "required": [
                  "url"
                ]
              }
            },
            {
              "properties": {
                "tipo": {
                  "enum": [
                    "ENLACE"
                  ]
                }
              },
              "required": [
                "url"
              ],
              "not": {
                "required": [
                  "archivoId"
                ]
              }
            }
          ]
        },
        "minItems": 0,
        "maxItems": 100
      },
      "solicitudEspecializadaId": {
        "bsonType": "objectId",
        "description": "Solicitud que origina la sesión, si existe."
      },
      "informeId": {
        "bsonType": "objectId",
        "description": "Informe que consolida la sesión, si existe."
      }
    },
    "required": [
      "asignacionId",
      "periodo",
      "numero",
      "estado",
      "fechaPlaneada",
      "modalidad",
      "tema",
      "objetivo",
      "estudiantesEsperados",
      "actividadesPlaneadas",
      "schemaVersion"
    ]
  },
  "solicitudes_especializadas": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "asignacionId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "solicitadaPorId": {
        "bsonType": "objectId",
        "description": "Autor real; autorización según tutor o concejal."
      },
      "habilitacionConcejalId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Habilitación cuando solicita un concejal."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "tutorEspecializadoId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Académico especializado asignado."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "periodo": {
        "bsonType": "string",
        "description": "Ciclo escolar AAAA[A|B].",
        "pattern": "^[0-9]{4}[AB]$"
      },
      "materia": {
        "bsonType": "string",
        "description": "Materia o unidad de aprendizaje para la que se solicita la tutoría; se usa para consultar el catálogo especializado (RF-13, RF-37).",
        "minLength": 1
      },
      "tipoTutoria": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "DIDACTICA",
          "PEDAGOGICA",
          "DISCIPLINAR",
          "OTRA"
        ]
      },
      "tipoOtro": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "tema": {
        "bsonType": "string",
        "description": "Tema solicitado.",
        "minLength": 1
      },
      "objetivo": {
        "bsonType": "string",
        "description": "Objetivo de la solicitud.",
        "minLength": 1
      },
      "asesorPropuesto": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Asesor sugerido."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "cargaHoraria": {
        "bsonType": "decimal",
        "description": "Horas expresadas como Decimal128; no usar double.",
        "minimum": 0
      },
      "horarioPropuesto": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "lugarPropuesto": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "telefonoContacto": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Contacto de la solicitud, no teléfono clínico del estudiante."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "recursosRequeridos": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "numEstudiantes": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Cantidad entera positiva.",
        "minimum": 1
      },
      "nivelUrgencia": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "ALTO",
          "MEDIO",
          "BAJO"
        ]
      },
      "fechaSolicitud": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "PENDIENTE",
          "CONFIRMADA",
          "RECHAZADA",
          "CANCELADA"
        ]
      },
      "horarioConfirmado": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Día y hora confirmados al seleccionar tutor (RF-14); obligatorio si estado = CONFIRMADA."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "decididaPorId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Tutor responsable que confirmó o rechazó: usuarios._id."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "fechaDecision": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "motivoDecision": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "asignacionId",
      "solicitadaPorId",
      "periodo",
      "materia",
      "tipoTutoria",
      "tema",
      "objetivo",
      "cargaHoraria",
      "horarioPropuesto",
      "numEstudiantes",
      "nivelUrgencia",
      "fechaSolicitud",
      "estado",
      "schemaVersion"
    ],
    "anyOf": [
      {
        "properties": {
          "estado": {
            "enum": [
              "PENDIENTE",
              "RECHAZADA",
              "CANCELADA"
            ]
          }
        }
      },
      {
        "properties": {
          "estado": {
            "enum": [
              "CONFIRMADA"
            ]
          },
          "tutorEspecializadoId": {
            "bsonType": "objectId"
          },
          "horarioConfirmado": {
            "bsonType": "date"
          },
          "decididaPorId": {
            "bsonType": "objectId"
          }
        },
        "required": [
          "tutorEspecializadoId",
          "horarioConfirmado",
          "decididaPorId"
        ]
      }
    ]
  },
  "canalizaciones": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "estudianteId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "asignacionId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "registradaPorId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "especialistaId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Referencia lógica; comprobar existencia en backend."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "numeroControl": {
        "bsonType": "string",
        "description": "Folio asignado por el área; único cuando existe.",
        "minLength": 1
      },
      "areas": {
        "bsonType": "array",
        "items": {
          "bsonType": "string",
          "description": "Valor controlado.",
          "enum": [
            "PSICOLOGICA",
            "MEDICA",
            "NUTRICION",
            "ODONTOLOGICA",
            "APOYO_ECONOMICO",
            "OTRA"
          ]
        },
        "minItems": 1,
        "uniqueItems": true
      },
      "detectadaPor": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "TUTOR",
          "ESTUDIANTE",
          "TERCERO"
        ]
      },
      "datosConfidenciales": {
        "bsonType": "object",
        "additionalProperties": false,
        "properties": {
          "algoritmo": {
            "bsonType": "string",
            "description": "Valor controlado.",
            "enum": [
              "AES-256-GCM"
            ]
          },
          "keyId": {
            "bsonType": "string",
            "description": "Identificador de clave externa; nunca almacenar la clave secreta aquí.",
            "minLength": 1
          },
          "iv": {
            "bsonType": "binData",
            "description": "Vector de inicialización; validar tamaño y unicidad criptográfica en backend."
          },
          "ciphertext": {
            "bsonType": "binData",
            "description": "Contenido confidencial cifrado; el esquema no verifica cifrado real."
          },
          "authTag": {
            "bsonType": "binData",
            "description": "Etiqueta de autenticación; validar tamaño en backend."
          }
        },
        "required": [
          "algoritmo",
          "keyId",
          "iv",
          "ciphertext",
          "authTag"
        ]
      },
      "fechaEnvio": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaPrimeraCita": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "ENVIADA",
          "RECIBIDA",
          "ATENDIDA",
          "CERRADA"
        ]
      }
    },
    "required": [
      "estudianteId",
      "asignacionId",
      "registradaPorId",
      "areas",
      "detectadaPor",
      "datosConfidenciales",
      "fechaEnvio",
      "estado",
      "schemaVersion"
    ]
  },
  "informes_finales": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "asignacionId": {
        "bsonType": "objectId",
        "description": "Referencia lógica; comprobar existencia en backend."
      },
      "periodo": {
        "bsonType": "string",
        "description": "Ciclo escolar AAAA[A|B].",
        "pattern": "^[0-9]{4}[AB]$"
      },
      "tutoresIds": {
        "bsonType": "array",
        "items": {
          "bsonType": "objectId",
          "description": "Autor académico del informe: usuarios._id."
        },
        "minItems": 1,
        "uniqueItems": true
      },
      "fechaCreacion": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "objetivoSemestre": {
        "bsonType": "string",
        "description": "Objetivo del periodo.",
        "minLength": 1
      },
      "compromisosTutores": {
        "bsonType": "string",
        "description": "Responsabilidades de los tutores.",
        "minLength": 1
      },
      "compromisosTutorados": {
        "bsonType": "string",
        "description": "Responsabilidades de los tutorados.",
        "minLength": 1
      },
      "observacionesGenerales": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "resumenActividades": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "beneficiosEstudiantes": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "observacionesBitacora": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Texto."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "totalHoras": {
        "anyOf": [
          {
            "bsonType": "decimal",
            "description": "Horas expresadas como Decimal128; no usar double.",
            "minimum": 0
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "fechaEntrega": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "BORRADOR",
          "ENTREGADO",
          "VALIDADO",
          "DEVUELTO"
        ]
      },
      "voBoResponsable": {
        "anyOf": [
          {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "usuarioId": {
                "bsonType": "objectId",
                "description": "Usuario que autoriza; verificar rol y ámbito."
              },
              "fecha": {
                "bsonType": "date",
                "description": "Fecha y hora de autorización."
              }
            },
            "required": [
              "usuarioId",
              "fecha"
            ]
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "voBoJefe": {
        "anyOf": [
          {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "usuarioId": {
                "bsonType": "objectId",
                "description": "Usuario que autoriza; verificar rol y ámbito."
              },
              "fecha": {
                "bsonType": "date",
                "description": "Fecha y hora de autorización."
              }
            },
            "required": [
              "usuarioId",
              "fecha"
            ]
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "documento": {
        "anyOf": [
          {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "archivoId": {
                "bsonType": "objectId",
                "description": "Documento principal en archivos.files._id."
              },
              "hashSha256": {
                "bsonType": "string",
                "description": "Hash SHA-256 hexadecimal en minúsculas.",
                "pattern": "^[a-f0-9]{64}$"
              },
              "selloTiempoArchivoId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Archivo de evidencia de sellado; no sustituye el servicio de conservación."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "firmaArchivoId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Archivo de evidencia de firma, cuando aplique."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              }
            },
            "required": [
              "archivoId",
              "hashSha256"
            ]
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "asignacionId",
      "periodo",
      "tutoresIds",
      "fechaCreacion",
      "objetivoSemestre",
      "compromisosTutores",
      "compromisosTutorados",
      "estado",
      "schemaVersion"
    ]
  },
  "constancias": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "informeId": {
        "bsonType": "objectId",
        "description": "Informe habilitante: informes_finales._id."
      },
      "beneficiarioId": {
        "bsonType": "objectId",
        "description": "Beneficiario: tutor de grupo, tutor especializado o estudiante regular (usuarios._id)."
      },
      "folio": {
        "bsonType": "string",
        "description": "Folio único de constancia.",
        "minLength": 1
      },
      "tipo": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "TUTOR_GRUPO",
          "TUTOR_ESPECIALIZADO",
          "ESTUDIANTE"
        ]
      },
      "solicitudConstanciaId": {
        "bsonType": "objectId",
        "description": "Solicitud del estudiante que origina la constancia (solicitudes_constancia._id); solo tipo ESTUDIANTE."
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "BLOQUEADA",
          "EMITIDA",
          "ANULADA"
        ]
      },
      "fechaEmision": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "tokenVerificacion": {
        "bsonType": "string",
        "description": "Token público opaco para URL/QR; generar de forma segura.",
        "minLength": 1
      },
      "documento": {
        "anyOf": [
          {
            "bsonType": "object",
            "additionalProperties": false,
            "properties": {
              "archivoId": {
                "bsonType": "objectId",
                "description": "Documento principal en archivos.files._id."
              },
              "hashSha256": {
                "bsonType": "string",
                "description": "Hash SHA-256 hexadecimal en minúsculas.",
                "pattern": "^[a-f0-9]{64}$"
              },
              "selloTiempoArchivoId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Archivo de evidencia de sellado; no sustituye el servicio de conservación."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              },
              "firmaArchivoId": {
                "anyOf": [
                  {
                    "bsonType": "objectId",
                    "description": "Archivo de evidencia de firma, cuando aplique."
                  },
                  {
                    "bsonType": "null"
                  }
                ]
              }
            },
            "required": [
              "archivoId",
              "hashSha256"
            ]
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "informeId",
      "beneficiarioId",
      "folio",
      "tipo",
      "estado",
      "tokenVerificacion",
      "schemaVersion"
    ],
    "anyOf": [
      {
        "properties": {
          "estado": {
            "enum": [
              "BLOQUEADA",
              "ANULADA"
            ]
          }
        }
      },
      {
        "properties": {
          "estado": {
            "enum": [
              "EMITIDA"
            ]
          },
          "fechaEmision": {
            "bsonType": "date"
          },
          "documento": {
            "bsonType": "object",
            "required": [
              "archivoId",
              "hashSha256",
              "selloTiempoArchivoId"
            ],
            "properties": {
              "selloTiempoArchivoId": {
                "bsonType": "objectId"
              }
            }
          }
        },
        "required": [
          "fechaEmision",
          "documento"
        ]
      }
    ]
  },
  "bitacora_auditoria": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "actorId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Actor; nulo u omitido para evento de sistema."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "fechaHora": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "accion": {
        "bsonType": "string",
        "description": "Acción auditada.",
        "minLength": 1
      },
      "entidadAfectada": {
        "bsonType": "string",
        "description": "Tipo de entidad afectada.",
        "minLength": 1
      },
      "recursoId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Referencia polimórfica según entidadAfectada."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "resultado": {
        "bsonType": "string",
        "description": "Resultado; el script no restringe enumeración.",
        "minLength": 1
      },
      "ipOrigen": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "IP de origen; IPv4 o IPv6."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "correlacionId": {
        "bsonType": "string",
        "description": "Identificador de correlación del proceso.",
        "minLength": 1
      },
      "hashEventoAnterior": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Hash SHA-256 hexadecimal en minúsculas.",
            "pattern": "^[a-f0-9]{64}$"
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "hashEvento": {
        "bsonType": "string",
        "description": "Hash SHA-256 hexadecimal en minúsculas.",
        "pattern": "^[a-f0-9]{64}$"
      }
    },
    "required": [
      "fechaHora",
      "accion",
      "entidadAfectada",
      "resultado",
      "correlacionId",
      "hashEvento",
      "schemaVersion"
    ]
  },
  "catalogos": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "tipo": {
        "bsonType": "string",
        "description": "Familia de catálogo, por ejemplo CARRERA o DEPARTAMENTO.",
        "minLength": 1
      },
      "clave": {
        "bsonType": "string",
        "description": "Clave estable dentro de la familia.",
        "minLength": 1
      },
      "nombre": {
        "bsonType": "string",
        "description": "Nombre mostrado al usuario.",
        "minLength": 1
      },
      "activo": {
        "bsonType": "bool",
        "description": "Indicador lógico."
      },
      "orden": {
        "bsonType": [
          "int",
          "long"
        ],
        "description": "Orden de presentación.",
        "minimum": 0
      }
    },
    "required": [
      "tipo",
      "clave",
      "nombre",
      "activo",
      "schemaVersion"
    ]
  },
  "solicitudes_constancia": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "estudianteId": {
        "bsonType": "objectId",
        "description": "Estudiante solicitante: usuarios._id con perfil estudiante."
      },
      "informeId": {
        "bsonType": "objectId",
        "description": "Informe final validado que habilita la constancia (RF-31): informes_finales._id."
      },
      "sesionesIds": {
        "bsonType": "array",
        "description": "Sesiones a las que el estudiante asistió: sesiones_tutoria._id.",
        "items": {
          "bsonType": "objectId"
        },
        "minItems": 1,
        "uniqueItems": true
      },
      "fechaSolicitud": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "estado": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "PENDIENTE",
          "APROBADA",
          "RECHAZADA",
          "EMITIDA"
        ]
      },
      "resueltaPorId": {
        "anyOf": [
          {
            "bsonType": "objectId",
            "description": "Tutor o Encargada que resolvió: usuarios._id."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "fechaResolucion": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "motivoResolucion": {
        "anyOf": [
          {
            "bsonType": "string",
            "description": "Motivo, obligatorio al rechazar."
          },
          {
            "bsonType": "null"
          }
        ]
      },
      "constanciaId": {
        "bsonType": "objectId",
        "description": "Constancia emitida a partir de la solicitud: constancias._id."
      }
    },
    "required": [
      "estudianteId",
      "informeId",
      "sesionesIds",
      "fechaSolicitud",
      "estado",
      "schemaVersion"
    ]
  },
  "catalogo_tutores_especializados": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "personalAcademicoId": {
        "bsonType": "objectId",
        "description": "Académico del catálogo: usuarios._id con perfil académico y rol TUTOR_ESPECIALIZADO vigente."
      },
      "materias": {
        "bsonType": "array",
        "description": "Materias o temas que atiende.",
        "items": {
          "bsonType": "string",
          "minLength": 1
        },
        "minItems": 1,
        "uniqueItems": true
      },
      "tiposTutoria": {
        "bsonType": "array",
        "items": {
          "bsonType": "string",
          "description": "Valor controlado.",
          "enum": [
            "DIDACTICA",
            "PEDAGOGICA",
            "DISCIPLINAR",
            "OTRA"
          ]
        },
        "minItems": 1,
        "uniqueItems": true
      },
      "disponibilidad": {
        "bsonType": "array",
        "description": "Franjas semanales disponibles (RF-37).",
        "items": {
          "bsonType": "object",
          "additionalProperties": false,
          "properties": {
            "diaSemana": {
              "bsonType": "int",
              "description": "1 = lunes ... 7 = domingo.",
              "minimum": 1,
              "maximum": 7
            },
            "horaInicio": {
              "bsonType": "string",
              "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9]$"
            },
            "horaFin": {
              "bsonType": "string",
              "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9]$"
            }
          },
          "required": [
            "diaSemana",
            "horaInicio",
            "horaFin"
          ]
        },
        "minItems": 1
      },
      "activo": {
        "bsonType": "bool",
        "description": "Indicador lógico."
      },
      "fechaActualizacion": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      }
    },
    "required": [
      "personalAcademicoId",
      "materias",
      "disponibilidad",
      "activo",
      "fechaActualizacion",
      "schemaVersion"
    ]
  },
  "notificaciones_internas": {
    "bsonType": "object",
    "additionalProperties": false,
    "properties": {
      "_id": {
        "bsonType": "objectId",
        "description": "Identificador del documento; generado por MongoDB si se omite al insertar."
      },
      "schemaVersion": {
        "bsonType": "int",
        "description": "Versión del esquema documental.",
        "enum": [
          1
        ]
      },
      "destinatarioId": {
        "bsonType": "objectId",
        "description": "Usuario que recibe el aviso (RF-38, Encargada de Tutorías): usuarios._id."
      },
      "tipo": {
        "bsonType": "string",
        "description": "Valor controlado.",
        "enum": [
          "TUTORIA_ESPECIALIZADA_CONFIRMADA"
        ]
      },
      "entidadRelacionada": {
        "bsonType": "string",
        "description": "Colección del recurso relacionado.",
        "enum": [
          "solicitudes_especializadas"
        ]
      },
      "recursoId": {
        "bsonType": "objectId",
        "description": "Recurso relacionado, según entidadRelacionada."
      },
      "leida": {
        "bsonType": "bool",
        "description": "Indicador lógico."
      },
      "fechaCreacion": {
        "bsonType": "date",
        "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
      },
      "fechaLectura": {
        "anyOf": [
          {
            "bsonType": "date",
            "description": "Fecha y hora almacenada como BSON Date; presentación en zona local."
          },
          {
            "bsonType": "null"
          }
        ]
      }
    },
    "required": [
      "destinatarioId",
      "tipo",
      "entidadRelacionada",
      "recursoId",
      "leida",
      "fechaCreacion",
      "schemaVersion"
    ]
  }
};
const names = [...Object.keys(schemas), "archivos.files", "archivos.chunks"];
const existing = database.getCollectionNames();
const conflicts = names.filter(n => existing.includes(n));
if (conflicts.length) throw new Error("Ya existen colecciones: " + conflicts.join(", ") + ". Usar migraciones.");
for (const [name, schema] of Object.entries(schemas)) {
  database.createCollection(name, {validator: {$jsonSchema: schema}, validationLevel: "strict", validationAction: "error"});
}
database.createCollection("archivos.files");
database.createCollection("archivos.chunks");
database.getCollection("usuarios").createIndex({"correoInstitucional": 1}, {"unique": true});
database.getCollection("usuarios").createIndex({"codigoUDG": 1}, {"unique": true, "partialFilterExpression": {"codigoUDG": {"$type": "string"}}});
database.getCollection("usuarios").createIndex({"googleSub": 1}, {"unique": true, "partialFilterExpression": {"googleSub": {"$type": "string"}}});
database.getCollection("usuarios").createIndex({"perfiles.academico.noEmpleado": 1}, {"unique": true, "partialFilterExpression": {"perfiles.academico.noEmpleado": {"$type": "string"}}});
database.getCollection("usuarios").createIndex({"perfiles.estudiante.grupoActualId": 1, "activo": 1}, {});
database.getCollection("roles_usuario").createIndex({"usuarioId": 1, "tipo": 1, "fechaFin": 1}, {});
database.getCollection("habilitaciones_concejal").createIndex({"asignacionId": 1}, {"unique": true, "partialFilterExpression": {"activa": true}});
database.getCollection("sesiones_usuario").createIndex({"tokenHash": 1}, {"unique": true});
database.getCollection("sesiones_usuario").createIndex({"usuarioId": 1, "fechaCierre": 1}, {});
database.getCollection("sesiones_usuario").createIndex({"expiraEn": 1}, {});
database.getCollection("grupos").createIndex({"carreraClave": 1, "cicloIngreso": 1, "seccion": 1}, {"unique": true});
database.getCollection("asignaciones_tutoria").createIndex({"grupoId": 1}, {"unique": true, "partialFilterExpression": {"estado": "VIGENTE"}});
database.getCollection("asignaciones_tutoria").createIndex({"tutorId": 1, "estado": 1}, {});
database.getCollection("importaciones_nomina").createIndex({"grupoId": 1, "fechaImportacion": -1}, {});
database.getCollection("incidencias_importacion").createIndex({"importacionId": 1, "numeroFila": 1}, {});
database.getCollection("sesiones_tutoria").createIndex({"asignacionId": 1, "periodo": 1, "numero": 1}, {"unique": true});
database.getCollection("sesiones_tutoria").createIndex({"solicitudEspecializadaId": 1}, {"unique": true, "partialFilterExpression": {"solicitudEspecializadaId": {"$type": "objectId"}}});
database.getCollection("sesiones_tutoria").createIndex({"informeId": 1}, {});
database.getCollection("solicitudes_especializadas").createIndex({"asignacionId": 1, "periodo": 1, "estado": 1}, {});
database.getCollection("solicitudes_especializadas").createIndex({"tutorEspecializadoId": 1, "estado": 1}, {});
database.getCollection("canalizaciones").createIndex({"estudianteId": 1, "fechaEnvio": -1}, {});
database.getCollection("canalizaciones").createIndex({"asignacionId": 1, "estado": 1}, {});
database.getCollection("canalizaciones").createIndex({"numeroControl": 1}, {"unique": true, "partialFilterExpression": {"numeroControl": {"$type": "string"}}});
database.getCollection("informes_finales").createIndex({"asignacionId": 1, "periodo": 1}, {"unique": true});
database.getCollection("constancias").createIndex({"folio": 1}, {"unique": true});
database.getCollection("constancias").createIndex({"tokenVerificacion": 1}, {"unique": true});
database.getCollection("constancias").createIndex({"informeId": 1, "beneficiarioId": 1, "tipo": 1}, {"unique": true});
database.getCollection("constancias").createIndex({"solicitudConstanciaId": 1}, {"unique": true, "partialFilterExpression": {"solicitudConstanciaId": {"$type": "objectId"}}});
database.getCollection("solicitudes_constancia").createIndex({"estudianteId": 1, "fechaSolicitud": -1}, {});
database.getCollection("solicitudes_constancia").createIndex({"informeId": 1, "estado": 1}, {});
database.getCollection("solicitudes_constancia").createIndex({"estudianteId": 1, "informeId": 1}, {"unique": true, "partialFilterExpression": {"estado": {"$in": ["PENDIENTE", "APROBADA"]}}});
database.getCollection("catalogo_tutores_especializados").createIndex({"personalAcademicoId": 1}, {"unique": true});
database.getCollection("catalogo_tutores_especializados").createIndex({"activo": 1, "materias": 1}, {});
database.getCollection("notificaciones_internas").createIndex({"destinatarioId": 1, "leida": 1, "fechaCreacion": -1}, {});
database.getCollection("bitacora_auditoria").createIndex({"fechaHora": -1}, {});
database.getCollection("bitacora_auditoria").createIndex({"actorId": 1, "fechaHora": -1}, {});
database.getCollection("bitacora_auditoria").createIndex({"entidadAfectada": 1, "recursoId": 1, "fechaHora": -1}, {});
database.getCollection("catalogos").createIndex({"tipo": 1, "clave": 1}, {"unique": true});
database.getCollection("archivos.files").createIndex({"filename": 1, "uploadDate": 1}, {});
database.getCollection("archivos.chunks").createIndex({"files_id": 1, "n": 1}, {"unique": true});
// Rol de solo adicion para la bitacora (RF-32, RF-36): sin update ni remove.
// Asignarlo a la cuenta operativa del backend; requiere privilegios de administracion de roles.
try {
  database.createRole({
    role: "tutorudg_bitacora_append_only",
    privileges: [{resource: {db: "tutorudg", collection: "bitacora_auditoria"}, actions: ["find", "insert"]}],
    roles: []
  });
} catch (e) {
  print("AVISO: no se pudo crear el rol tutorudg_bitacora_append_only: " + e.message);
}
printjson({database: database.getName(), businessCollections: Object.keys(schemas).length, gridfsCollections: 2, status: "INITIALIZED"});

// CAMBIOS v0.4 respecto a v0.3
// - roles_usuario.tipo: se agrega ESTUDIANTE_REGULAR (los estudiantes tienen cuenta Google institucional).
// - usuarios: un perfil estudiante exige codigoUDG.
// - solicitudes_especializadas (RF-13/14/37/38/39): estados alineados con RF-39 (PENDIENTE, CONFIRMADA, RECHAZADA,
//   CANCELADA; se retiran AUTORIZADA y ORGANIZADA); nuevos campos horarioConfirmado y decididaPorId; CONFIRMADA exige
//   tutorEspecializadoId, horarioConfirmado y decididaPorId.
// - constancias (RF-16/22/23/31): tipo admite ESTUDIANTE; nuevo solicitudConstanciaId; estado EMITIDA exige
//   fechaEmision y documento con selloTiempoArchivoId (si el sellado NOM-151 falla, no puede quedar EMITIDA).
// - Colecciones nuevas: solicitudes_constancia (RF-22), catalogo_tutores_especializados (RF-37),
//   notificaciones_internas (RF-38).
// - Rol tutorudg_bitacora_append_only para la bitacora (RF-32/RF-36).
// - sesiones_tutoria.evidencias corresponde a RF-07 (Should): se conserva como reserva, no se implementa en v1.
// - solicitudes_especializadas.materia: campo nuevo obligatorio (RF-13, RF-37).
// - importaciones_nomina: el CSV SIIAU incluye correo institucional; correoInstitucional se toma directamente del archivo (RF-02).
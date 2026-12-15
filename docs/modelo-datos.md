# Modelo físico comprobado · 12 de diciembre de 2026

Ampliación preparada el 14/12/2026: las migraciones 028/029 añaden siete tablas comerciales descritas al final. Las cifras del encabezado corresponden al export del 12/12; hay que regenerarlo después del commit del backend antes de publicar la ampliación.

Actualización de formato: el inventario completo tiene 35 tablas/37 FK
y esta en [db-inventory.json](db-inventory.json). El export del curso en
[db-export.json](db-export.json) excluye acceso/chat e infraestructura:
**28 tablas del negocio y 35 relaciones**, con cantidades reales de filas/índices.
Estas son las cifras para Fase 0. Ver [formato comprobado](formato-export-modulo-3.md).

Export de SQL Server: **29 tablas, 22 comerciales y 31 relaciones FK**. Las otras tablas son cinco de acceso/chat y dos registros de migraciones/semillas. Los metadatos proceden de las bases locales aisladas CHATBOT_WEEK7_CI y DW_ISTMA_WEEK7_CI, creadas con las migraciones reales del backend. No se afirma haber inspeccionado directamente Azure. No incluye filas, hashes de contrasenas ni imagenes.

El [export](db-export.json) contiene tipos, longitudes en bytes, precision/escala, nulabilidad, identidad, PK, claves unicas, FK, valores predeterminados y CHECK. SQL Server no permite FK entre estas dos bases; los identificadores de cuenta en el esquema comercial se comprueban en servidor, no se dibujan como FK inexistentes.

## Diagrama fisico actual

```mermaid
erDiagram
    CHATBOT_dbo_TBL_MENSAJES {
        int ID_MENSAJES PK
        int Id_Sesion FK
        int Id_Usuario
        nvarchar Remitente
        nvarchar Tipo_Mensaje
        nvarchar Contenido
        datetime2 Fecha_Hora
    }
    CHATBOT_dbo_TBL_PERFIL {
        int ID PK
        nvarchar Nombre
        nvarchar Telefono
        nvarchar WhatsApp
        nvarchar Correo
        nvarchar Direccion1
        nvarchar Direccion2
        nvarchar Horario
        nvarchar Imagen
        datetime2 Fecha_Modificacion
    }
    CHATBOT_dbo_TBL_ROLES {
        int ID_ROL PK
        nvarchar Nombre
        nvarchar Descripcion
        bit Estado_Rol
        datetime2 Fecha_Creacion
    }
    CHATBOT_dbo_TBL_SESIONES {
        int ID_SESION PK
        int Id_Usuario
        datetime2 Fecha_Inicio
        datetime2 Ultima_Actividad
        nvarchar Contexto
        nvarchar Canal
        nvarchar CanalRef
    }
    CHATBOT_dbo_TBL_USUARIOS {
        int ID_USUARIO PK
        int Id_Rol FK
        nvarchar Nombre
        nvarchar Usuario
        nvarchar Email
        nvarchar PasswordHash
        nvarchar Telefono_numero
        datetime2 Fecha_Registro
        datetime2 Ultimo_Contacto
        bit Estado
        nvarchar RutaCodigo
        bit RutaGestionada
    }
    DW_ISTMA_academico_AuditoriaComercial {
        bigint Id PK
        int UsuarioId
        int RutaId FK
        nvarchar Accion
        nvarchar Registro
        nvarchar Detalle
        datetime2 FechaUTC
    }
    DW_ISTMA_academico_Bodegas {
        int Id PK
        nvarchar Codigo
        nvarchar Nombre
        bit Activa
    }
    DW_ISTMA_academico_CarteraDocumentos {
        nvarchar Numero PK
        int ClienteId FK
        date Emision
        date Vencimiento
        decimal Monto
        decimal Pagado
    }
    DW_ISTMA_academico_Categorias {
        int Id PK
        nvarchar Nombre
        bit Activa
    }
    DW_ISTMA_academico_ClienteAlta {
        int ClienteId PK
        int RutaId FK
        nvarchar Zona
        int UsuarioId
        uniqueidentifier Solicitud
        datetime2 CreadoEn
    }
    DW_ISTMA_academico_ClienteRuta {
        int ClienteId PK
        int RutaId PK
        date Desde PK
        date Hasta
    }
    DW_ISTMA_academico_Clientes {
        int Id PK
        nvarchar Codigo
        nvarchar Nombre
        bit Activo
    }
    DW_ISTMA_academico_ComprobantesVenta {
        uniqueidentifier Id PK
        int VentaId FK
        int RutaId FK
        int UsuarioId
        varbinary Contenido
        binary Huella
        datetime2 FechaUTC
    }
    DW_ISTMA_academico_Existencias {
        int Id PK
        int ProductoId FK
        int BodegaId FK
        decimal Cantidad
        decimal Minimo
        datetime2 ActualizadoEn
    }
    DW_ISTMA_academico_NotasCredito {
        int Id PK
        nvarchar Numero
        int ClienteId FK
        date Fecha
        nvarchar Descripcion
        decimal Total
    }
    DW_ISTMA_academico_PedidoDetalle {
        int PedidoId PK
        int ProductoId PK
        decimal Cantidad
    }
    DW_ISTMA_academico_Pedidos {
        int Id PK
        nvarchar Numero
        int ClienteId FK
        date Fecha
    }
    DW_ISTMA_academico_Productos {
        int Id PK
        int CategoriaId FK
        nvarchar SKU
        nvarchar Nombre
        nvarchar Descripcion
        decimal PrecioBase
        bit Activo
    }
    DW_ISTMA_academico_Promociones {
        int Id PK
        int ProductoId FK
        nvarchar Descripcion
        date Desde
        date Hasta
        bit Activa
        int BuyQuantity
        nvarchar BuyUnit
        int BonusQuantity
        nvarchar BonusUnit
    }
    DW_ISTMA_academico_Proyecciones {
        int Id PK
        int ProductoId FK
        int VendedorId FK
        nvarchar Zona
        int Mes
        int Anio
        decimal Cajas
    }
    DW_ISTMA_academico_Rutas {
        int Id PK
        nvarchar Codigo
        nvarchar Nombre
        bit Activa
    }
    DW_ISTMA_academico_RutaTerritorio {
        int RutaId PK
        nvarchar Municipio
        nvarchar Departamento
        nvarchar Zona
    }
    DW_ISTMA_academico_VendedorClientes {
        int ClienteId PK
        int VendedorId FK
        int RutaId FK
        date Desde
    }
    DW_ISTMA_academico_Vendedores {
        int Id PK
        nvarchar Codigo
        nvarchar Nombre
    }
    DW_ISTMA_academico_VentaRegistro {
        int VentaId PK
        int RutaId FK
        int UsuarioId
        uniqueidentifier Solicitud
        datetime2 CreadoEn
    }
    DW_ISTMA_academico_Ventas {
        int Id PK
        int ProductoId FK
        int VendedorId FK
        int ClienteId FK
        date Fecha
        decimal Cantidad
        decimal PrecioUnitario
        decimal Impuesto
        decimal DescuentoNormal
        decimal DescuentoEspecial
    }
    DW_ISTMA_academico_Visitas {
        int Id PK
        int ClienteId FK
        int RutaId FK
        datetime2 FechaHora
        nvarchar CodigoRevision
        bit EnRuta
        nvarchar Comentario
    }
    DW_ISTMA_dbo___AcademicMigrations {
        int Version PK
        nvarchar Nombre
        datetime2 AplicadaEn
    }
    DW_ISTMA_dbo___AcademicSeeds {
        nvarchar Nombre PK
        date FechaDatos
        datetime2 AplicadaEn
    }
    CHATBOT_dbo_TBL_SESIONES ||--o{ CHATBOT_dbo_TBL_MENSAJES : "FK_MENSAJES_SESIONES"
    CHATBOT_dbo_TBL_ROLES ||--o{ CHATBOT_dbo_TBL_USUARIOS : "FK_USUARIOS_ROLES"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_AuditoriaComercial : "FK__Auditoria__RutaI__76619304"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_CarteraDocumentos : "FK__CarteraDo__Clien__123EB7A3"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_ClienteAlta : "FK__ClienteAl__Clien__3D2915A8"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_ClienteAlta : "FK__ClienteAl__RutaI__3E1D39E1"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_ClienteRuta : "FK_Academico_ClienteRuta_Cliente"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_ClienteRuta : "FK_Academico_ClienteRuta_Ruta"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_ComprobantesVenta : "FK__Comproban__RutaI__7D0E9093"
    DW_ISTMA_academico_Ventas ||--o{ DW_ISTMA_academico_ComprobantesVenta : "FK__Comproban__Venta__7C1A6C5A"
    DW_ISTMA_academico_Bodegas ||--o{ DW_ISTMA_academico_Existencias : "FK_Academico_Existencias_Bodega"
    DW_ISTMA_academico_Productos ||--o{ DW_ISTMA_academico_Existencias : "FK_Academico_Existencias_Producto"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_NotasCredito : "FK__NotasCred__Clien__787EE5A0"
    DW_ISTMA_academico_Pedidos ||--o{ DW_ISTMA_academico_PedidoDetalle : "FK__PedidoDet__Pedid__60A75C0F"
    DW_ISTMA_academico_Productos ||--o{ DW_ISTMA_academico_PedidoDetalle : "FK__PedidoDet__Produ__619B8048"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_Pedidos : "FK__Pedidos__Cliente__5DCAEF64"
    DW_ISTMA_academico_Categorias ||--o{ DW_ISTMA_academico_Productos : "FK_Academico_Productos_Categoria"
    DW_ISTMA_academico_Productos ||--o{ DW_ISTMA_academico_Promociones : "FK__Promocion__Produ__7D439ABD"
    DW_ISTMA_academico_Productos ||--o{ DW_ISTMA_academico_Proyecciones : "FK__Proyeccio__Produ__70DDC3D8"
    DW_ISTMA_academico_Vendedores ||--o{ DW_ISTMA_academico_Proyecciones : "FK__Proyeccio__Vende__71D1E811"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_RutaTerritorio : "FK__RutaTerri__RutaI__0D7A0286"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_VendedorClientes : "FK__VendedorC__Clien__17F790F9"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_VendedorClientes : "FK__VendedorC__RutaI__19DFD96B"
    DW_ISTMA_academico_Vendedores ||--o{ DW_ISTMA_academico_VendedorClientes : "FK__VendedorC__Vende__18EBB532"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_VentaRegistro : "FK__VentaRegi__RutaI__6442E2C9"
    DW_ISTMA_academico_Ventas ||--o{ DW_ISTMA_academico_VentaRegistro : "FK__VentaRegi__Venta__634EBE90"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_Ventas : "FK__Ventas__ClienteI__6754599E"
    DW_ISTMA_academico_Productos ||--o{ DW_ISTMA_academico_Ventas : "FK__Ventas__Producto__656C112C"
    DW_ISTMA_academico_Vendedores ||--o{ DW_ISTMA_academico_Ventas : "FK__Ventas__Vendedor__66603565"
    DW_ISTMA_academico_Clientes ||--o{ DW_ISTMA_academico_Visitas : "FK_Academico_Visitas_Cliente"
    DW_ISTMA_academico_Rutas ||--o{ DW_ISTMA_academico_Visitas : "FK_Academico_Visitas_Ruta"
```

## Diccionario del esquema actual

### CHATBOT.dbo.TBL_MENSAJES

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ID_MENSAJES | int | No | PK, IDENTITY |
| Id_Sesion | int | No | FK |
| Id_Usuario | int | Si |  |
| Remitente | nvarchar(30) | No |  |
| Tipo_Mensaje | nvarchar(30) | No |  |
| Contenido | nvarchar(max) | Si |  |
| Fecha_Hora | datetime2 | No |  |

- FK FK_MENSAJES_SESIONES: Id_Sesion → dbo.TBL_SESIONES(ID_SESION); al borrar: CASCADE; al actualizar: NO_ACTION.
### CHATBOT.dbo.TBL_PERFIL

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ID | int | No | PK, IDENTITY |
| Nombre | nvarchar(150) | No |  |
| Telefono | nvarchar(50) | Si |  |
| WhatsApp | nvarchar(50) | Si |  |
| Correo | nvarchar(150) | Si |  |
| Direccion1 | nvarchar(250) | Si |  |
| Direccion2 | nvarchar(250) | Si |  |
| Horario | nvarchar(150) | Si |  |
| Imagen | nvarchar(500) | Si |  |
| Fecha_Modificacion | datetime2 | No |  |

### CHATBOT.dbo.TBL_ROLES

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ID_ROL | int | No | PK, IDENTITY |
| Nombre | nvarchar(100) | No |  |
| Descripcion | nvarchar(255) | Si |  |
| Estado_Rol | bit | No |  |
| Fecha_Creacion | datetime2 | No |  |

### CHATBOT.dbo.TBL_SESIONES

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ID_SESION | int | No | PK, IDENTITY |
| Id_Usuario | int | Si |  |
| Fecha_Inicio | datetime2 | No |  |
| Ultima_Actividad | datetime2 | No |  |
| Contexto | nvarchar(max) | Si |  |
| Canal | nvarchar(20) | No |  |
| CanalRef | nvarchar(100) | No |  |

### CHATBOT.dbo.TBL_USUARIOS

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ID_USUARIO | int | No | PK, IDENTITY |
| Id_Rol | int | No | FK |
| Nombre | nvarchar(150) | No |  |
| Usuario | nvarchar(100) | Si |  |
| Email | nvarchar(150) | No |  |
| PasswordHash | nvarchar(255) | No |  |
| Telefono_numero | nvarchar(20) | Si |  |
| Fecha_Registro | datetime2 | No |  |
| Ultimo_Contacto | datetime2 | Si |  |
| Estado | bit | No |  |
| RutaCodigo | nvarchar(3) | Si |  |
| RutaGestionada | bit | No |  |

- Unica UQ__TBL_USUA__A9D10534EE90DF88: Email.
- Unica UX_USUARIOS_Usuario: Usuario.
- CHECK CK_TBL_USUARIOS_RutaCodigo: `([RutaCodigo] IS NULL OR (([RutaCodigo]) collate Latin1_General_100_BIN2=N'S10' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S09' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S08' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S07' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S06' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S05' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S04' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S03' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S02' OR ([RutaCodigo]) collate Latin1_General_100_BIN2=N'S01'))`.
- FK FK_USUARIOS_ROLES: Id_Rol → dbo.TBL_ROLES(ID_ROL); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.AuditoriaComercial

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | bigint | No | PK, IDENTITY |
| UsuarioId | int | No |  |
| RutaId | int | No | FK |
| Accion | nvarchar(30) | No |  |
| Registro | nvarchar(64) | No |  |
| Detalle | nvarchar(200) | No |  |
| FechaUTC | datetime2 | No |  |

- CHECK CK__Auditoria__Accio__7755B73D: `([Accion]=N'COMPROBANTE_ADJUNTADO' OR [Accion]=N'VENTA_REGISTRADA' OR [Accion]=N'CLIENTE_CREADO')`.
- CHECK CK__Auditoria__Usuar__756D6ECB: `([UsuarioId]>(0))`.
- FK FK__Auditoria__RutaI__76619304: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Bodegas

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Codigo | nvarchar(20) | No |  |
| Nombre | nvarchar(150) | No |  |
| Activa | bit | No |  |

- Unica UQ_Academico_Bodegas_Codigo: Codigo.
- CHECK CK_Academico_Bodegas_Codigo: `(len(ltrim(rtrim([Codigo])))>(0))`.
- CHECK CK_Academico_Bodegas_Nombre: `(len(ltrim(rtrim([Nombre])))>(0))`.
### DW_ISTMA.academico.CarteraDocumentos

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Numero | nvarchar(40) | No | PK |
| ClienteId | int | No | FK |
| Emision | date | No |  |
| Vencimiento | date | No |  |
| Monto | decimal(18,2) | No |  |
| Pagado | decimal(18,2) | No |  |

- CHECK CK__CarteraDocumento__1332DBDC: `([Vencimiento]>=[Emision])`.
- CHECK CK__CarteraDocumento__14270015: `([Monto]>(0) AND [Pagado]>=(0) AND [Pagado]<=[Monto])`.
- FK FK__CarteraDo__Clien__123EB7A3: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Categorias

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Nombre | nvarchar(120) | No |  |
| Activa | bit | No |  |

- Unica UQ_Academico_Categorias_Nombre: Nombre.
- CHECK CK_Academico_Categorias_Nombre: `(len(ltrim(rtrim([Nombre])))>(0))`.
### DW_ISTMA.academico.ClienteAlta

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ClienteId | int | No | PK, FK |
| RutaId | int | No | FK |
| Zona | nvarchar(80) | No |  |
| UsuarioId | int | No |  |
| Solicitud | uniqueidentifier | No |  |
| CreadoEn | datetime2 | No |  |

- Unica UQ__ClienteA__76719A89A5FB622E: Solicitud.
- CHECK CK__ClienteAl__Usuar__40058253: `([UsuarioId]>(0))`.
- CHECK CK__ClienteAlt__Zona__3F115E1A: `(len(ltrim(rtrim([Zona])))>=(3) AND len(ltrim(rtrim([Zona])))<=(80))`.
- FK FK__ClienteAl__Clien__3D2915A8: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__ClienteAl__RutaI__3E1D39E1: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.ClienteRuta

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ClienteId | int | No | PK, FK |
| RutaId | int | No | PK, FK |
| Desde | date | No | PK |
| Hasta | date | Si |  |

- CHECK CK_Academico_ClienteRuta_Fechas: `([Hasta] IS NULL OR [Hasta]>=[Desde])`.
- FK FK_Academico_ClienteRuta_Cliente: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK_Academico_ClienteRuta_Ruta: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Clientes

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Codigo | nvarchar(20) | No |  |
| Nombre | nvarchar(150) | No |  |
| Activo | bit | No |  |

- Unica UQ_Academico_Clientes_Codigo: Codigo.
- CHECK CK_Academico_Clientes_Codigo: `(len(ltrim(rtrim([Codigo])))>(0))`.
- CHECK CK_Academico_Clientes_Nombre: `(len(ltrim(rtrim([Nombre])))>(0))`.
### DW_ISTMA.academico.ComprobantesVenta

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | uniqueidentifier | No | PK |
| VentaId | int | No | FK |
| RutaId | int | No | FK |
| UsuarioId | int | No |  |
| Contenido | varbinary(max) | No |  |
| Huella | binary | No |  |
| FechaUTC | datetime2 | No |  |

- Unica UQ__Comproba__5B4150AD6057E90F: VentaId.
- CHECK CK__Comproban__Conte__7EF6D905: `(datalength([Contenido])>=(1) AND datalength([Contenido])<=(2097152))`.
- CHECK CK__Comproban__Usuar__7E02B4CC: `([UsuarioId]>(0))`.
- FK FK__Comproban__RutaI__7D0E9093: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__Comproban__Venta__7C1A6C5A: VentaId → academico.Ventas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Existencias

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| ProductoId | int | No | FK |
| BodegaId | int | No | FK |
| Cantidad | decimal(18,3) | No |  |
| Minimo | decimal(18,3) | No |  |
| ActualizadoEn | datetime2 | No |  |

- Unica UQ_Academico_Existencias_ProductoBodega: ProductoId, BodegaId.
- CHECK CK_Academico_Existencias_Cantidad: `([Cantidad]>=(0))`.
- CHECK CK_Academico_Existencias_Minimo: `([Minimo]>=(0))`.
- FK FK_Academico_Existencias_Bodega: BodegaId → academico.Bodegas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK_Academico_Existencias_Producto: ProductoId → academico.Productos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.NotasCredito

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Numero | nvarchar(30) | No |  |
| ClienteId | int | No | FK |
| Fecha | date | No |  |
| Descripcion | nvarchar(200) | No |  |
| Total | decimal(18,2) | No |  |

- Unica UQ__NotasCre__7E532BC6CDEC875E: Numero.
- CHECK CK__NotasCred__Total__797309D9: `([Total]>(0))`.
- FK FK__NotasCred__Clien__787EE5A0: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.PedidoDetalle

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| PedidoId | int | No | PK, FK |
| ProductoId | int | No | PK, FK |
| Cantidad | decimal(18,3) | No |  |

- CHECK CK__PedidoDet__Canti__628FA481: `([Cantidad]>(0))`.
- FK FK__PedidoDet__Pedid__60A75C0F: PedidoId → academico.Pedidos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__PedidoDet__Produ__619B8048: ProductoId → academico.Productos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Pedidos

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Numero | nvarchar(30) | No |  |
| ClienteId | int | No | FK |
| Fecha | date | No |  |

- Unica UQ__Pedidos__7E532BC604875DFF: Numero.
- FK FK__Pedidos__Cliente__5DCAEF64: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Productos

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| CategoriaId | int | No | FK |
| SKU | nvarchar(50) | No |  |
| Nombre | nvarchar(200) | No |  |
| Descripcion | nvarchar(255) | Si |  |
| PrecioBase | decimal(18,2) | No |  |
| Activo | bit | No |  |

- Unica UQ_Academico_Productos_SKU: SKU.
- CHECK CK_Academico_Productos_Nombre: `(len(ltrim(rtrim([Nombre])))>(0))`.
- CHECK CK_Academico_Productos_Precio: `([PrecioBase]>=(0))`.
- CHECK CK_Academico_Productos_SKU: `(len(ltrim(rtrim([SKU])))>(0))`.
- FK FK_Academico_Productos_Categoria: CategoriaId → academico.Categorias(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Promociones

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| ProductoId | int | No | FK |
| Descripcion | nvarchar(250) | No |  |
| Desde | date | No |  |
| Hasta | date | No |  |
| Activa | bit | No |  |
| BuyQuantity | int | Si |  |
| BuyUnit | nvarchar(20) | Si |  |
| BonusQuantity | int | Si |  |
| BonusUnit | nvarchar(20) | Si |  |

- Unica UQ__Promocio__A430AEA2DD42A7C4: ProductoId.
- CHECK CK__Promociones__7E37BEF6: `([Hasta]>=[Desde])`.
- CHECK CK_Promociones_Bonificacion: `(case when [BuyQuantity] IS NULL AND [BuyUnit] IS NULL AND [BonusQuantity] IS NULL AND [BonusUnit] IS NULL then (1) when [BuyQuantity]>(0) AND [BonusQuantity]>(0) AND nullif(ltrim(rtrim([BuyUnit])),N'') IS NOT NULL AND nullif(ltrim(rtrim([BonusUnit])),N'') IS NOT NULL then (1) else (0) end=(1))`.
- FK FK__Promocion__Produ__7D439ABD: ProductoId → academico.Productos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Proyecciones

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| ProductoId | int | No | FK |
| VendedorId | int | No | FK |
| Zona | nvarchar(30) | No |  |
| Mes | int | No |  |
| Anio | int | No |  |
| Cajas | decimal(18,3) | No |  |

- Unica UQ__Proyecci__FBC472E22919E332: ProductoId, VendedorId, Zona, Mes, Anio.
- CHECK CK__Proyeccio__Cajas__74AE54BC: `([Cajas]>=(0))`.
- CHECK CK__Proyeccion__Anio__73BA3083: `([Anio]>=(2000) AND [Anio]<=(2100))`.
- CHECK CK__Proyeccione__Mes__72C60C4A: `([Mes]>=(1) AND [Mes]<=(12))`.
- CHECK CK_Proyecciones_SoloNorte: `([Zona]=N'NORTE')`.
- FK FK__Proyeccio__Produ__70DDC3D8: ProductoId → academico.Productos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__Proyeccio__Vende__71D1E811: VendedorId → academico.Vendedores(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Rutas

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Codigo | nvarchar(20) | No |  |
| Nombre | nvarchar(100) | No |  |
| Activa | bit | No |  |

- Unica UQ_Academico_Rutas_Codigo: Codigo.
- CHECK CK_Academico_Rutas_Codigo: `(len(ltrim(rtrim([Codigo])))>(0) AND datalength([Codigo])=datalength(ltrim(rtrim([Codigo]))))`.
- CHECK CK_Academico_Rutas_Nombre: `(len(ltrim(rtrim([Nombre])))>(0))`.
### DW_ISTMA.academico.RutaTerritorio

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| RutaId | int | No | PK, FK |
| Municipio | nvarchar(80) | No |  |
| Departamento | nvarchar(20) | No |  |
| Zona | nvarchar(20) | No |  |

- CHECK CK__RutaTerri__Depar__0E6E26BF: `([Departamento]=N'Cortés')`.
- CHECK CK__RutaTerrit__Zona__0F624AF8: `([Zona]=N'NORTE')`.
- FK FK__RutaTerri__RutaI__0D7A0286: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.VendedorClientes

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| ClienteId | int | No | PK, FK |
| VendedorId | int | No | FK |
| RutaId | int | No | FK |
| Desde | date | No |  |

- FK FK__VendedorC__Clien__17F790F9: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__VendedorC__RutaI__19DFD96B: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__VendedorC__Vende__18EBB532: VendedorId → academico.Vendedores(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Vendedores

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| Codigo | nvarchar(20) | No |  |
| Nombre | nvarchar(100) | No |  |

- Unica UQ__Vendedor__06370DAC30C6772A: Codigo.
### DW_ISTMA.academico.VentaRegistro

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| VentaId | int | No | PK, FK |
| RutaId | int | No | FK |
| UsuarioId | int | No |  |
| Solicitud | uniqueidentifier | No |  |
| CreadoEn | datetime2 | No |  |

- Unica UQ__VentaReg__76719A898E35D122: Solicitud.
- CHECK CK__VentaRegi__Usuar__65370702: `([UsuarioId]>(0))`.
- FK FK__VentaRegi__RutaI__6442E2C9: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__VentaRegi__Venta__634EBE90: VentaId → academico.Ventas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Ventas

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| ProductoId | int | No | FK |
| VendedorId | int | No | FK |
| ClienteId | int | No | FK |
| Fecha | date | No |  |
| Cantidad | decimal(18,3) | No |  |
| PrecioUnitario | decimal(18,2) | No |  |
| Impuesto | decimal(18,2) | No |  |
| DescuentoNormal | decimal(18,2) | No |  |
| DescuentoEspecial | decimal(18,2) | No |  |

- CHECK CK__Ventas__6D0D32F4: `(([DescuentoNormal]+[DescuentoEspecial])<=([Cantidad]*[PrecioUnitario]+[Impuesto]))`.
- CHECK CK__Ventas__Cantidad__68487DD7: `([Cantidad]>(0))`.
- CHECK CK__Ventas__Descuent__6B24EA82: `([DescuentoNormal]>=(0))`.
- CHECK CK__Ventas__Descuent__6C190EBB: `([DescuentoEspecial]>=(0))`.
- CHECK CK__Ventas__Impuesto__6A30C649: `([Impuesto]>=(0))`.
- CHECK CK__Ventas__PrecioUn__693CA210: `([PrecioUnitario]>=(0))`.
- FK FK__Ventas__ClienteI__6754599E: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__Ventas__Producto__656C112C: ProductoId → academico.Productos(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK__Ventas__Vendedor__66603565: VendedorId → academico.Vendedores(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.academico.Visitas

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Id | int | No | PK, IDENTITY |
| ClienteId | int | No | FK |
| RutaId | int | No | FK |
| FechaHora | datetime2 | No |  |
| CodigoRevision | nvarchar(20) | Si |  |
| EnRuta | bit | Si |  |
| Comentario | nvarchar(500) | Si |  |

- FK FK_Academico_Visitas_Cliente: ClienteId → academico.Clientes(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
- FK FK_Academico_Visitas_Ruta: RutaId → academico.Rutas(Id); al borrar: NO_ACTION; al actualizar: NO_ACTION.
### DW_ISTMA.dbo.__AcademicMigrations

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Version | int | No | PK |
| Nombre | nvarchar(150) | No |  |
| AplicadaEn | datetime2 | No |  |

### DW_ISTMA.dbo.__AcademicSeeds

| Columna | Tipo | NULL | Clave |
|---|---|---|---|
| Nombre | nvarchar(80) | No | PK |
| FechaDatos | date | No |  |
| AplicadaEn | datetime2 | No |  |


## Conservacion y limites

Las FK NO_ACTION rechazan el borrado de padres referenciados; las FK CASCADE reales estan indicadas en el diccionario. La auditoria comercial se agrega en la transaccion de la operacion y la cuenta de aplicacion no puede modificarla directamente. No se ofrecen anulacion de ventas, descuentos de inventario ni generacion automatica de cartera al registrar una venta.

## Diseno e historial de semanas anteriores

El apartado siguiente conserva el diseno inicial y sus pendientes de aquella fecha. Las tablas propuestas no cuentan como implementadas; el inventario comprobado actual es el anterior.

# Modelo de datos — Chatbot académico

## 1. Alcance y estado

Este documento diferencia **lo creado en SQL local** del **diseño propuesto del producto completo**. Un diagrama no significa que sus tablas o funciones ya estén implementadas.

El producto permite consultar información comercial mediante el chatbot y administrar su acceso. La versión académica usa datos ficticios propios. No modifica las bases de la empresa ni necesita copiar sus registros.

| Estado | Contenido |
|---|---|
| Creado por los scripts locales del backend | 5 tablas en CHATBOT y 3 fuentes heredadas en DW_ISTMA. |
| Probado localmente | Login y consulta heredada de visitas; migración y semilla de las 8 tablas academico, verificadas desde SSMS. |
| Publicado en Vercel | Vista previa de la interfaz, con login deshabilitado. No es aún el flujo central conectado a una base pública. |
| Propuesto en este documento | Modelo comercial completo, relaciones y restricciones pendientes de migraciones e integración. |

**La entrega de semana 3 sigue pendiente:** las 8 tablas originales no son 8 tablas de negocio; incluyen infraestructura de usuarios y chat. Ahora está preparada la migración versionada 001 con ocho tablas comerciales, separada de los datos semilla. Se aplicó en DW_ISTMA local después de probarla en una base temporal; pasaron sus ocho casos de restricciones. La semilla separada también se cargó y verificó sin duplicados. Los scripts originales crean bases nuevas y se detienen si ya existen: no deben ejecutarse otra vez para actualizar una base.

Fuentes revisadas: `database/local/01_crear_CHATBOT_local.sql`, `database/local/02_crear_DW_ISTMA_local_visitas.sql`, entidades y README del repositorio hermano `ChatbotBackendLocal`. Los nombres y restricciones empresariales que no conocemos no se dan por confirmados.

## 2. Cómo leer el modelo

- **PK:** identifica una fila; no se repite ni acepta NULL.
- **FK:** referencia una fila de otra tabla y evita registros huérfanos.
- **UQ:** valor o combinación que no puede repetirse.
- **NULL:** dato opcional; los demás campos indicados son obligatorios.
- **NO ACTION:** SQL impide borrar un registro si otro lo referencia.
- **CASCADE:** borrar el padre también borra sus hijos; actualmente se usa solo en mensajes de una sesión.

SQL Server no permite FK entre bases diferentes. Las relaciones entre CHATBOT y DW_ISTMA se validarán desde el backend, sin presentarlas como restricciones físicas existentes.

## 3. Modelo físico inicial de las fuentes heredadas

```mermaid
erDiagram
    TBL_ROLES ||--o{ TBL_USUARIOS : "Id_Rol - FK"
    TBL_USUARIOS o|..o{ TBL_SESIONES : "Id_Usuario - sin FK"
    TBL_SESIONES ||--o{ TBL_MENSAJES : "Id_Sesion - FK CASCADE"
    TBL_USUARIOS o|..o{ TBL_MENSAJES : "Id_Usuario - sin FK"
    DEMO_CLIENTES ||..o{ APP_RV : "Codigo y Cliente - sin FK"
    DEMO_CLIENTES ||..o{ APP_LR_S4HANA : "Codigo y Cliente - sin FK"
    TBL_PERFIL {
        int ID PK
        nvarchar Nombre
    }
    TBL_ROLES {
        int ID_ROL PK
    }
    TBL_USUARIOS {
        int ID_USUARIO PK
        int Id_Rol FK
    }
    TBL_SESIONES {
        int ID_SESION PK
        int Id_Usuario
    }
    TBL_MENSAJES {
        int ID_MENSAJES PK
        int Id_Sesion FK
    }
    DEMO_CLIENTES {
        int Numero PK
        nvarchar Codigo UK
    }
    APP_RV {
        int IDVisita PK
        nvarchar Cliente
    }
    APP_LR_S4HANA {
        varchar Code PK
        varchar Cliente
    }
```

Los nombres del diagrama omiten los prefijos de base y esquema por legibilidad. Las líneas discontinuas representan vínculos lógicos sin FK física.

### 3.1 Diccionario: CHATBOT.dbo

| Tabla | Columnas actuales | Restricciones y comportamiento al borrar |
|---|---|---|
| TBL_ROLES | ID_ROL int IDENTITY PK; Nombre nvarchar(100); Descripcion nvarchar(255) NULL; Estado_Rol bit DEFAULT 1; Fecha_Creacion datetime2 DEFAULT SYSDATETIME() | Id_Rol en usuarios tiene FK con NO ACTION. No se borra un rol que tenga usuarios. Nombre no tiene UQ actualmente. |
| TBL_USUARIOS | ID_USUARIO int IDENTITY PK; Id_Rol int FK; Nombre nvarchar(150); Usuario nvarchar(100) NULL; Email nvarchar(150); PasswordHash nvarchar(255); Telefono_numero nvarchar(20) NULL; Fecha_Registro datetime2 DEFAULT SYSDATETIME(); Ultimo_Contacto datetime2 NULL; Estado bit DEFAULT 1 | Email UQ; Usuario tiene índice UQ filtrado WHERE Usuario IS NOT NULL. No hay FK física desde sesiones/mensajes al usuario: actualmente borrarlo puede dejar referencias huérfanas. Usar desactivación mediante Estado y corregir integridad en una migración posterior. |
| TBL_SESIONES | ID_SESION int IDENTITY PK; Id_Usuario int NULL; Fecha_Inicio y Ultima_Actividad datetime2 DEFAULT SYSDATETIME(); Contexto nvarchar(max) NULL; Canal nvarchar(20); CanalRef nvarchar(100) | Índice (Id_Usuario, Canal, ID_SESION DESC). Borrar una sesión elimina sus mensajes por CASCADE. Contexto es texto sin CHECK de JSON actualmente. |
| TBL_MENSAJES | ID_MENSAJES int IDENTITY PK; Id_Sesion int FK; Id_Usuario int NULL; Remitente nvarchar(30); Tipo_Mensaje nvarchar(30); Contenido nvarchar(max) NULL; Fecha_Hora datetime2 DEFAULT SYSDATETIME() | Índice (Id_Sesion, ID_MENSAJES). Requiere sesión existente. Borrar un mensaje no borra su sesión. No hay CHECK de remitente ni tipo actualmente. |
| TBL_PERFIL | ID int IDENTITY PK; Nombre nvarchar(150); Telefono y WhatsApp nvarchar(50) NULL; Correo nvarchar(150) NULL; Direccion1 y Direccion2 nvarchar(250) NULL; Horario nvarchar(150) NULL; Imagen nvarchar(500) NULL; Fecha_Modificacion datetime2 DEFAULT SYSDATETIME() | Sin FK. El servicio espera el ID 1; SQL no exige una única fila. No borrar esa fila desde la aplicación. |

PasswordHash almacena bcrypt, nunca la contraseña en texto. No se devuelve al frontend. Las claves de servicios y los secretos JWT se configuran fuera de las tablas y no se publican en Git.

### 3.2 Diccionario: DW_ISTMA local

| Tabla | Columnas actuales | Restricciones y comportamiento al borrar |
|---|---|---|
| demo.Clientes | Numero int PK; Codigo nvarchar(20) UQ; Nombre nvarchar(150); Ruta nvarchar(20) | Tabla auxiliar académica. Sin FK hacia ruta ni desde visitas/programación. Borrarla no elimina registros de esas tablas; puede dejar códigos sin cliente. |
| paco.APP_LR_S4HANA | Code varchar(50) PK; Ruta y Cliente varchar(20); Semana varchar(10) NULL; Dias y Orden int NULL; CodigoAnterior varchar(30) NULL | Sin FK ni CHECK. No se interpreta Dias/Semana como calendario empresarial confirmado. Borrar una programación no borra visitas. |
| paco.APP_RV | IDVisita int IDENTITY PK; ID int NULL; Ruta nvarchar(20); Cliente nvarchar(20); Fecha nvarchar(50); Liquidacion nvarchar(50) NULL; CodigoRevision nvarchar(20) NULL; EnRuta nvarchar(1) NULL; Hora nvarchar(10) NULL; Latitud y Longitud nvarchar(50) NULL; Semana nvarchar(10) NULL; Comentario nvarchar(500) NULL; IDListaVisita_IDListaVisita int NULL | Índice (Ruta, Cliente). Sin FK ni validación SQL de fecha/hora. Borrar un registro reduce el conteo; no borra al cliente ni su programación. |

`Fecha` y `Hora` son texto por compatibilidad con la consulta heredada. El endpoint convierte Fecha mediante TRY_CAST, filtra ruta/fecha y agrupa por código de cliente. Dos registros del mismo cliente no equivalen necesariamente a dos visitas completadas. `CodigoRevision` y `EnRuta` no demuestran una venta.

## 4. Diseño objetivo del producto completo — pendiente

**Avance de migraciones:** `database/migrations/001_crear_esquema_comercial.sql` crea las primeras ocho tablas de este diseño. Está aplicada en DW_ISTMA local y cargada con la semilla 001, comprobada en la base temporal y en la de desarrollo. Consulta [la guía de ejecución](../database/README.md). El resto de las tablas y la integración con los endpoints permanecen pendientes.

Se conservan las 5 tablas internas de CHATBOT. En DW_ISTMA se propone un esquema `academico` con 22 tablas comerciales propias. Los objetos `demo` y `paco` actuales siguen siendo fuentes de compatibilidad; no se renombrarán ni eliminarán automáticamente.

Este diseño cubre inventario, pedidos, ventas, proyecciones, promociones, visitas, cartera, cotizaciones y cobros. El chatbot **consulta** estos datos; no se propone que contabilice operaciones empresariales. Los scripts semilla crearán operaciones ficticias para probar las consultas.

La migración al diseño objetivo necesitará adaptar los servicios o crear vistas compatibles. Crear estas tablas por sí solo no hace funcionar las consultas heredadas. No se activará synchronize para modificar el esquema automáticamente.

```mermaid
erDiagram
    Rutas ||--o{ ClienteRuta : asigna
    Clientes ||--o{ ClienteRuta : pertenece
    Clientes ||--o{ Visitas : registra
    Rutas ||--o{ Visitas : agrupa
    Categorias ||--o{ Productos : clasifica
    Productos ||--o{ Existencias : tiene
    Bodegas ||--o{ Existencias : almacena
    Clientes ||--o{ Pedidos : solicita
    Pedidos ||--|{ PedidoDetalle : contiene
    Productos ||--o{ PedidoDetalle : identifica
    Clientes ||--o{ Ventas : compra
    Ventas ||--|{ VentaDetalle : contiene
    Productos ||--o{ VentaDetalle : identifica
    Rutas ||--o{ Proyecciones : planifica
    Productos ||--o{ Proyecciones : proyecta
    Ventas ||--o{ NotasCredito : referencia
    Promociones ||--o{ PromocionProducto : incluye
    Productos ||--o{ PromocionProducto : aplica
    Promociones ||--o{ PromocionCliente : habilita
    Clientes ||--o{ PromocionCliente : recibe
    Clientes ||--o{ CarteraMovimientos : tiene
    Clientes ||--o{ Cotizaciones : solicita
    Cotizaciones ||--|{ CotizacionDetalle : contiene
    Productos ||--o{ CotizacionDetalle : identifica
    Clientes ||--o{ Cobros : registra
    Cobros ||--o{ AplicacionesCobro : distribuye
    CarteraMovimientos ||--o{ AplicacionesCobro : recibe
```

El mínimo de un detalle en pedido, venta o cotización es una regla del backend al confirmar el documento. Una FK sola no obliga a que el padre tenga hijos.

### 4.1 Diccionario objetivo: convenciones

En las tablas siguientes, `Id` es int IDENTITY PK, salvo las tablas puente con PK compuesta. Cada referencia `...Id` es int FK a `Id` de la tabla indicada por el diagrama. Los campos son NOT NULL salvo que digan NULL.

Las cantidades serán decimal(18,3); precios, saldos e importes decimal(18,2); fechas de documento date; fechas de eventos datetime2 en UTC; moneda char(3), inicialmente HNL. Los códigos son texto para conservar ceros iniciales.

Las restricciones de las primeras ocho tablas ya están en la migración 001. Las del resto son **propuestas** y necesitan futuras migraciones. Consulta el estado comprobado en [validacion-datos-locales.md](validacion-datos-locales.md).

| Tabla academico.* | Campos, claves y restricciones propuestas |
|---|---|
| Clientes | Id; Codigo nvarchar(20) UQ; Nombre nvarchar(150); Activo bit DEFAULT 1. Código y nombre no vacíos. |
| Rutas | Id; Codigo nvarchar(20) UQ; Nombre nvarchar(100); Activa bit DEFAULT 1. Código normalizado sin espacios laterales. |
| ClienteRuta | ClienteId + RutaId + Desde date: PK compuesta; Hasta date NULL. CHECK Hasta >= Desde cuando exista. El backend evita períodos superpuestos para la misma pareja; permite múltiples rutas si el negocio lo requiere. |
| Visitas | Id; ClienteId; RutaId; FechaHora datetime2; CodigoRevision nvarchar(20) NULL; EnRuta bit NULL; Comentario nvarchar(500) NULL. Índice (RutaId, FechaHora, ClienteId). No imponer UQ cliente/día: puede haber varios registros legítimos. |
| Categorias | Id; Nombre nvarchar(120) UQ; Activa bit DEFAULT 1. Nombre no vacío. |
| Productos | Id; CategoriaId; SKU nvarchar(50) UQ; Nombre nvarchar(200); Descripcion nvarchar(255) NULL; PrecioBase decimal(18,2) CHECK >= 0; Activo bit DEFAULT 1. |
| Bodegas | Id; Codigo nvarchar(20) UQ; Nombre nvarchar(150); Activa bit DEFAULT 1. |
| Existencias | Id; ProductoId; BodegaId; Cantidad decimal(18,3); Minimo decimal(18,3) DEFAULT 0; ActualizadoEn datetime2. UQ (ProductoId, BodegaId); CHECK Cantidad >= 0 y Minimo >= 0 en esta demostración. |
| Pedidos | Id; ClienteId; Numero nvarchar(30) UQ; Fecha date; Estado nvarchar(20); Moneda char(3). CHECK Estado IN ('BORRADOR','CONFIRMADO','CANCELADO'). |
| PedidoDetalle | Id; PedidoId; ProductoId; Linea int CHECK > 0; Cantidad decimal(18,3) CHECK > 0; PrecioUnitario decimal(18,2) CHECK >= 0. UQ (PedidoId, Linea). |
| Ventas | Id; ClienteId; Sociedad nvarchar(10); Numero nvarchar(30); Ejercicio smallint; Fecha date; Moneda char(3); Estado nvarchar(20). UQ (Sociedad, Ejercicio, Numero); CHECK Estado IN ('CONFIRMADA','ANULADA'). |
| VentaDetalle | Id; VentaId; ProductoId; Linea int CHECK > 0; Cantidad decimal(18,3) CHECK > 0; PrecioUnitario decimal(18,2) CHECK >= 0. UQ (VentaId, Linea). |
| Proyecciones | Id; RutaId; ProductoId; Periodo date; CantidadObjetivo decimal(18,3) CHECK >= 0. UQ (RutaId, ProductoId, Periodo); Periodo representa el primer día del mes (CHECK DAY(Periodo) = 1). |
| NotasCredito | Id; VentaId; Sociedad nvarchar(10); Numero nvarchar(30); Ejercicio smallint; Fecha date; Importe decimal(18,2) CHECK > 0; Motivo nvarchar(250). UQ (Sociedad, Ejercicio, Numero). Moneda y cliente proceden de la venta. |
| Promociones | Id; Codigo nvarchar(30) UQ; Nombre nvarchar(150); Desde y Hasta date; DescuentoPorcentaje decimal(5,2); Activa bit DEFAULT 1. CHECK Hasta >= Desde y descuento entre 0 y 100. |
| PromocionProducto | PromocionId + ProductoId: PK compuesta y ambas FK. Una fila por producto incluido en cada promoción. |
| PromocionCliente | PromocionId + ClienteId: PK compuesta y ambas FK. Promoción habilitada solo para clientes relacionados, productos relacionados y fechas vigentes; no interpretar ausencia como acceso general. |
| CarteraMovimientos | Id; ClienteId; Sociedad nvarchar(10); Ejercicio smallint; Documento nvarchar(30); Posicion nvarchar(10); ReferenciaFactura nvarchar(30) NULL; FechaVencimiento date NULL; Saldo decimal(18,2); Moneda char(3); FechaCorte date. UQ (Sociedad, Ejercicio, Documento, Posicion, FechaCorte). Saldo admite signos positivos y negativos; no deducir el tipo de movimiento solo por el signo. |
| Cotizaciones | Id; ClienteId; Numero nvarchar(30) UQ; Fecha y VenceEl date; Estado nvarchar(20); Moneda char(3). CHECK VenceEl >= Fecha; Estado IN ('BORRADOR','ENVIADA','ACEPTADA','VENCIDA','CANCELADA'). |
| CotizacionDetalle | Id; CotizacionId; ProductoId; Linea int CHECK > 0; Cantidad decimal(18,3) CHECK > 0; PrecioUnitario decimal(18,2) CHECK >= 0. UQ (CotizacionId, Linea). |
| Cobros | Id; ClienteId; Numero nvarchar(30) UQ; Fecha date; Importe decimal(18,2) CHECK > 0; Moneda char(3); Estado nvarchar(20). CHECK Estado IN ('REGISTRADO','ANULADO'). Son datos de demostración, no un registro de pagos empresariales. |
| AplicacionesCobro | CobroId + CarteraMovimientoId: PK compuesta y ambas FK; Importe decimal(18,2) CHECK > 0. Enlaza cobro y partida explícitamente, sin asumir que todo saldo negativo es un cobro. |

### 4.2 Reglas que necesitan lógica y transacciones

- Confirmar un documento requiere al menos una línea válida; guardar cabecera y detalles en una misma transacción.
- Calcular subtotales como cantidad por precio y redondear a dos decimales; total como suma de subtotales. No confiar en totales enviados por el navegador. Impuestos y descuentos adicionales quedan fuera de este primer cálculo académico.
- No mezclar importes de distintas monedas. Una nota de crédito pertenece al cliente y moneda de su venta.
- Aplicar un cobro solo a partidas del mismo cliente y moneda, de un mismo corte seleccionado; nunca sumar cortes históricos como si fueran deudas diferentes. La suma de aplicaciones no supera el cobro ni el saldo aplicable. Evitar doble aplicación mediante transacción y control de concurrencia.
- No restar otra vez un cobro de un saldo de cartera que ya lo incluye: las aplicaciones son trazabilidad de la demostración, no un segundo cálculo contable sobre el saldo importado.
- El acceso a visitas depende de las rutas autorizadas para el usuario autenticado. Actualmente la asignación está en VISITS_ROUTE_ACCESS del servidor; no existe aún una tabla de permisos por ruta. Su reemplazo por una tabla será una mejora posterior.
- No cambiar el contrato de los endpoints actuales al introducir el esquema nuevo. Mantener nombres de campos y validar equivalencia con datos ficticios.

### 4.3 Política de borrado del diseño objetivo

Todas las FK comerciales propuestas usarán **ON DELETE NO ACTION**. Así no se pierde una venta, visita o documento por borrar un cliente, ruta o producto.

| Tipo de información | Acción de la aplicación |
|---|---|
| Clientes, rutas, categorías, productos, bodegas y promociones | Desactivar; conservar las filas referenciadas. |
| Pedidos, ventas, cotizaciones y cobros confirmados | Cancelar/anular mediante estado; conservar historia. |
| Detalles de documentos | Editar o borrar únicamente si el documento admite edición; rechazar cambios sobre confirmados. |
| ClienteRuta, PromocionProducto y PromocionCliente | Quitar relaciones explícitamente solo si las reglas permiten el cambio. No borrar sus catálogos. |
| Cartera, notas de crédito y aplicaciones | Conservar para trazabilidad; las correcciones se diseñarán expresamente antes de habilitar escrituras. |

Para CHATBOT se conserva inicialmente el CASCADE sesión-mensajes ya existente. La interfaz no ofrecerá un borrado de sesiones persistidas hasta definir la política de conservación; limpiar el chat visible no equivale a borrarlas de SQL. Se propone agregar FK de usuario con NO ACTION en sesiones y mensajes, después de comprobar que no hay datos huérfanos. No se aplica ese cambio desde este documento.

## 5. Próximos pasos, en entregas pequeñas

1. **Completado:** modelo versionado, migración y datos ficticios de las primeras ocho tablas, comprobados en SQL local.
2. **Completado en SSMS:** registro dbo.__AcademicMigrations y repetición de la versión 001 comprobados en la base temporal. El ejecutor PowerShell sigue pendiente de prueba contra el motor.
3. **Completado:** migración 001 aplicada en DW_ISTMA para Clientes, Rutas, ClienteRuta, Visitas, Categorias, Productos, Bodegas y Existencias. La ampliación del resto del modelo sigue pendiente.
4. **Completado:** database/seeds/001_datos_academicos.sql, con fecha fija y registro transaccional de carga; database/tests/002_semilla.sql verifica los resultados después de repetirlo.
5. **Comprobado localmente:** pantalla /visits y adaptador académico del backend incorporados. Compilación, pruebas de servicio y SQL correctas; el autor confirmó login y consulta desde la interfaz. La suite HTTP automática sigue bloqueada en la terminal restringida. Ver docs/bitacora/semana-3.md.
6. Preparar backend y base accesibles desde el despliegue público por HTTPS. La instancia SQL de una PC y la vista estática actual de Vercel no resuelven esta entrega.
7. **Bitácora registrada:** docs/bitacora/semana-3.md. Publicación completa y release semana-3 siguen pendientes.

Las nuevas migraciones académicas y su guía están en database/ de este mismo repositorio, para que el evaluador pueda revisarlas. Los scripts originales de instalación y el servicio de ejecución siguen en el backend hermano. La guía explica el requisito de la base local marcada y cómo preparar una base temporal de prueba. El script semilla está en database/seeds/ y su comprobación en database/tests/.

La exigencia es **15 commits en total**, con al menos 3 en los últimos 10 días. Cada commit debe representar trabajo comprobable. Mantener en README el token académico requerido, que es distinto de cualquier contraseña o clave de API.

## Sesiones de acceso · avance 20

La tabla existente TBL_SESIONES de CHATBOT almacena accesos con Canal=AUTH, uno por login; CanalRef es un UUID y Contexto contiene version=1, expiresAt Unix y revokedAt. Se separan de los registros de conversación WEB/WHATSAPP. No almacena tokens JWT en claro. No se agregaron tablas ni restricciones: la relación Id_Usuario sigue sin FK en el esquema heredado, y su pertenencia se comprueba en servidor. No confundir estas filas de acceso con nuevas tablas del negocio ni con historial de mensajes. Ver [sesiones y logout](sesiones-y-logout.md).
# Extensión de operación · Semana 9

La migración `025_operacion_panel_avisos.sql` agrega dos tablas a DW_ISTMA académica:

```mermaid
erDiagram
    Ventas ||--o| NotificacionesVenta : genera
    NotificacionesVenta {
      uniqueidentifier Id PK
      int VentaId FK,UK
      int UsuarioId
      char Mes
      varchar Estado
      int Intentos
      datetime2 SiguienteIntentoEn
      uniqueidentifier LeaseToken
      datetime2 LeaseHasta
    }
    ErroresOperacion {
      bigint Id PK
      date DiaUTC
      varchar Origen
      varchar Ruta
      bigint Cantidad
      datetime2 PrimeroUTC
      datetime2 UltimoUTC
    }
```

`NotificacionesVenta.VentaId` es único y tiene FK sin cascada: no se puede borrar una venta con su trabajo pendiente. El trigger inserta un trabajo por nueva `VentaRegistro`; usuario identifica la cuenta del vendedor en CHATBOT y no tiene FK entre bases. CHECK restringe estados e intentos de 0 a 5. El worker reserva filas y solo finaliza con su token de reserva. `ErroresOperacion` tiene UNIQUE sobre día UTC, origen y ruta, con CHECK de origen/ruta y cantidad positiva; no almacena mensajes libres. No tiene FK porque cuenta fallos de infraestructura, incluso sin usuario. El inventario real de tablas y restricciones se regenera en `db-export.json`/`db-inventory.json`; su origen CI y el estado del código sin commit quedan explícitos.

## Suscripciones y entregas al celular · 12/12/2026

La migración 026 agrega `academico.PushDispositivos` (UUID PK, hash de endpoint UNIQUE, usuario/sesión, vencimiento, huella de credencial, claves públicas del navegador y estado) y `academico.PushAvisos` (UUID PK, FK a dispositivo y FK opcional a venta, tipo, estado, intentos, próxima ejecución y reserva). El índice filtrado UNIQUE sobre venta/dispositivo impide duplicar un aviso por reintento de la misma venta. Los CHECK restringen tipo, estado e intentos; no hay cascadas de borrado de ventas. Las referencias a usuario y sesión se validan en el servidor contra CHATBOT, sin FK entre bases. Cambiar de cuenta en un mismo dispositivo elimina los trabajos de la cuenta anterior antes de reasignar esa suscripción. No se otorga acceso directo a estas tablas al cliente: el backend ejecuta procedimientos con parámetros. El export incluye solo metadatos y cantidades de filas, sin endpoints ni claves individuales.

## Agenda, cotizaciones y cobros · 14/12/2026

Las migraciones 028/029 amplían las consultas 7, 8, 11 y 12. Son fuentes académicas nuevas; el export anterior no se presenta como si ya incluyera esta ampliación. Las relaciones siguientes son FK reales, sin cascada de borrado.

```mermaid
erDiagram
    Rutas ||--o{ AgendaVisitas : programa
    Clientes ||--o{ AgendaVisitas : pertenece
    AgendaVisitas o|--o| ResultadosVisita : cumplimiento
    Rutas ||--o{ ResultadosVisita : registra
    Clientes ||--o{ ResultadosVisita : recibe
    Ventas o|--o{ ResultadosVisita : venta_opcional
    Productos ||--o{ ReglasDescuento : condiciones
    Clientes ||--o{ Cotizaciones : solicita
    Rutas ||--o{ Cotizaciones : autoriza_consulta
    Vendedores ||--o{ Cotizaciones : atiende
    Pedidos o|--o{ Cotizaciones : convertido
    Cotizaciones ||--o{ CotizacionDetalle : contiene
    Productos ||--o{ CotizacionDetalle : producto
    Promociones o|--o{ CotizacionDetalle : referencia
    Clientes ||--o{ Cobros : paga
    Rutas ||--o{ Cobros : autoriza_consulta
    Vendedores ||--o{ Cobros : cobra
    Cobros ||--o{ CobroAplicaciones : aplica
    CarteraDocumentos ||--o{ CobroAplicaciones : recibe_pago
```

| Tabla | Campos y reglas |
| --- | --- |
| AgendaVisitas | Id int PK; RutaId/ClienteId int FK obligatorias; Fecha date; ActualizadoEn datetime2 UTC. UNIQUE sobre ruta, cliente y fecha. |
| ResultadosVisita | Id int PK; AgendaId int FK opcional con índice UNIQUE filtrado; RutaId/ClienteId FK; FechaHora datetime2 UTC; VentaId FK opcional; MotivoNoVenta nvarchar(200) opcional; ActualizadoEn UTC. CHECK exige motivo sin venta o venta sin motivo. |
| ReglasDescuento | Id int PK; ProductoId FK; CantidadMinima int positiva; HistorialMinimo decimal(18,3) no negativo; PorcentajeMaximo decimal(5,2) mayor que 0 y hasta 100; PermitePromocion/Activa bit; Desde/Hasta date; Descripcion nvarchar(200); ActualizadoEn UTC. UNIQUE sobre producto, cantidad y comienzo. Hasta no puede preceder Desde. |
| Cotizaciones | Numero nvarchar(40) PK; ClienteId/RutaId/VendedorId FK; Fecha/VigenteHasta date; Estado nvarchar(20) PENDIENTE/APROBADA/RECHAZADA; PedidoId FK opcional; AprobadoPor nvarchar(100) opcional; ActualizadoEn UTC. Vigencia posterior o igual a emisión; solo APROBADA puede tener PedidoId. |
| CotizacionDetalle | PK compuesta Cotizacion/ProductoId, ambas FK; Cantidad int positiva; Unidad nvarchar(20); PrecioUnitario decimal(18,2) positivo; DescuentoSolicitado decimal(5,2) de 0 a 100; DescuentoAprobado igual tipo/rango, nullable; PromocionId FK opcional. NULL no se interpreta como descuento aprobado. |
| Cobros | Numero nvarchar(40) PK; ClienteId/RutaId/VendedorId FK; Fecha date; Monto decimal(18,2) positivo; Metodo nvarchar(20) EFECTIVO/TRANSFERENCIA; Referencia nvarchar(100) nullable; ActualizadoEn UTC. Índice por ruta/fecha/cliente. |
| CobroAplicaciones | PK compuesta Recibo/Factura, ambas FK; Monto decimal(18,2) positivo. La semilla y las pruebas comprueban la suma respecto al recibo y la pertenencia al mismo cliente. No existe un formulario de escritura de cobros en esta entrega. |

Índices adicionales de ResultadosVisita por ruta/fecha/cliente y Cotizaciones por ruta/cliente/fecha. Los lectores del backend reciben SELECT sin nuevos permisos de escritura. Un documento con dependencias no se puede borrar por las FK NO ACTION. Las cantidades del export se regeneran desde SQL CI después del commit del backend; no se inventan conteos de Azure. Detalles del alcance en [consultas-doce-opciones.md](consultas-doce-opciones.md).

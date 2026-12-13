-- Verificación de solo lectura para la réplica académica y sus dos copias de prueba.
-- Ejecutar por separado en cada base desde su editor. No cambia conexiones ni datos.
SET NOCOUNT ON;
IF DB_NAME() NOT IN (N'CHATBOT', N'DW_ISTMA',
                    N'CHATBOT_RESTORE_20261213', N'DW_ISTMA_RESTORE_20261213')
    THROW 51000, 'Selecciona una de las cuatro bases de la prueba academica.', 1;

SELECT DB_NAME() AS BaseSeleccionada, SYSUTCDATETIME() AS VerificadoUTC,
       (SELECT COUNT(*) FROM sys.tables WHERE is_ms_shipped=0) AS Tablas,
       (SELECT COUNT(*) FROM sys.foreign_keys WHERE is_ms_shipped=0) AS Relaciones;

SELECT SCHEMA_NAME(schema_id) AS Esquema, name AS Tabla
FROM sys.tables WHERE is_ms_shipped=0 ORDER BY Esquema, Tabla;

-- Solo conteos: no devuelve contraseñas, sesiones, correos ni datos de clientes.
DECLARE @conteos nvarchar(max);
SELECT @conteos=STRING_AGG(CONVERT(nvarchar(max),
    N'SELECT N'''+REPLACE(SCHEMA_NAME(schema_id)+N'.'+name,'''','''''')+
    N''' AS Tabla, COUNT_BIG(*) AS Filas FROM '+
    QUOTENAME(SCHEMA_NAME(schema_id))+N'.'+QUOTENAME(name)),N' UNION ALL ')
FROM sys.tables WHERE is_ms_shipped=0;
IF @conteos IS NOT NULL EXEC sys.sp_executesql @conteos;

-- Comparar VentaId, bytes y SHA256 entre DW_ISTMA y su copia restaurada.
-- No descarga ni imprime la imagen del comprobante.
IF OBJECT_ID(N'academico.ComprobantesVenta',N'U') IS NOT NULL
    EXEC sys.sp_executesql N'SELECT TOP(1) VentaId,
        DATALENGTH(Contenido) AS Bytes,
        CONVERT(varchar(64),HASHBYTES(''SHA2_256'',Contenido),2) AS SHA256
        FROM academico.ComprobantesVenta ORDER BY VentaId;';

-- Comprobación de integridad; puede tardar. No es una restauración ni un backup.
DBCC CHECKDB WITH NO_INFOMSGS;

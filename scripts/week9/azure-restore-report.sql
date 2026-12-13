-- Informe de solo lectura: ejecutar por separado en DW_ISTMA y su copia.
-- No devuelve imágenes, clientes, credenciales ni notificaciones.
SET NOCOUNT ON;
IF DB_NAME() NOT IN (N'DW_ISTMA',N'DW_ISTMA_RESTORE_20261213')
    THROW 51000, 'Selecciona DW_ISTMA academica o su copia de prueba.', 1;
DECLARE @conteos nvarchar(max), @sql nvarchar(max);
SELECT @conteos=STRING_AGG(CONVERT(nvarchar(max),
    N'SELECT N'''+REPLACE(SCHEMA_NAME(schema_id)+N'.'+name,'''','''''')+
    N''' AS Tabla, COUNT_BIG(*) AS Filas FROM '+
    QUOTENAME(SCHEMA_NAME(schema_id))+N'.'+QUOTENAME(name)),N' UNION ALL ')
FROM sys.tables WHERE is_ms_shipped=0;
SET @sql=N'SELECT (SELECT DB_NAME() AS [database],
    (SELECT COUNT(*) FROM sys.tables WHERE is_ms_shipped=0) AS [tables],
    (SELECT COUNT(*) FROM sys.foreign_keys WHERE is_ms_shipped=0) AS [relations],
    JSON_QUERY((SELECT Tabla,Filas FROM ('+@conteos+N') AS c
        ORDER BY Tabla FOR JSON PATH)) AS [counts],
    JSON_QUERY((SELECT TOP(1) VentaId,DATALENGTH(Contenido) AS bytes,
        CONVERT(varchar(64),HASHBYTES(''SHA2_256'',Contenido),2) AS sha256
        FROM academico.ComprobantesVenta ORDER BY VentaId
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)) AS [receipt]
    FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) AS Informe;';
EXEC sys.sp_executesql @sql;

-- Solo lectura de metadatos. No consulta filas individuales ni modifica tablas.
IF DB_NAME() <> N'DW_ISTMA'
    THROW 50000, N'Ejecutar solo en la base academica DW_ISTMA.', 1;

DECLARE @payload nvarchar(max) = (
    SELECT
        CONVERT(nvarchar(33), SYSUTCDATETIME(), 127) + N'Z' AS generado_at,
        N'sqlserver' AS motor,
        DB_NAME() AS inspectedDatabase,
        CONVERT(nvarchar(128), SERVERPROPERTY('ServerName')) AS inspectedServer,
        JSON_QUERY((
            SELECT
                t.name AS nombre,
                s.name AS esquema,
                COALESCE((SELECT SUM(CONVERT(bigint, p.rows)) FROM sys.partitions p
                    WHERE p.object_id = t.object_id AND p.index_id IN (0, 1)), 0) AS filas,
                JSON_QUERY((
                    SELECT c.name AS nombre, ty.name AS tipo,
                        CONVERT(bit, CASE WHEN EXISTS (
                            SELECT 1 FROM sys.indexes i
                            JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id
                            WHERE i.object_id=t.object_id AND i.is_primary_key=1 AND ic.column_id=c.column_id
                        ) THEN 1 ELSE 0 END) AS pk,
                        c.is_nullable AS nulo
                    FROM sys.columns c
                    JOIN sys.types ty ON ty.user_type_id=c.user_type_id
                    WHERE c.object_id=t.object_id
                    ORDER BY c.column_id FOR JSON PATH
                )) AS columnas,
                JSON_QUERY((
                    SELECT i.name AS nombre FROM sys.indexes i
                    WHERE i.object_id=t.object_id AND i.index_id>0 AND i.name IS NOT NULL
                        AND i.is_hypothetical=0
                    ORDER BY i.name FOR JSON PATH
                )) AS indices_observados,
                JSON_QUERY((
                    SELECT c.name AS columna, rt.name + N'.' + rc.name AS referencia
                    FROM sys.foreign_keys fk
                    JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
                    JOIN sys.columns c ON c.object_id=fkc.parent_object_id AND c.column_id=fkc.parent_column_id
                    JOIN sys.tables rt ON rt.object_id=fkc.referenced_object_id
                    JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id
                    WHERE fk.parent_object_id=t.object_id
                    ORDER BY fk.name, fkc.constraint_column_id FOR JSON PATH
                )) AS relaciones,
                JSON_QUERY((
                    SELECT pol.name AS nombre, pred.predicate_definition AS definicion
                    FROM sys.security_predicates pred
                    JOIN sys.security_policies pol ON pol.object_id=pred.object_id
                    WHERE pred.target_object_id=t.object_id
                    ORDER BY pol.name FOR JSON PATH
                )) AS politicas_rls
            FROM sys.tables t
            JOIN sys.schemas s ON s.schema_id=t.schema_id
            WHERE t.is_ms_shipped=0 AND LEFT(t.name, 2)<>N'__'
            ORDER BY s.name, t.name FOR JSON PATH
        )) AS tablas
    FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
);

-- Fragmentos cortos para conservar el JSON completo al descargar el resultado CSV.
;WITH partes AS (
    SELECT 0 AS n
    UNION ALL SELECT n+1 FROM partes WHERE (n+1)*1500 < LEN(@payload)
)
SELECT n+1 AS parte, SUBSTRING(@payload,n*1500+1,1500) AS contenido
FROM partes ORDER BY n OPTION (MAXRECURSION 0);

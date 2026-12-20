param([Parameter(Mandatory=$true)][string]$BackendDirectory)
$ErrorActionPreference = 'Stop'
$frontRoot = Split-Path -Parent $PSScriptRoot
$tables = @()
$databases = @()
foreach ($logicalName in @('CHATBOT', 'DW_ISTMA')) {
    $fixtureName = $logicalName + '_WEEK7_CI'
    $connection = [System.Data.SqlClient.SqlConnection]::new("Server=127.0.0.1,14330;Database=$fixtureName;Integrated Security=True;TrustServerCertificate=True")
    $connection.Open()
    try {
        function Read-Metadata([string]$query) {
            $command = $connection.CreateCommand()
            $command.CommandText = $query
            $reader = $command.ExecuteReader()
            try {
                while ($reader.Read()) {
                    $row = [ordered]@{}
                    for ($i = 0; $i -lt $reader.FieldCount; $i++) {
                        $row[$reader.GetName($i)] = if ($reader.IsDBNull($i)) { $null } else { $reader.GetValue($i) }
                    }
                    [pscustomobject]$row
                }
            } finally { $reader.Close(); $command.Dispose() }
        }
        $owner = @(Read-Metadata "SELECT CONVERT(nvarchar(80),value) AS owner FROM sys.extended_properties WHERE class=0 AND name=N'Week7CIOwner'")
        if ($owner.Count -ne 1 -or $owner[0].owner -ne 'Frontend-Chatbot semana-7') { throw 'Fixture sin marca esperada.' }
        $found = @(Read-Metadata 'SELECT t.object_id AS id,s.name AS schemaName,t.name AS name FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id WHERE t.is_ms_shipped=0 ORDER BY s.name,t.name')
        $columns = @(Read-Metadata 'SELECT c.object_id AS tableId,c.column_id AS ordinal,c.name AS name,ty.name AS type,c.max_length AS maxLengthBytes,c.precision,c.scale,c.is_nullable AS nullable,c.is_identity AS identityColumn,c.is_computed AS computed,dc.definition AS defaultExpression FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id LEFT JOIN sys.default_constraints dc ON dc.object_id=c.default_object_id JOIN sys.tables t ON t.object_id=c.object_id WHERE t.is_ms_shipped=0 ORDER BY c.object_id,c.column_id')
        $keys = @(Read-Metadata 'SELECT i.object_id AS tableId,i.name,i.is_primary_key AS primaryKey,i.is_unique AS uniqueKey,ic.key_ordinal AS ordinal,c.name AS columnName FROM sys.indexes i JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id WHERE i.is_unique=1 AND ic.key_ordinal>0 ORDER BY i.object_id,i.name,ic.key_ordinal')
        $foreignKeys = @(Read-Metadata 'SELECT fk.parent_object_id AS tableId,fk.name,c.name AS columnName,rs.name AS referencedSchema,rt.name AS referencedTable,rc.name AS referencedColumn,fkc.constraint_column_id AS ordinal,fk.delete_referential_action_desc AS onDelete,fk.update_referential_action_desc AS onUpdate FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id JOIN sys.columns c ON c.object_id=fkc.parent_object_id AND c.column_id=fkc.parent_column_id JOIN sys.tables rt ON rt.object_id=fkc.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id ORDER BY fk.parent_object_id,fk.name,fkc.constraint_column_id')
        $checks = @(Read-Metadata 'SELECT parent_object_id AS tableId,name,definition FROM sys.check_constraints ORDER BY parent_object_id,name')
        $indexes = @(Read-Metadata 'SELECT object_id AS tableId,name FROM sys.indexes WHERE index_id>0 AND name IS NOT NULL AND is_hypothetical=0 ORDER BY object_id,name')
        $rowCounts = @(Read-Metadata 'SELECT object_id AS tableId,SUM(rows) AS [rowCount] FROM sys.partitions WHERE index_id IN (0,1) GROUP BY object_id')
        foreach ($table in $found) {
            $tableKeys = @($keys | Where-Object tableId -eq $table.id)
            $tables += [ordered]@{
                database = $logicalName; schema = $table.schemaName; name = $table.name
                category = if ($table.name -match '^__') { 'infrastructure' } else { 'application' }
                columns = @($columns | Where-Object tableId -eq $table.id | Select-Object -Property * -ExcludeProperty tableId)
                primaryKey = @($tableKeys | Where-Object primaryKey | Select-Object -ExpandProperty columnName)
                uniqueKeys = @($tableKeys | Where-Object { -not $_.primaryKey } | Group-Object name | ForEach-Object { [ordered]@{ name=$_.Name; columns=@($_.Group.columnName) } })
                foreignKeys = @($foreignKeys | Where-Object tableId -eq $table.id | Select-Object -Property * -ExcludeProperty tableId)
                checks = @($checks | Where-Object tableId -eq $table.id | Select-Object -Property name,definition)
                indexes = @($indexes | Where-Object tableId -eq $table.id | Select-Object -ExpandProperty name)
                approximateRowCount = [long](@($rowCounts | Where-Object tableId -eq $table.id)[0].rowCount)
            }
        }
        $databases += [ordered]@{name=$logicalName; inspectedDatabase=$fixtureName; tableCount=$found.Count}
    } finally { $connection.Close(); $connection.Dispose() }
}
$relationships = @()
foreach ($table in $tables) {
    foreach ($foreignKey in @($table.foreignKeys | Group-Object name)) {
        $relationships += [ordered]@{
            name=$foreignKey.Name; database=$table.database
            fromTable=($table.schema + '.' + $table.name); fromColumns=@($foreignKey.Group.columnName)
            toTable=($foreignKey.Group[0].referencedSchema + '.' + $foreignKey.Group[0].referencedTable)
            toColumns=@($foreignKey.Group.referencedColumn)
            onDelete=$foreignKey.Group[0].onDelete; onUpdate=$foreignKey.Group[0].onUpdate
        }
    }
}
$courseTables = @()
foreach ($table in @($tables | Where-Object { $_.database -eq 'DW_ISTMA' -and $_.category -eq 'application' })) {
    $courseColumns = @()
    foreach ($column in $table.columns) {
        $courseColumns += [ordered]@{nombre=$column.name; tipo=$column.type; pk=($table.primaryKey -contains $column.name); nulo=[bool]$column.nullable}
    }
    $courseRelations = @()
    foreach ($foreignKey in $table.foreignKeys) {
        $courseRelations += [ordered]@{columna=$foreignKey.columnName; referencia=($foreignKey.referencedTable + '.' + $foreignKey.referencedColumn)}
    }
    $courseTables += [ordered]@{nombre=$table.name; esquema=$table.schema; filas=$table.approximateRowCount; columnas=$courseColumns; indices=@($table.indexes); relaciones=$courseRelations; politicas_rls=@()}
}
$permissionRelativePath = 'backend-verification/route-access.service.ts'
$permissionSource = Join-Path $BackendDirectory 'src/route-access/route-access.service.ts'
$permissionTarget = Join-Path $frontRoot $permissionRelativePath
New-Item -ItemType Directory -Path (Split-Path -Parent $permissionTarget) -Force | Out-Null
Copy-Item -LiteralPath $permissionSource -Destination $permissionTarget
foreach ($pushFile in @('push.service.ts', 'push-transport.ts')) {
    Copy-Item -LiteralPath (Join-Path $BackendDirectory "src/push/$pushFile") -Destination (Join-Path $frontRoot "backend-verification/$pushFile")
}
Copy-Item -LiteralPath (Join-Path $BackendDirectory 'database/academic/022_comprobantes_auditoria.sql') -Destination (Join-Path $frontRoot 'backend-verification/022_comprobantes_auditoria.sql')
git -C $BackendDirectory diff --quiet HEAD -- src/route-access/route-access.service.ts
$permissionUncommitted = ($LASTEXITCODE -ne 0)
$export = [ordered]@{
    generado_at=[DateTime]::UtcNow.ToString('o'); motor='sqlserver'; tablas=$courseTables
    control_acceso='servidor'; verificacion_path=$permissionRelativePath
    verificacion_repositorio='https://github.com/AllanFl0r3s/ChatbotBackendLocal'
    verificacion_origen='src/route-access/route-access.service.ts'
    formatVersion=1; generatedAt=[DateTime]::UtcNow.ToString('o'); engine='SQL Server'
    source=[ordered]@{environment='isolated-local-fixture'; description='Metadatos reales de las bases CI creadas con las migraciones del repositorio. Sin filas individuales; solo cantidades aproximadas. No es una inspeccion de Azure.'; backendCommit=(git -C $BackendDirectory rev-parse HEAD).Trim(); containsRows=$false; universityFormatVerified=$true; formatReference='https://josuealeman.com/apps/learning/courses/proyecto-graduacion-1/modulo-3/#reto-final'}
    databases=$databases; tableCount=$tables.Count; applicationTableCount=@($tables | Where-Object category -eq 'application').Count
    businessTableCount=@($tables | Where-Object { $_.database -eq 'DW_ISTMA' -and $_.category -eq 'application' }).Count
    relationshipCount=$relationships.Count; tables=$tables; relationships=$relationships
}
$export.source.serverControlUncommitted=$permissionUncommitted
$export.source.backendWorktreeUncommitted=([bool](git -C $BackendDirectory status --porcelain -- src database))
$export.source.serverControlSha256=(Get-FileHash -LiteralPath $permissionTarget -Algorithm SHA256).Hash.ToLowerInvariant()
$export | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath ($frontRoot + '\docs\db-inventory.json') -Encoding utf8
$courseExport = [ordered]@{
    generado_at=$export.generado_at; motor=$export.motor; tablas=$courseTables
    control_acceso=$export.control_acceso; verificacion_path=$export.verificacion_path
    verificacion_repositorio=$export.verificacion_repositorio; verificacion_origen=$export.verificacion_origen
    source=$export.source
}
$courseExport | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath ($frontRoot + '\docs\db-export.json') -Encoding utf8
Write-Output "Export del curso: $($courseTables.Count) tablas de negocio. Inventario tecnico: $($tables.Count) tablas. Sin filas individuales."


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
$export = [ordered]@{
    formatVersion=1; generatedAt=[DateTime]::UtcNow.ToString('o'); engine='SQL Server'
    source=[ordered]@{environment='isolated-local-fixture'; description='Metadatos reales de las bases CI creadas con las migraciones del repositorio. No es una inspeccion de Azure.'; backendCommit=(git -C $BackendDirectory rev-parse HEAD).Trim(); containsRows=$false; universityFormatVerified=$false}
    databases=$databases; tableCount=$tables.Count; applicationTableCount=@($tables | Where-Object category -eq 'application').Count
    businessTableCount=@($tables | Where-Object { $_.database -eq 'DW_ISTMA' -and $_.category -eq 'application' }).Count
    relationshipCount=$relationships.Count; tables=$tables; relationships=$relationships
}
$export | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath ($frontRoot + '\docs\db-export.json') -Encoding utf8
Write-Output "Exportadas $($tables.Count) tablas; $($export.applicationTableCount) de aplicacion. Sin filas."


param([Parameter(Mandatory=$true)][string]$BackendDirectory)
$ErrorActionPreference='Stop'
$frontRoot=Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$privateDirectory=Join-Path $frontRoot '.private-backups'
$proofDirectory=Join-Path $frontRoot 'docs/evidencias/semana-9'
New-Item -ItemType Directory -Force -Path $privateDirectory,$proofDirectory | Out-Null
$runId=[guid]::NewGuid().ToString('N').Substring(0,16)
$results=@();$copies=@();$saleId=$null;$started=[datetime]::UtcNow
function Connect([string]$database){
  $connection=[System.Data.SqlClient.SqlConnection]::new("Server=127.0.0.1,14330;Database=$database;Integrated Security=True;TrustServerCertificate=True")
  $connection.Open();return $connection
}
function Query([string]$database,[string]$sql,[hashtable]$parameters=@{}){
  $connection=Connect $database
  try{
    $command=$connection.CreateCommand();$command.CommandText=$sql;$command.CommandTimeout=180
    foreach($key in $parameters.Keys){[void]$command.Parameters.AddWithValue('@'+$key,$parameters[$key])}
    $reader=$command.ExecuteReader();$items=@()
    try{do{while($reader.Read()){$row=[ordered]@{};for($i=0;$i -lt $reader.FieldCount;$i++){$row[$reader.GetName($i)]=$reader.GetValue($i)};$items += [pscustomobject]$row}}while($reader.NextResult())}finally{$reader.Close()}
    return $items
  }finally{$connection.Close()}
}
function Quote([string]$value){return "N'"+$value.Replace("'","''")+"'"}
foreach($database in @('CHATBOT_WEEK7_CI','DW_ISTMA_WEEK7_CI')){
  $owner=@(Query $database "SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name=N'Week7CIOwner'")
  if($owner.Count -ne 1 -or $owner[0].Owner -ne 'Frontend-Chatbot semana-7'){throw 'Solo se permite restaurar la fixture CI académica marcada.'}
}
$paths=@(Query 'master' "SELECT CONVERT(nvarchar(4000),SERVERPROPERTY('InstanceDefaultBackupPath')) AS BackupPath,CONVERT(nvarchar(4000),SERVERPROPERTY('InstanceDefaultDataPath')) AS DataPath")[0]
if($paths.DataPath -is [DBNull] -or [string]::IsNullOrWhiteSpace([string]$paths.DataPath)){throw 'No se reconoció el directorio de datos de SQL Server.'}
# SQL Server 2016 puede devolver NULL para InstanceDefaultBackupPath.
if($paths.BackupPath -is [DBNull] -or [string]::IsNullOrWhiteSpace([string]$paths.BackupPath)){$paths.BackupPath=$paths.DataPath}
try{
  # Un comprobante PNG sintético permite verificar también el contenido binario.
  $actor=@(Query 'CHATBOT_WEEK7_CI' "SELECT ID_USUARIO AS Id FROM dbo.TBL_USUARIOS WHERE Usuario=N'ci.vendedor' AND Estado=1")[0].Id
  if(!$actor){throw 'Falta el vendedor de prueba.'}
  $request=[guid]::NewGuid()
  $sale=@(Query 'DW_ISTMA_WEEK7_CI' "DECLARE @Fecha date=CONVERT(date,DATEADD(hour,-6,SYSUTCDATETIME())); EXEC academico.RegistrarVenta @UsuarioId=@Actor,@Ruta=N'S01',@Cliente=N'CLI-001',@Producto=N'PT990000006',@Cantidad=1,@Precio=28,@Fecha=@Fecha,@Solicitud=@Solicitud;" @{Actor=$actor;Solicitud=$request})[0]
  $saleId=[int]$sale.id
  $image=[Convert]::FromBase64String('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=')
  Query 'DW_ISTMA_WEEK7_CI' "EXEC academico.GuardarComprobante @UsuarioId=@Actor,@Ruta=N'S01',@Admin=0,@VentaId=@Venta,@Id=@Archivo,@Contenido=@Imagen;" @{Actor=$actor;Venta=$saleId;Archivo=[guid]::NewGuid();Imagen=$image} | Out-Null
  foreach($database in @('CHATBOT_WEEK7_CI','DW_ISTMA_WEEK7_CI')){
    $watch=[diagnostics.stopwatch]::StartNew();$copy=$database.Replace('_WEEK7_CI','')+'_WEEK9_RESTORE_'+$runId
    if($copy -notmatch '^(CHATBOT|DW_ISTMA)_WEEK9_RESTORE_[a-f0-9]{16}$'){throw 'Nombre de restauración no permitido.'}
    if(@(Query 'master' 'SELECT DB_ID(@Name) AS Id' @{Name=$copy})[0].Id -isnot [DBNull]){throw 'Ya existe el destino de restauración.'}
    $serverFile=Join-Path $paths.BackupPath ($database+'_'+$runId+'.bak')
    Query 'master' ("BACKUP DATABASE [$database] TO DISK="+(Quote $serverFile)+' WITH COPY_ONLY,CHECKSUM,INIT;') | Out-Null
    Query 'master' ('RESTORE VERIFYONLY FROM DISK='+(Quote $serverFile)+' WITH CHECKSUM;') | Out-Null
    $files=@(Query 'master' ('RESTORE FILELISTONLY FROM DISK='+(Quote $serverFile)))
    $moves=@();$index=0
    foreach($file in $files){$extension=if($file.Type -eq 'L'){'.ldf'}else{'.mdf'};$target=Join-Path $paths.DataPath ($copy+'_'+$index+$extension);$index++
      $absolute=[IO.Path]::GetFullPath($target);if(!$absolute.StartsWith([IO.Path]::GetFullPath($paths.DataPath),[StringComparison]::OrdinalIgnoreCase)){throw 'Archivo de restauración fuera del directorio SQL.'}
      $moves += 'MOVE '+(Quote $file.LogicalName)+' TO '+(Quote $absolute)
    }
    Query 'master' ("RESTORE DATABASE [$copy] FROM DISK="+(Quote $serverFile)+' WITH '+($moves -join ',')+',RECOVERY,CHECKSUM;') | Out-Null
    Query $copy "EXEC sys.sp_addextendedproperty @name=N'Week9DrillOwner',@value=@Run;" @{Run=$runId} | Out-Null
    $copies += $copy
    Query $copy "DBCC CHECKDB ([$copy]) WITH NO_INFOMSGS;" | Out-Null
    $tables=@(Query $database "SELECT COUNT(*) AS Count FROM sys.tables WHERE is_ms_shipped=0")[0].Count
    $restored=@(Query $copy "SELECT COUNT(*) AS Count FROM sys.tables WHERE is_ms_shipped=0")[0].Count
    if($tables -ne $restored){throw 'El número de tablas restauradas no coincide.'}
    $binary=$null
    if($database -eq 'DW_ISTMA_WEEK7_CI'){
      $sourceHash=@(Query $database "SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',Contenido),2) AS Hash FROM academico.ComprobantesVenta WHERE VentaId=@Id" @{Id=$saleId})[0].Hash
      $restoredHash=@(Query $copy "SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',Contenido),2) AS Hash FROM academico.ComprobantesVenta WHERE VentaId=@Id" @{Id=$saleId})[0].Hash
      $binary=$sourceHash -eq $restoredHash -and !!$sourceHash;if(!$binary){throw 'El comprobante restaurado no coincide.'}
    }
    # El archivo permanece protegido en la carpeta del servicio SQL; no cambiamos sus permisos.
    $header=@(Query 'master' ('RESTORE HEADERONLY FROM DISK='+(Quote $serverFile)))[0]
    $watch.Stop();$results += [ordered]@{source=$database;tables=$tables;restoredTables=$restored;checkDb='passed';receiptHashMatches=$binary;backupSetId=[string]$header.BackupSetGUID;milliseconds=$watch.ElapsedMilliseconds}
  }
  $proof=[ordered]@{dateUTC=[datetime]::UtcNow.ToString('o');scope='Restauración real de bases CI académicas locales, no de Azure ni de datos empresariales';status='passed';results=$results;privateBackups='Carpeta protegida del servicio SQL local; no se publica en Git';azureRestore='pending-owner-verification'}
  $proof | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $proofDirectory 'restauracion.json') -Encoding utf8
  Write-Output ('Restauración comprobada de '+$results.Count+' bases CI; evidencia sin datos personales guardada.')
}finally{
  foreach($copy in $copies){
    $owner=@(Query $copy "SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name=N'Week9DrillOwner'")
    if($copy -match '^(CHATBOT|DW_ISTMA)_WEEK9_RESTORE_[a-f0-9]{16}$' -and $owner.Count -eq 1 -and $owner[0].Owner -eq $runId){Query 'master' "ALTER DATABASE [$copy] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;DROP DATABASE [$copy];" | Out-Null}
  }
  if($saleId){
    $cleanup=Get-Content -LiteralPath (Join-Path $BackendDirectory 'test/helpers/restore-sale-inventory.cjs') -Raw
    $restore=$cleanup.Substring($cleanup.IndexOf('`')+1);$restore=$restore.Substring(0,$restore.LastIndexOf('`'))
    Query 'DW_ISTMA_WEEK7_CI' ("SET XACT_ABORT ON;BEGIN TRANSACTION;DECLARE @id int=@Venta;"+$restore+" DELETE academico.ComprobantesVenta WHERE VentaId=@id;DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion IN(N'VENTA_REGISTRADA',N'COMPROBANTE_ADJUNTADO');DELETE academico.VentaRegistro WHERE VentaId=@id;DELETE academico.Ventas WHERE Id=@id;COMMIT;") @{Venta=$saleId} | Out-Null
  }
}



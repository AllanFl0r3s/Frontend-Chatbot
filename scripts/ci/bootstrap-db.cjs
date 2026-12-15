// Adaptador exclusivo de CI: ejecuta los cuerpos de las migraciones en dos bases *_WEEK7_CI.
// Los archivos originales y sus protecciones de producción no se alteran.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const config = require('./environment.cjs');
const load = createRequire(path.join(config.backend, 'package.json'));
const mssql = load('mssql');
const bcrypt = load('bcrypt');

function bodies(source) {
  const result = [], pattern = /\bEXEC\s*\(\s*N'/gi;
  let match;
  while ((match = pattern.exec(source))) {
    let index = pattern.lastIndex, text = '', closed = false;
    for (; index < source.length; index++) {
      if (source[index] !== "'") { text += source[index]; continue; }
      if (source[index + 1] === "'") { text += "'"; index++; continue; }
      closed = true; break;
    }
    if (!closed || !/^\s*\)/.test(source.slice(index + 1))) throw Error('Forma inesperada de migración SQL.');
    result.push(text); pattern.lastIndex = index + 2;
  }
  return result;
}
function migration(file, mode = 'exec', index = 0) {
  const source = fs.readFileSync(path.join(config.backend, file), 'utf8');
  const body = mode === 'transaction' ? source.slice(source.indexOf('BEGIN TRY')) : bodies(source)[index];
  if (!body || (mode === 'transaction' && !source.includes('BEGIN TRY'))) throw Error('No se encontró el cuerpo de ' + file);
  return 'SET NOCOUNT ON; SET XACT_ABORT ON; SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON;\n' +
    body.replaceAll('DEMOSTRACION AZURE - DATOS FICTICIOS', 'PRUEBAS CI - DATOS FICTICIOS');
}
async function connect(database) { return new mssql.ConnectionPool({ ...config.sql, database }).connect(); }
async function ownedDatabase(name) {
  if (!Object.values(config.databases).includes(name)) throw Error('Base no autorizada para CI.');
  const master = await connect('master');
  try {
    const found = await master.request().input('name', name).query('SELECT DB_ID(@name) AS id');
    if (!found.recordset[0].id) await master.request().query(`CREATE DATABASE [${name}]`);
  } finally { await master.close(); }
  const db = await connect(name);
  const marker = await db.request().query("SELECT CONVERT(nvarchar(80),value) AS value FROM sys.extended_properties WHERE class=0 AND name=N'Week7CIOwner'");
  if (!marker.recordset.length) {
    const tables = await db.request().query('SELECT COUNT(*) AS count FROM sys.tables WHERE is_ms_shipped=0');
    if (tables.recordset[0].count) { await db.close(); throw Error('Se rechaza una base existente sin marca de CI.'); }
    await db.request().query("EXEC sys.sp_addextendedproperty @name=N'Week7CIOwner',@value=N'Frontend-Chatbot semana-7';");
  } else if (marker.recordset[0].value !== 'Frontend-Chatbot semana-7') { await db.close(); throw Error('La base pertenece a otro entorno.'); }
  return db;
}
(async () => {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    try { const db = await connect('master'); await db.close(); ready = true; break; }
    catch { await new Promise(resolve => setTimeout(resolve, 2000)); }
  }
  if (!ready) throw Error('SQL de pruebas no respondió.');
  const auth = await ownedDatabase(config.databases.auth);
  try {
    await auth.request().batch(migration('database/azure/01_CHATBOT.sql'));
    await auth.request().batch(migration('database/academic/010_CHATBOT_rutas_usuarios.sql', 'transaction'));
    const roles = await auth.request().query('SELECT COUNT(*) AS count FROM dbo.TBL_ROLES');
    if (!roles.recordset[0].count) await auth.request().query("INSERT dbo.TBL_ROLES(Nombre,Estado_Rol) VALUES(N'ADMINISTRADOR',1),(N'USUARIO',1)");
    await auth.request().query(`
      IF EXISTS(SELECT 1 FROM dbo.TBL_ROLES WHERE ID_ROL=3 AND Nombre<>N'SUPERVISOR')
        THROW 54500,N'Rol 3 inesperado en fixture CI.',1;
      IF NOT EXISTS(SELECT 1 FROM dbo.TBL_ROLES WHERE ID_ROL=3) BEGIN
        SET IDENTITY_INSERT dbo.TBL_ROLES ON;
        INSERT dbo.TBL_ROLES(ID_ROL,Nombre,Estado_Rol) VALUES(3,N'SUPERVISOR',1);
        SET IDENTITY_INSERT dbo.TBL_ROLES OFF;
      END;`);
    const hash = await bcrypt.hash('SoloPruebaCI-2026!', 10);
    for (const [username, role] of [['ci.admin', 1], ['ci.vendedor', 2], ['ci.supervisor', 3], ['ci.otro', 2]]) {
      await auth.request().input('username', username).input('hash', hash).input('role', role).query(`
        IF NOT EXISTS(SELECT 1 FROM dbo.TBL_USUARIOS WHERE Usuario=@username)
        INSERT dbo.TBL_USUARIOS(Id_Rol,Nombre,Usuario,Email,PasswordHash,Estado,RutaCodigo,RutaGestionada)
        VALUES(@role,@username,@username,@username+'@example.invalid',@hash,1,'S01',1);`);
    }
  } finally { await auth.close(); }
  const business = await ownedDatabase(config.databases.business);
  try {
    await business.request().batch(migration('database/azure/02_DW_ISTMA_esquema.sql', 'exec', 1));
    for (const file of ['database/azure/03_DW_ISTMA_semilla.sql','database/azure/06_DW_ISTMA_stock_chat.sql',
      'database/azure/09_DW_ISTMA_catalogo_istmania.sql','database/academic/004_menu_completo.sql'])
      await business.request().batch(migration(file));
    await business.request().batch(migration('database/academic/006_historial_promociones.sql', 'transaction'));
    for (const file of ['database/academic/008_vendedores_S01_S10.sql','database/academic/009_solo_zona_norte.sql',
      'database/academic/011_cortes_cartera_navidad.sql','database/academic/013_cincuenta_pulperias.sql'])
      await business.request().batch(migration(file));
    // La 015 admite expresamente este fixture con su marca de propiedad.
    await business.request().batch(fs.readFileSync(path.join(config.backend,'database/academic/015_metricas_compras.sql'),'utf8'));
    for (const file of ['017_crear_clientes.sql','018_metricas_productos.sql','019_registrar_ventas.sql','022_comprobantes_auditoria.sql','023_ubicacion_clientes.sql','024_ventas_inventario.sql','025_operacion_panel_avisos.sql','026_avisos_push.sql','027_metricas_permisos_ubicacion.sql','028_consultas_comerciales.sql','029_semilla_consultas_comerciales.sql'])
      await business.request().batch(fs.readFileSync(path.join(config.backend,'database/academic',file),'utf8'));
    // Capacidad exclusiva de CI para recorridos de top de productos con miles de unidades.
    // Una sola vez; nunca se aplica esta cantidad a Azure ni se reinician saldos al repetir bootstrap.
    await business.request().batch(`SET XACT_ABORT ON; BEGIN TRANSACTION;
      IF NOT EXISTS(SELECT 1 FROM dbo.__AcademicSeeds WHERE Nombre=N'ci_inventario_024')
      BEGIN
        UPDATE e SET Cantidad=100000 FROM academico.Existencias e
        JOIN academico.Bodegas b ON b.Id=e.BodegaId WHERE b.Codigo=N'DEMO-CENTRAL';
        INSERT dbo.__AcademicSeeds(Nombre,FechaDatos) VALUES(N'ci_inventario_024','20261127');
      END; COMMIT;`);
    // Una base CI nueva solo trae ventas de S08. El reporte global necesita otra ruta.
    await business.request().batch(`
      IF NOT EXISTS(SELECT 1 FROM academico.Ventas s
        JOIN academico.Clientes c ON c.Id=s.ClienteId
        JOIN dbo.VWchatbot_VENTA_PRODUCTOS p ON p.ProductId=s.ProductoId
        JOIN academico.Vendedores v ON v.Id=s.VendedorId
        WHERE c.Codigo='CLI-001' AND p.ProductCode='PT990000001' AND v.Codigo='S01'
          AND s.Fecha=CONVERT(date,'20261115',112) AND s.Cantidad=1 AND s.PrecioUnitario=1)
      INSERT academico.Ventas(ProductoId,VendedorId,ClienteId,Fecha,Cantidad,PrecioUnitario,Impuesto,DescuentoNormal,DescuentoEspecial)
      SELECT p.ProductId,v.Id,c.Id,CONVERT(date,'20261115',112),1,1,0,0,0
      FROM dbo.VWchatbot_VENTA_PRODUCTOS p CROSS JOIN academico.Vendedores v CROSS JOIN academico.Clientes c
      WHERE p.ProductCode='PT990000001' AND v.Codigo='S01' AND c.Codigo='CLI-001';
    `);
    const coverage = await business.request().query(`SELECT DISTINCT cr.Route
      FROM dbo.VWchatbot_METRICAS_COMPRAS s JOIN dbo.VWchatbot_CLIENTES_RUTA cr ON cr.ClientCode=s.ClientCode
      WHERE cr.Route IN ('S01','S08') AND s.PurchaseDate BETWEEN '20261101' AND '20261130'`);
    if (coverage.recordset.length !== 2) throw Error('El fixture de metricas necesita ventas de S01 y S08.');
    const count = await business.request().query('SELECT COUNT(*) AS count FROM academico.VendedorClientes');
    if (count.recordset[0].count !== 50) throw Error('La fixture debe tener 50 pulperías.');
  } finally { await business.close(); }
  console.log('Fixture CI lista: dos bases aisladas, cuatro cuentas de tres roles y 50 pulperías.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });

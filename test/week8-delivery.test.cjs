const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawnSync}=require('node:child_process');

test('el export contiene tablas fisicas y relaciones consistentes, sin filas',()=>{
  const schema=JSON.parse(fs.readFileSync('docs/db-inventory.json','utf8').replace(/^\uFEFF/,''));
  assert.equal(schema.source.containsRows,false);
  assert.ok(schema.tables.length>=20);
  assert.ok(schema.businessTableCount>=20);
  assert.ok(schema.relationships.length>=7);
  assert.equal(schema.tableCount,schema.tables.length);
  assert.equal(schema.relationshipCount,schema.relationships.length);
  const tables=new Map(schema.tables.map(table=>[table.database+'.'+table.schema+'.'+table.name,table]));
  assert.equal(tables.size,schema.tables.length);
  for(const table of schema.tables){
    assert.ok(table.columns.length>0);
    assert.equal(table.rows,undefined);
    for(const column of table.primaryKey) assert.ok(table.columns.some(item=>item.name===column));
  }
  for(const fk of schema.relationships){
    const from=tables.get(fk.database+'.'+fk.fromTable),to=tables.get(fk.database+'.'+fk.toTable);
    assert.ok(from && to, fk.name);
    assert.equal(fk.fromColumns.length,fk.toColumns.length);
    fk.fromColumns.forEach(name=>assert.ok(from.columns.some(item=>item.name===name)));
    fk.toColumns.forEach(name=>assert.ok(to.columns.some(item=>item.name===name)));
  }
});

test('el release no se publica desde una terminal local',()=>{
  const result=spawnSync(process.execPath,['scripts/ci/release-week8.cjs'],{
    env:{...process.env,GITHUB_ACTIONS:'false'},encoding:'utf8',timeout:5000,
  });
  assert.equal(result.status,1);
  assert.match(result.stderr,/Ejecutar desde Actions/);
});

test('el formato del modulo 3 contiene negocio, datos, indices y control de acceso comprobable',()=>{
  const schema=JSON.parse(fs.readFileSync('docs/db-export.json','utf8').replace(/^\uFEFF/,''));
  assert.equal(schema.motor,'sqlserver');
  assert.ok(Date.now()-Date.parse(schema.generado_at)<45*24*60*60*1000);
  const inventory=JSON.parse(fs.readFileSync('docs/db-inventory.json','utf8').replace(/^\uFEFF/,''));
  assert.equal(schema.tablas.length,inventory.businessTableCount);
  assert.ok(schema.tablas.length>=20);
  assert.ok(schema.tablas.filter(table=>table.filas>0).length>=3);
  assert.ok(schema.tablas.some(table=>table.indices.length>0));
  const tables=new Map(schema.tablas.map(table=>[table.nombre,table]));
  let relationships=0;
  for(const table of schema.tablas){
    assert.ok(!table.nombre.startsWith('TBL_') && !table.nombre.startsWith('__'));
    assert.ok(table.columnas.some(column=>column.pk===true));
    assert.ok(Number.isSafeInteger(table.filas) && table.filas>=0);
    assert.deepEqual(table.politicas_rls,[]);
    for(const relation of table.relaciones){
      const [target,column]=relation.referencia.split('.');
      assert.ok(tables.get(target)?.columnas.some(item=>item.nombre===column));
      assert.ok(table.columnas.some(item=>item.nombre===relation.columna));
      relationships++;
    }
  }
  assert.ok(relationships>=7);
  assert.equal(schema.control_acceso,'servidor');
  assert.ok(fs.existsSync(schema.verificacion_path));
});

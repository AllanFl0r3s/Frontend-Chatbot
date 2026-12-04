const fs=require('node:fs'),path=require('node:path');
const backend=process.env.BACKEND_DIR;
if(!backend)throw Error('Falta BACKEND_DIR para verificar el codigo del servidor.');
const original=fs.readFileSync(path.join(backend,'src/route-access/route-access.service.ts'));
if(!original.toString('utf8').includes('resolveReport('))throw Error('El SHA de backend-ref aun no incluye metricas de administracion. Publicar primero el backend y actualizar su SHA.');
const snapshot=fs.readFileSync('backend-verification/route-access.service.ts');
// Git puede normalizar CRLF al hacer checkout en Windows.
const normalize=buffer=>buffer.toString('utf8').replace(/\r\n/g,'\n');
if(normalize(original)!==normalize(snapshot))throw Error('El control exportado no coincide con el backend fijado por SHA. Regenerar el export.');
console.log('Control de ruta coincide con el backend del pipeline.');

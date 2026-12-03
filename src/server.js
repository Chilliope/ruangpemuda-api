import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase,closeDatabase } from './config/database.js';
let server;
async function main(){try{await connectDatabase();server=app.listen(env.port,()=>console.log(env.appName+' listening on '+env.port));process.once('SIGINT',async()=>{server.close();await closeDatabase();process.exit(0)});}catch(error){console.error(error);await closeDatabase();process.exit(1)}}
main();

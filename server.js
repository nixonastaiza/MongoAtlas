const { MongoClient } = require('mongodb');


const url = process.env.MONGO_URI || 'mongodb://admin:Condor1002877424@ac-mwmv2wh-shard-00-00.dblznf8.mongodb.net:27017,ac-mwmv2wh-shard-00-01.dblznf8.mongodb.net:27017,ac-mwmv2wh-shard-00-02.dblznf8.mongodb.net:27017/?ssl=true&replicaSet=atlas-10cf5v-shard-0&authSource=admin&retryWrites=true&w=majority&appName=MongoDB01';
const client = new MongoClient(url);
const dbName = 'prueba';

async function main() {
    try {
        await client.connect();
        console.log('✅ Conectado a MongoDB');

        const db = client.db(dbName);

        if (!db) {
            throw new Error('No se pudo conectar a la base de datos');
        }

        const usuarios = db.collection('usuarios');

        // INSERTAR
        const insertResult = await usuarios.insertOne({
            nombre: "Nuevo Usuario",
            email: "nuevo@gmail.com",
            edad: 20
        });

        console.log('✅ Insertado:', insertResult.insertedId);

        // LEER
        const datos = await usuarios.find().toArray();
        console.log('📄 Usuarios:', datos);

        // ACTUALIZAR
        await usuarios.updateOne(
            { _id: insertResult.insertedId },
            { $set: { nombre: "Usuario Actualizado" } }
        );

        console.log('✏ Documento actualizado');

        // ELIMINAR
        await usuarios.deleteOne({
            _id: insertResult.insertedId
        });

        console.log('🗑 Documento eliminado');

    } catch (error) {
        console.log('❌ Error:', error);
    } finally {
        await client.close();
        console.log('🔌 Conexión cerrada');
    }
}

main();
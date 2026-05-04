const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const url = process.env.MONGO_URI || 'mongodb://admin:Condor1002877424@ac-mwmv2wh-shard-00-00.dblznf8.mongodb.net:27017,ac-mwmv2wh-shard-00-01.dblznf8.mongodb.net:27017,ac-mwmv2wh-shard-00-02.dblznf8.mongodb.net:27017/?ssl=true&replicaSet=atlas-10cf5v-shard-0&authSource=admin&retryWrites=true&w=majority&appName=MongoDB01';
const client = new MongoClient(url, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
});
const dbName = 'prueba';

let db;

async function conectar() {
    await client.connect();
    db = client.db(dbName);
    console.log('✅ Servidor conectado a MongoDB ReplicaSet (RP)');
}

// ─── PACIENTES ──────────────────────────────────────────

// Listar todos los pacientes
app.get('/api/pacientes', async (req, res) => {
    try {
        const lista = await db.collection('pacientes').find().sort({ _id: -1 }).toArray();
        res.json(lista);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Crear paciente
app.post('/api/pacientes', async (req, res) => {
    try {
        const paciente = {
            ...req.body,
            creadoEn: new Date()
        };
        const result = await db.collection('pacientes').insertOne(paciente);
        res.json({ insertedId: result.insertedId, ...paciente });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Actualizar paciente
app.put('/api/pacientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('pacientes').updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
        );
        res.json({ msg: 'Paciente actualizado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Eliminar paciente
app.delete('/api/pacientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('pacientes').deleteOne({ _id: new ObjectId(id) });
        res.json({ msg: 'Paciente eliminado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── CITAS ───────────────────────────────────────────────

// Listar todas las citas
app.get('/api/citas', async (req, res) => {
    try {
        const lista = await db.collection('citas').find().sort({ _id: -1 }).toArray();
        res.json(lista);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Crear cita
app.post('/api/citas', async (req, res) => {
    try {
        const cita = {
            ...req.body,
            estado: 'Pendiente',
            creadoEn: new Date()
        };
        const result = await db.collection('citas').insertOne(cita);
        res.json({ insertedId: result.insertedId, ...cita });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Actualizar estado de cita
app.put('/api/citas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('citas').updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
        );
        res.json({ msg: 'Cita actualizada' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Eliminar cita
app.delete('/api/citas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('citas').deleteOne({ _id: new ObjectId(id) });
        res.json({ msg: 'Cita eliminada' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── FACTURAS ────────────────────────────────────────────

// Listar todas las facturas
app.get('/api/facturas', async (req, res) => {
    try {
        const lista = await db.collection('facturas').find().sort({ _id: -1 }).toArray();
        res.json(lista);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Crear factura
app.post('/api/facturas', async (req, res) => {
    try {
        // Número de factura correlativo
        const count = await db.collection('facturas').countDocuments();
        const factura = {
            ...req.body,
            numeroFactura: `FAC-${String(count + 1).padStart(4, '0')}`,
            fechaEmision: new Date(),
            estado: 'Emitida'
        };
        const result = await db.collection('facturas').insertOne(factura);
        res.json({ insertedId: result.insertedId, ...factura });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Eliminar factura
app.delete('/api/facturas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('facturas').deleteOne({ _id: new ObjectId(id) });
        res.json({ msg: 'Factura eliminada' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Actualizar factura
app.put('/api/facturas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const bodySinId = { ...req.body };
        delete bodySinId._id; // Evitar que modifiquen la llave primaria por error
        await db.collection('facturas').updateOne(
            { _id: new ObjectId(id) },
            { $set: bodySinId }
        );
        res.json({ msg: 'Factura actualizada' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── ESTADO DE MONGODB ATLAS ──────────────────────────────
app.get('/api/status', async (req, res) => {
    try {
        await client.db('admin').command({ ping: 1 });
        res.json({ 
            members: [
                { name: 'MongoDB Atlas', state: 'PRIMARY', health: 1 }
            ] 
        });
    } catch (err) {
        res.json({ 
            members: [
                { name: 'MongoDB Atlas', state: 'DOWN', health: 0 }
            ] 
        });
    }
});

// ─── INICIO ──────────────────────────────────────────────
const PORT = 3000;
conectar().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor web en http://localhost:${PORT}`);
        console.log('📋 Sistema de Facturación de Citas Médicas listo');
    });
}).catch(err => {
    console.error('❌ Error al conectar:', err);
    process.exit(1);
});

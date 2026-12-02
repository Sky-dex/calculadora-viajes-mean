import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import Viaje from './models/Viaje.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Ruta base para verificar que el servidor en Vercel está activo
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'calculadora-viajes-api' });
});


// [GET] Obtener viajes filtrados por UID
app.get('/api/viajes', async (req, res) => {
  try {
    const { uid } = req.query;
    if (!uid) return res.status(400).json({ error: 'Missing uid' });

    const viajes = await Viaje.find({ user_id: uid });
    res.json(viajes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// [POST] Guardar nuevo viaje
app.post('/api/viajes', async (req, res) => {
  try {
    if (!req.body.user_id) return res.status(400).json({ error: 'Missing user_id' });

    const nuevoViaje = new Viaje(req.body);
    const guardado = await nuevoViaje.save();
    res.status(201).json(guardado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// [PUT] Actualizar viaje
app.put('/api/viajes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: 'Missing user_id' });

    const actualizado = await Viaje.findOneAndUpdate(
      { _id: id, user_id },
      req.body,
      { new: true }
    );
    if (!actualizado) return res.status(404).json({ error: 'Viaje no encontrado' });

    res.json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// [DELETE] Eliminar viaje
app.delete('/api/viajes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: 'Missing user_id' });

    const eliminado = await Viaje.findOneAndDelete({ _id: id, user_id });
    if (!eliminado) return res.status(404).json({ error: 'Viaje no encontrado' });

    res.json({ message: 'Viaje eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Conectado a MongoDB Atlas');
    if (!process.env.VERCEL) {
      app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
      });
    }
  })
  .catch((err) => {
    console.error('Error conectando a MongoDB Atlas:', err.message);
  });

export default app;
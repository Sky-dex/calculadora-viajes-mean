import mongoose from 'mongoose';

const viajeSchema = new mongoose.Schema({
  user_id: { type: String, required: true }, // UID de Firebase para separar cuentas
  destino: { type: String, required: true },
  fecha: { type: String, required: true },
  dias: { type: Number, required: true },
  transporte: { type: Number, default: 0 },
  hospedaje: { type: Number, default: 0 },
  alimentacion: { type: Number, default: 0 },
  extras: { type: Number, default: 0 },
  costoVariable: { type: Number, default: 0 },
  costoFijo: { type: Number, default: 0 },
  costoTotal: { type: Number, default: 0 },
  costoPorDia: { type: Number, default: 0 }
}, {
  timestamps: true
});

export default mongoose.model('Viaje', viajeSchema);
import express, { NextFunction, Request, Response } from 'express';
import { getSlots, bookSlotAvailable } from './controllers/slots.controller';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});


//Rutas

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Hola!' });
});

app.get('/slots', async (req: Request, res: Response) => {
  await getSlots(req, res);
});

app.post('/slots/book', async (req: Request, res: Response) => {
  await bookSlotAvailable(req, res);
});
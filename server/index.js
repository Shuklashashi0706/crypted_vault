import express from 'express';
import cors from 'cors';
import { MONGODB_URL, PORT } from './config/serverConfig.js';
import { connectDB } from './db/connect.js';
import authenticationRoute from './routes/authenticationRoute.js';
import uploadImageRoute from './routes/uploadImageRoute.js';
import getImageRoute from './routes/getImageRoute.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', authenticationRoute);
app.use('/api', uploadImageRoute);
app.use('/api', getImageRoute);

async function serverStart() {
  try {
    await connectDB(MONGODB_URL);
    console.log('Connected to database');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
}

serverStart();

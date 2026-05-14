import express from 'express';
import type { Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(bodyParser.json());
app.use(cors());
dotenv.config();

// register routes
app.use("/api", routes);

app.get('/', (req:Request, res:Response) => {
    res.json({message: 'Welcome to Vali Matka API'});
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
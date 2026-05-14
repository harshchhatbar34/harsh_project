import express from 'express';
// import bodyParser from 'body-parser';
// import cors from 'cors';
import dotenv from 'dotenv';
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
// app.use(bodyParser.json());
// app.use(cors());
dotenv.config();
app.get('/', (req, res) => {
    // res.send('Welcome to Vali Matka API');
    res.json({ message: 'Welcome to Vali Matka API' });
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

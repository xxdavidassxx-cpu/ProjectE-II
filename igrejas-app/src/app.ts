import express from 'express';
import { json } from 'body-parser';
import { igrejasRouter } from './routes/igrejas';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(json());
app.use('/api/igrejas', igrejasRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
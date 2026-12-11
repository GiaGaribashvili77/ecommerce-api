const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const indexRouter = require('./routes/index');

const app = express();
const port = process.env.PORT || 3000;

// Lets Express read JSON from request bodies
app.use(express.json());

app.use('/', indexRouter);

// Start the server only after the database is connected
connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Listening on port ${port}`);
    });
});
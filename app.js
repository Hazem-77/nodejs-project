const express = require("express");
const mongoose = require("mongoose");
const env = require('dotenv').config();

const app = express();

const PORT = process.env.PORT || 4000;

const authRouter = require('./Routes/auth')

//body parser middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskmanager' )

.then(() => console.log("MongoDB Connected Successfully!"))
    .catch(err => console.log("MongoDB connection Error: ", err))

app.use('/api/auth', authRouter);



app.listen(PORT, console.log("Server is running on Port 4000"))





const express = require('express');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const cookieSession = require('cookie-session');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes.js');
require('dotenv').config();


require('./config/passportGoogle')(passport);
require('./config/passportGithub')(passport);

const app = express();
connectDB();

app.use(express.json());
app.use(cookieParser());
app.use(cookieSession({
  name: 'session',
  keys: [process.env.JWT_SECRET_KEY],
  maxAge: 24 * 60 * 60 * 1000
}));
app.use(passport.initialize());
const corsOptions = {
  origin: 'http://localhost:3000', 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

app.use('/auth', authRoutes);
app.use("/notes", noteRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

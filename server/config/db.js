const mongoose = require('mongoose');

const connectDB = async() =>{
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Mongo Connected');
    }
    catch(error){
        console.error('Mongo not connected');
        process.exit(1);
    }
};

module.exports = connectDB;
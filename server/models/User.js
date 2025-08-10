const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  provider: String,
  providerId: String,
  name: String,
  email: { type: String, required: true, unique: true },
  avatar: String,
  refreshToken: String,
  password: String 
});

userSchema.pre('save', async function (next) {
  if (this.provider === 'local' && this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

module.exports = mongoose.model('User', userSchema);

const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      name: user.name,
      provider: user.provider || 'local'
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: '15m' }
  );
};
const generateRefreshToken = (user) =>{
    return jwt.sign({id:user._id},process.env.JWT_SECRET_KEY,{expiresIn:'7d'})
}

module.exports={generateAccessToken,generateRefreshToken};
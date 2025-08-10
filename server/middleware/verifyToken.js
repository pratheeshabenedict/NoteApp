const jwt = require('jsonwebtoken');
const User = require('../models/User');

const verifyToken = async (req, res, next) => {
  try {
    let token;

    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
      console.log('Token from Authorization header');
    }

    else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
      console.log('Token from cookies');
    }

    if (!token) {
      console.log('No token found in request');
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.log('Invalid JWT format - parts:', tokenParts.length);
      console.log('Token preview:', token.substring(0, 50) + '...');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token format' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    console.log('Token decoded successfully for user:', decoded.userId);

    
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      console.log('User not found for ID:', decoded.userId);
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    console.log('Authenticated user:', user._id);

  
    req.user = user;
    next();
    
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    console.error('Error type:', error.name);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token format' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication' 
    });
  }
};

module.exports = verifyToken;
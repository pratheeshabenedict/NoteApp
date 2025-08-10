const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { generateAccessToken, generateRefreshToken } = require('../utils/token');

const handleOAuthCallback = async (req, res) => {
  try {
    const user = req.user;

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

 
    user.refreshToken = refreshToken;
    await user.save();

   
    res.cookie('access_token', accessToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 15 * 60 * 1000 
    });
    res.cookie('refresh_token', refreshToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

  
    res.redirect(`${process.env.CLIENT_URL}/auth/login?token=${accessToken}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.redirect(`${process.env.CLIENT_URL}/auth/login?error=oauth_failed`);
  }
};

const handleLogout = async (req, res) => {
  try {
   
    if (req.user) {
      req.user.refreshToken = null;
      await req.user.save();
    }

    res.clearCookie('access_token', {
      httpOnly: true,
      sameSite: 'Lax'
    });
    res.clearCookie('refresh_token', {
      httpOnly: true,
      sameSite: 'Lax'
    });
    
    
    res.status(200).json({ 
      success: true,
      message: 'Logged out successfully' 
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Logout failed' 
    });
  }
};

const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: 'User already exists' });

    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`;

    const newUser = new User({
      name,
      email,
      password, 
      provider: 'local',
      avatar: avatarUrl
    });

    const accessToken = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    newUser.refreshToken = refreshToken;
    await newUser.save();

    res.cookie('access_token', accessToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 15 * 60 * 1000
    });
    res.cookie('refresh_token', refreshToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(201).json({
      message: 'Registered Successfully',
      token: accessToken,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
        provider: newUser.provider
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Registration failed' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, provider: 'local' });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('access_token', accessToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 15 * 60 * 1000
    });
    res.cookie('refresh_token', refreshToken, { 
      httpOnly: true, 
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      message: 'Logged in successfully',
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`,
        provider: user.provider
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed' });
  }
};

module.exports = {
  handleOAuthCallback,
  handleLogout,
  register,
  login,
};
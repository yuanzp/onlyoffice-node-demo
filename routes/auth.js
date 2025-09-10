const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const { verifyJwt } = require('../utils/jwt');

// 用户登录
router.post('/login', authController.login);

// 获取当前用户信息（需要认证）
router.get('/me', (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const decoded = verifyJwt(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });

  req.user = decoded;
  next();
}, authController.getCurrentUser);

module.exports = router;
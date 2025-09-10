const { signJwt } = require('../utils/jwt');

class AuthController {
  constructor() {
    this.login = this.login.bind(this);
    this.getCurrentUser = this.getCurrentUser.bind(this);
  }
  
  // 模拟用户数据库
  users = [
    { id: '1001', name: '管理员', email: 'admin@example.com', password: 'hashed-password-123' },
    { id: '1002', name: '编辑员', email: 'editor@example.com', password: 'hashed-password-456' }
  ];

  // 用户登录
  async login(req, res) {
    const { email, password } = req.body;
    
    // 模拟密码验证（生产环境使用bcrypt等库）
    const user = this.users.find(u => 
      u.email === email && 
      u.password === `hashed-password-${password.split('-').pop()}`
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 签发JWT（有效1小时）
    const token = signJwt({ 
      id: user.id, 
      name: user.name,
      role: 'editor' // 可添加更多声明
    }, '1h');

    res.json({ token });
  }

  // 获取当前用户信息
  async getCurrentUser(req, res) {
    // 已通过中间件验证的user信息
    res.json(req.user); 
  }
}

module.exports = new AuthController();

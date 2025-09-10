const express = require('express');
const router = express.Router();
const documentController = require('../controllers/document');
const { verifyJwt } = require('../utils/jwt');

// 验证JWT的中间件
const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const decoded = verifyJwt(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });

  req.user = decoded; // 将解码的用户信息附加到请求对象
  next();
};

router.get('/documents', authenticate, documentController.listDocuments);
router.post('/editor-config', authenticate, documentController.getEditorConfig);
router.post('/callback', documentController.handleCallback);

// 文件下载端点（OnlyOffice需要从此URL拉取文档）
router.get('/download/:filename', (req, res) => {
  const filePath = path.join(onlyofficeConfig.STORAGE_PATH, req.params.filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('File not found');
  }
});

module.exports = router;
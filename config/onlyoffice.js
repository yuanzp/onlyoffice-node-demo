module.exports = {
  DOCUMENT_SERVER_URL: process.env.ONLYOFFICE_DOC_SERVER || 'http://192.168.2.104:6007', // Docker 内用容器名，外部用公网IP
  JWT_SECRET: process.env.ONLYOFFICE_JWT_SECRET || 'Longruan#2025', // 必须与docker-compose的JWT_SECRET一致
  CALLBACK_URL: process.env.CALLBACK_URL || 'http://your-domain.com/api/callback',
  STORAGE_PATH: process.env.STORAGE_PATH || './storage'
};
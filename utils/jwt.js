const jwt = require('jsonwebtoken');
const onlyofficeConfig = require('../config/onlyoffice');

// 签发JWT
function signJwt(payload, expiresIn = '1h') {
  return jwt.sign(
    payload, 
    onlyofficeConfig.JWT_SECRET, 
    { expiresIn }
  );
}

// 验证JWT
function verifyJwt(token) {
  try {
    return jwt.verify(token, onlyofficeConfig.JWT_SECRET);
  } catch (error) {
    console.error('JWT verification failed:', error.message);
    return null;
  }
}

// OnlyOffice专用JWT验证（用于回调）
function verifyOnlyOfficeJwt(token) {
  try {
    return jwt.verify(token, onlyofficeConfig.JWT_SECRET, {
      issuer: 'OnlyOffice',
      audience: 'DocumentServer'
    });
  } catch (error) {
    console.error('OnlyOffice JWT verification failed:', error);
    return null;
  }
}

module.exports = { 
  signJwt, 
  verifyJwt,
  verifyOnlyOfficeJwt 
};
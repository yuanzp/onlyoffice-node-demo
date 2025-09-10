const fs = require("fs");
const path = require("path");
const onlyofficeConfig = require("../config/onlyoffice");
const { signJwt } = require("../utils/jwt");

class DocumentController {
  constructor() {
    this.listDocuments = this.listDocuments.bind(this);
    this.getEditorConfig = this.getEditorConfig.bind(this);
    this.handleCallback = this.handleCallback.bind(this);
  }

  // 获取文档列表
  async listDocuments(req, res) {
    try {
      const files = fs
        .readdirSync(onlyofficeConfig.STORAGE_PATH)
        .filter((file) =>
          [".docx", ".xlsx", ".pptx"].includes(path.extname(file).toLowerCase())
        )
        .map((file, index) => ({
          id: index, //require("uuid").v4(),
          name: file,
          url: `${process.env.BASE_URL}/api/download/${file}`,
        }));

      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to list documents" });
    }
  }

  // 生成编辑配置
  async getEditorConfig(req, res) {
    const { documentId, filename } = req.body;
    const user = req.user; // 从认证中间件获取

    const docUrl = `${process.env.BASE_URL}/api/download/${filename}`;
    const callbackUrl = `${onlyofficeConfig.CALLBACK_URL}?filename=${filename}`;

    const payload = {
      document: {
        fileType: path.extname(filename).substring(1),
        key: documentId,
        title: filename,
        url: docUrl,
      },
      documentType: this._getDocumentType(filename),
      editorConfig: {
        callbackUrl: callbackUrl,
        user: {
          id: user.id,
          name: user.name,
        },
        customization: {
          chat: false,
          comments: true,
        },
      },
    };

    const token = signJwt(payload, "1h");
    const config = { ...payload, token };

    res.json(config);
  }

  // 处理OnlyOffice回调
  async handleCallback(req, res) {
    const { status, url, key } = req.body;
    const filename = req.query.filename;

    // 验证OnlyOffice回调的JWT
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing JWT token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyOnlyOfficeJwt(token);
    if (!decoded) {
      return res.status(403).json({ error: "Invalid JWT token" });
    }

    if (status === 2) {
      // 2表示文档已保存
      try {
        const filePath = path.join(onlyofficeConfig.STORAGE_PATH, filename);
        const response = await fetch(url);
        const fileStream = fs.createWriteStream(filePath);
        response.body.pipe(fileStream);

        res.json({ success: true });
      } catch (error) {
        console.error("Error saving document:", error);
        res.status(500).json({ error: "Failed to save document" });
      }
    } else {
      res.json({ status: "No changes" });
    }
  }

  // 辅助方法：根据扩展名判断文档类型
  _getDocumentType(filename) {
    const ext = path.extname(filename).toLowerCase();
    if ([".docx", ".doc", ".odt"].includes(ext)) return "text";
    if ([".xlsx", ".xls", ".ods"].includes(ext)) return "spreadsheet";
    if ([".pptx", ".ppt", ".odp"].includes(ext)) return "presentation";
    return "text";
  }
}

module.exports = new DocumentController();

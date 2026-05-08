import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'cat-diary-secret-key-2024';
const ZHIPU_API_KEY = process.env.ZHIPU_API_KEY || '';
const LONGCAT_API_KEY = process.env.LONGCAT_API_KEY || 'longcat ak_2Oo8fH45M5y64Zp7zs8eu7KZ1DJ7k';
const isProduction = process.env.NODE_ENV === 'production';
const distPath = isProduction ? path.join(__dirname, '..', '..', 'dist') : '';

app.use(cors());
app.use(express.json({ limit: '50mb' }));

if (isProduction) {
  app.use(express.static(distPath));
}

interface AuthRequest extends express.Request {
  userId?: number;
}

const authenticateToken = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '请先登录' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(403).json({ error: '登录已过期' });
  }
};

app.post('/api/auth/register', async (req: express.Request, res: express.Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '请填写用户名和密码' });
    }

    if (username.length < 3 || password.length < 3) {
      return res.status(400).json({ error: '用户名和密码至少3个字符' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run(username, hashedPassword);

    const token = jwt.sign({ userId: result.lastInsertRowid as number }, JWT_SECRET, { expiresIn: '30d' });

    res.json({
      token,
      user: { id: result.lastInsertRowid, username }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '注册失败' });
  }
});

app.post('/api/auth/login', async (req: express.Request, res: express.Response) => {
  try {
    const { username, password } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.json({
      token,
      user: { id: user.id, username: user.username }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

app.get('/api/auth/me', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.userId) as any;
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

app.get('/api/cats', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const cats = db.prepare(`
      SELECT id, nickname, age, avatar, created_at as createdAt
      FROM cats WHERE user_id = ? ORDER BY created_at ASC
    `).all(req.userId);
    res.json({ cats });
  } catch (error) {
    res.status(500).json({ error: '获取猫咪信息失败' });
  }
});

app.post('/api/cats', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { nickname, age, avatar } = req.body;

    if (!nickname) {
      return res.status(400).json({ error: '请输入猫咪昵称' });
    }

    const catCount = db.prepare('SELECT COUNT(*) as count FROM cats WHERE user_id = ?').get(req.userId) as any;
    if (catCount.count >= 3) {
      return res.status(400).json({ error: '最多只能添加3只猫咪' });
    }

    const result = db.prepare(
      'INSERT INTO cats (user_id, nickname, age, avatar) VALUES (?, ?, ?, ?)'
    ).run(req.userId, nickname, age || 0, avatar || '');

    const cat = db.prepare('SELECT id, nickname, age, avatar, created_at as createdAt FROM cats WHERE id = ?').get(result.lastInsertRowid);
    res.json({ cat });
  } catch (error) {
    console.error('添加猫咪错误:', error);
    res.status(500).json({ error: '添加猫咪失败' });
  }
});

app.put('/api/cats/:id', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { id } = req.params;
    const { nickname, age, avatar } = req.body;

    const cat = db.prepare('SELECT * FROM cats WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!cat) {
      return res.status(404).json({ error: '猫咪不存在或无权修改' });
    }

    db.prepare(
      'UPDATE cats SET nickname = ?, age = ?, avatar = ? WHERE id = ?'
    ).run(nickname, age, avatar, id);

    const updatedCat = db.prepare('SELECT id, nickname, age, avatar, created_at as createdAt FROM cats WHERE id = ?').get(id);
    res.json({ cat: updatedCat });
  } catch (error) {
    res.status(500).json({ error: '更新猫咪信息失败' });
  }
});

app.delete('/api/cats/:id', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { id } = req.params;

    const cat = db.prepare('SELECT * FROM cats WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!cat) {
      return res.status(404).json({ error: '猫咪不存在或无权删除' });
    }

    db.prepare('DELETE FROM photos WHERE cat_id = ?').run(id);
    db.prepare('DELETE FROM cats WHERE id = ?').run(id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除猫咪失败' });
  }
});

app.get('/api/photos', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const photos = db.prepare(`
      SELECT p.id, p.cat_id as catId, p.image_data as imageData, p.note, p.created_at as timestamp
      FROM photos p
      JOIN cats c ON p.cat_id = c.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `).all(req.userId);
    res.json({ photos });
  } catch (error) {
    res.status(500).json({ error: '获取照片失败' });
  }
});

app.post('/api/photos', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { catId, imageData, note } = req.body;

    if (!catId || !imageData) {
      return res.status(400).json({ error: '请选择猫咪并上传照片' });
    }

    const cat = db.prepare('SELECT * FROM cats WHERE id = ? AND user_id = ?').get(catId, req.userId);
    if (!cat) {
      return res.status(404).json({ error: '猫咪不存在' });
    }

    const result = db.prepare(
      'INSERT INTO photos (user_id, cat_id, image_data, note) VALUES (?, ?, ?, ?)'
    ).run(req.userId, catId, imageData, note || '');

    const photo = db.prepare('SELECT id, cat_id as catId, image_data as imageData, note, created_at as timestamp FROM photos WHERE id = ?').get(result.lastInsertRowid);
    res.json({ photo });
  } catch (error) {
    console.error('添加照片错误:', error);
    res.status(500).json({ error: '添加照片失败' });
  }
});

app.delete('/api/photos/:id', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { id } = req.params;

    const photo = db.prepare('SELECT * FROM photos WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!photo) {
      return res.status(404).json({ error: '照片不存在或无权删除' });
    }

    db.prepare('DELETE FROM photos WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除照片失败' });
  }
});

app.get('/api/family', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const members = db.prepare(`
      SELECT fm.id, fm.member_username as username, fm.created_at as createdAt
      FROM family_members fm
      WHERE fm.owner_id = ?
    `).all(req.userId);
    res.json({ members });
  } catch (error) {
    res.status(500).json({ error: '获取家庭成员失败' });
  }
});

app.post('/api/family', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { memberUsername } = req.body;

    if (!memberUsername) {
      return res.status(400).json({ error: '请输入家庭成员的用户名' });
    }

    const member = db.prepare('SELECT id FROM users WHERE username = ?').get(memberUsername) as any;
    if (!member) {
      return res.status(404).json({ error: '该用户不存在，请先让他们注册账号' });
    }

    const owner = db.prepare('SELECT username FROM users WHERE id = ?').get(req.userId) as any;

    db.prepare(
      'INSERT OR IGNORE INTO family_members (owner_id, member_username) VALUES (?, ?)'
    ).run(req.userId, memberUsername);

    db.prepare(
      'INSERT OR IGNORE INTO family_members (owner_id, member_username) VALUES (?, ?)'
    ).run(member.id, owner?.username);

    res.json({ success: true, message: '已添加家庭成员' });
  } catch (error) {
    console.error('添加家庭成员错误:', error);
    res.status(500).json({ error: '添加家庭成员失败' });
  }
});

app.delete('/api/family/:username', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const { username } = req.params;

    db.prepare('DELETE FROM family_members WHERE owner_id = ? AND member_username = ?').run(req.userId, username);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '移除家庭成员失败' });
  }
});

app.get('/api/shared-data', authenticateToken, (req: AuthRequest, res: express.Response) => {
  try {
    const user = db.prepare('SELECT username FROM users WHERE id = ?').get(req.userId) as any;

    const familyMembers = db.prepare(`
      SELECT member_username FROM family_members WHERE owner_id = ? OR member_username = ?
    `).all(req.userId, user?.username);

    const sharedUserIds: number[] = [req.userId!];
    const sharedUsernames = familyMembers.map((m: any) => m.member_username);

    if (sharedUsernames.length > 0) {
      const placeholders = sharedUsernames.map(() => '?').join(',');
      const sharedUsers = db.prepare(`SELECT id FROM users WHERE username IN (${placeholders})`).all(...sharedUsernames) as any[];
      sharedUserIds.push(...sharedUsers.map(u => u.id));
    }

    const cats = db.prepare(`
      SELECT id, nickname, age, avatar, user_id as ownerId, created_at as createdAt
      FROM cats WHERE user_id IN (${sharedUserIds.map(() => '?').join(',')})
    `).all(...sharedUserIds);

    const photos = db.prepare(`
      SELECT p.id, p.cat_id as catId, p.image_data as imageData, p.note, p.user_id as ownerId, p.created_at as timestamp
      FROM photos p
      WHERE p.user_id IN (${sharedUserIds.map(() => '?').join(',')})
      ORDER BY p.created_at DESC
    `).all(...sharedUserIds);

    res.json({ cats, photos });
  } catch (error) {
    console.error('获取共享数据错误:', error);
    res.status(500).json({ error: '获取共享数据失败' });
  }
});

// AI 图像处理接口 - 使用 LongCat 进行图像识别
app.post('/api/ai/generate', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const { image, style, catName } = req.body;

    if (!image) {
      return res.status(400).json({ error: '请提供图片' });
    }

    const styleDescriptions: Record<string, string> = {
      enhance: '美化增强',
      anime: '动漫风格',
      meme: '表情包',
    };

    console.log('🔍 AI 图像识别请求 (LongCat):', { style, catName });

    const imageBase64 = image.replace(/^data:image\/\w+;base64,/, '');
    
    const response = await fetch('https://api.longcat.chat/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ak_2Oo8fH45M5y64Zp7zs8eu7KZ1DJ7k`,
      },
      body: JSON.stringify({
        model: 'LongCat-Flash-Omni-2603',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'input_image',
                input_image: {
                  type: 'base64',
                  data: [imageBase64]
                }
              },
              {
                type: 'text',
                text: `这是一张猫咪照片，请用一句话简短描述这只猫咪的特点（如毛色、表情、动作等），方便用户记录。`
              }
            ]
          }
        ],
        output_modalities: ['text'],
        stream: false
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('LongCat API 错误:', errorData);
      return res.status(500).json({ error: 'AI 识别失败，请稍后重试' });
    }

    const data = await response.json();
    
    const description = data.choices?.[0]?.message?.content;
    if (description) {
      res.json({ 
        success: true, 
        description: description,
        style,
        catName,
      });
    } else {
      console.error('LongCat 返回数据格式错误:', data);
      res.status(500).json({ error: 'AI 返回数据格式错误' });
    }

  } catch (error: any) {
    console.error('AI 识别错误:', error);
    res.status(500).json({ error: error.message || 'AI 识别失败' });
  }
});

if (isProduction) {
  app.use(express.static(distPath));
  app.use((req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🐱 猫咪日记服务器运行在 http://localhost:${PORT}`);
});

const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// In-memory user storage (for demo)
const users = [
  { 
    id: 1, 
    email: 'admin@example.com', 
    password: 'admin123', 
    name: 'Admin', 
    role: 'admin',
    createdAt: new Date().toISOString()
  }
];

// In-memory login logs
const loginLogs = [];

// Email transporter using Gmail SMTP
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com', // Bu hissəni öz email-inizlə dəyişin
    pass: 'your-app-password'      // Gmail App Password lazımdır
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email və şifrə tələb olunur' });
  }

  const user = users.find(u => u.email === email && u.password === password);

  // Log the attempt
  const logEntry = {
    id: loginLogs.length + 1,
    email: email,
    timestamp: new Date().toISOString(),
    success: !!user,
    ip: req.ip
  };
  loginLogs.push(logEntry);

  // Send email notification
  try {
    const mailOptions = {
      from: '"Login System" <noreply@loginapp.com>',
      to: 'ceyhunqasimov099@gmail.com',
      subject: `Yeni Giriş Cəhdi - ${user ? 'Uğurlu' : 'Uğursuz'}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🔐 Giriş Bildirişi</h1>
          </div>
          <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
            <h2 style="color: ${user ? '#16a34a' : '#dc2626'}; margin-top: 0;">
              ${user ? '✅ Uğurlu Giriş' : '❌ Uğursuz Giriş Cəhdi'}
            </h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Email:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Şifrə:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">${password}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Tarix:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">${new Date().toLocaleString('az-AZ')}</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold; color: #475569;">Status:</td>
                <td style="padding: 10px; color: ${user ? '#16a34a' : '#dc2626'}; font-weight: bold;">${user ? 'Uğurlu' : 'Uğursuz'}</td>
              </tr>
            </table>
          </div>
          <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px;">
            Bu mesaj avtomatik olaraq Login System tərəfindən göndərilmişdir.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('📧 Email göndərildi: ceyhunqasimov099@gmail.com');
  } catch (error) {
    console.log('⚠️ Email göndərilə bilmədi:', error.message);
    console.log('💡 Email göndərmək üçün server.js faylında Gmail credentials-ları konfiqurasiya edin.');
  }

  if (user) {
    return res.json({ 
      success: true, 
      message: 'Uğurla daxil oldunuz!',
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } else {
    return res.status(401).json({ success: false, message: 'Email və ya şifrə yanlışdır' });
  }
});

// Register endpoint
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Bütün sahələri doldurun' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'Bu email artıq qeydiyyatdan keçib' });
  }

  const newUser = {
    id: users.length + 1,
    email,
    password,
    name,
    role: 'user',
    createdAt: new Date().toISOString()
  };
  users.push(newUser);

  // Send notification email for registration
  try {
    const mailOptions = {
      from: '"Login System" <noreply@loginapp.com>',
      to: 'ceyhunqasimov099@gmail.com',
      subject: '🆕 Yeni İstifadəçi Qeydiyyatı',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0;">🆕 Yeni Qeydiyyat</h1>
          </div>
          <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
            <p><strong>Ad:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Şifrə:</strong> ${password}</p>
            <p><strong>Tarix:</strong> ${new Date().toLocaleString('az-AZ')}</p>
          </div>
        </div>
      `
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.log('⚠️ Qeydiyyat email göndərilə bilmədi:', error.message);
  }

  res.json({ success: true, message: 'Qeydiyyat uğurla tamamlandı!' });
});

// Admin - Get all users
app.get('/api/admin/users', (req, res) => {
  const safeUsers = users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt
  }));
  res.json(safeUsers);
});

// Admin - Get login logs
app.get('/api/admin/logs', (req, res) => {
  res.json(loginLogs.reverse());
});

// Admin - Delete user
app.delete('/api/admin/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'İstifadəçi tapılmadı' });
  }
  users.splice(index, 1);
  res.json({ success: true, message: 'İstifadəçi silindi' });
});

// Admin - Add user
app.post('/api/admin/users', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Bütün sahələri doldurun' });
  }
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'Bu email artıq mövcuddur' });
  }
  const newUser = {
    id: users.length + 1,
    name,
    email,
    password,
    role: role || 'user',
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  res.json({ success: true, message: 'İstifadəçi əlavə edildi', user: newUser });
});

// Serve pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/forgot-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forgot-password.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server işə düşdü: http://localhost:${PORT}`);
  console.log(`📋 Login: http://localhost:${PORT}`);
  console.log(`📋 Register: http://localhost:${PORT}/register`);
  console.log(`📋 Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`\n📧 Email göndərmək üçün server.js-dəki Gmail credentials hissəsini konfiqurasiya edin.`);
  console.log(`   Default giriş: admin@example.com / admin123\n`);
});

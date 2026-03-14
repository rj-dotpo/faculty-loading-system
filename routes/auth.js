const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { title: 'Login', error: null });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (!users.length) {
      return res.render('auth/login', { title: 'Login', error: 'Invalid credentials.' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.render('auth/login', { title: 'Login', error: 'Invalid credentials.' });
    }

    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      username: user.username,
      role: user.role,
      msk_group_id: user.msk_group_id
    };

    await pool.query(
      'INSERT INTO activity_logs (user_id, activity_type, description) VALUES (?, ?, ?)',
      [user.id, 'LOGIN', `${user.full_name} logged in`]
    );

    return res.redirect('/dashboard');
  } catch (err) {
    return res.render('auth/login', { title: 'Login', error: 'Server error during login.' });
  }
});

router.get('/logout', async (req, res) => {
  if (req.session.user) {
    await pool.query(
      'INSERT INTO activity_logs (user_id, activity_type, description) VALUES (?, ?, ?)',
      [req.session.user.id, 'LOGOUT', `${req.session.user.full_name} logged out`]
    );
  }
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;

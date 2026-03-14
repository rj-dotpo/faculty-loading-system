const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { ensureRole } = require('../middleware/auth');

const router = express.Router();

router.use(ensureRole('admin'));

router.get('/barangays', async (req, res) => {
  const [barangays] = await pool.query('SELECT * FROM barangays ORDER BY name');
  res.render('admin/barangays', { title: 'Barangays', barangays, user: req.session.user });
});

router.post('/barangays', async (req, res) => {
  const { name } = req.body;
  await pool.query('INSERT INTO barangays (name) VALUES (?)', [name]);
  res.redirect('/admin/barangays');
});

router.post('/barangays/:id/update', async (req, res) => {
  await pool.query('UPDATE barangays SET name = ? WHERE id = ?', [req.body.name, req.params.id]);
  res.redirect('/admin/barangays');
});

router.post('/barangays/:id/delete', async (req, res) => {
  await pool.query('DELETE FROM barangays WHERE id = ?', [req.params.id]);
  res.redirect('/admin/barangays');
});

router.get('/msk-groups', async (req, res) => {
  const [barangays] = await pool.query('SELECT * FROM barangays ORDER BY name');
  const [groups] = await pool.query(
    `SELECT m.*, b.name AS barangay_name, u.full_name AS leader_name
     FROM msk_groups m
     JOIN barangays b ON b.id = m.barangay_id
     LEFT JOIN users u ON u.id = m.leader_user_id
     ORDER BY b.name, m.name`
  );
  const [leaders] = await pool.query("SELECT id, full_name FROM users WHERE role = 'encoder' ORDER BY full_name");
  res.render('admin/msk-groups', {
    title: 'MSK Groups',
    barangays,
    groups,
    leaders,
    user: req.session.user
  });
});

router.post('/msk-groups', async (req, res) => {
  const { name, barangay_id, leader_user_id } = req.body;
  await pool.query(
    'INSERT INTO msk_groups (name, barangay_id, leader_user_id) VALUES (?, ?, ?)',
    [name, barangay_id, leader_user_id || null]
  );
  res.redirect('/admin/msk-groups');
});

router.post('/users', async (req, res) => {
  const { full_name, username, password, role, msk_group_id } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    'INSERT INTO users (full_name, username, password_hash, role, msk_group_id) VALUES (?, ?, ?, ?, ?)',
    [full_name, username, hash, role, msk_group_id || null]
  );
  res.redirect('/admin/users');
});

router.get('/users', async (req, res) => {
  const [users] = await pool.query(
    `SELECT u.*, m.name AS msk_name
     FROM users u
     LEFT JOIN msk_groups m ON m.id = u.msk_group_id
     ORDER BY u.role, u.full_name`
  );
  const [groups] = await pool.query('SELECT id, name FROM msk_groups ORDER BY name');
  res.render('admin/users', { title: 'Users', users, groups, user: req.session.user });
});

router.get('/members', async (req, res) => {
  const [members] = await pool.query(
    `SELECT bm.*, b.name AS barangay_name, m.name AS msk_name
     FROM baptized_members bm
     JOIN barangays b ON b.id = bm.barangay_id
     JOIN msk_groups m ON m.id = bm.msk_group_id
     ORDER BY bm.full_name`
  );
  res.render('admin/members', { title: 'All Baptized Members', members, user: req.session.user });
});

module.exports = router;

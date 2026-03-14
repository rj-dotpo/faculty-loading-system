const express = require('express');
const pool = require('../config/db');
const { ensureRole } = require('../middleware/auth');

const router = express.Router();

router.use(ensureRole('encoder', 'admin'));

router.get('/members/new', async (req, res) => {
  const [barangays] = await pool.query('SELECT * FROM barangays ORDER BY name');
  const [groups] = await pool.query('SELECT * FROM msk_groups ORDER BY name');
  res.render('encoder/new-member', {
    title: 'Register Baptized Member',
    barangays,
    groups,
    user: req.session.user
  });
});

router.post('/members', async (req, res) => {
  const {
    full_name,
    date_of_birth,
    date_of_baptism,
    baptism_location,
    father_name,
    mother_name,
    address,
    barangay_id,
    msk_group_id
  } = req.body;

  await pool.query(
    `INSERT INTO baptized_members
      (full_name, date_of_birth, date_of_baptism, baptism_location, father_name, mother_name, address, barangay_id, msk_group_id, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      full_name,
      date_of_birth,
      date_of_baptism,
      baptism_location,
      father_name,
      mother_name,
      address,
      barangay_id,
      msk_group_id,
      req.session.user.id
    ]
  );

  res.redirect('/encoder/members');
});

router.get('/members', async (req, res) => {
  const { search, barangay, msk, year } = req.query;

  let sql = `SELECT bm.*, b.name AS barangay_name, m.name AS msk_name
             FROM baptized_members bm
             JOIN barangays b ON b.id = bm.barangay_id
             JOIN msk_groups m ON m.id = bm.msk_group_id
             WHERE 1=1`;
  const params = [];

  if (req.session.user.role === 'encoder' && req.session.user.msk_group_id) {
    sql += ' AND bm.msk_group_id = ?';
    params.push(req.session.user.msk_group_id);
  }

  if (search) {
    sql += ' AND bm.full_name LIKE ?';
    params.push(`%${search}%`);
  }
  if (barangay) {
    sql += ' AND bm.barangay_id = ?';
    params.push(barangay);
  }
  if (msk) {
    sql += ' AND bm.msk_group_id = ?';
    params.push(msk);
  }
  if (year) {
    sql += ' AND YEAR(bm.date_of_baptism) = ?';
    params.push(year);
  }

  sql += ' ORDER BY bm.date_of_baptism DESC';

  const [members] = await pool.query(sql, params);
  const [barangays] = await pool.query('SELECT * FROM barangays ORDER BY name');
  const [groups] = await pool.query('SELECT * FROM msk_groups ORDER BY name');

  res.render('encoder/members', {
    title: 'Baptized Members',
    members,
    barangays,
    groups,
    user: req.session.user,
    filters: { search: search || '', barangay: barangay || '', msk: msk || '', year: year || '' }
  });
});

module.exports = router;

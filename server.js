const express = require('express');
const session = require('express-session');
const path = require('path');
const pool = require('./config/db');
const { ensureAuthenticated } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const encoderRoutes = require('./routes/encoder');
const reportRoutes = require('./routes/reports');

require('dotenv').config();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'church-monitoring-secret',
    resave: false,
    saveUninitialized: false
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.use(authRoutes);

app.get('/', (req, res) => res.redirect('/dashboard'));

app.get('/dashboard', ensureAuthenticated, async (req, res) => {
  const [[total]] = await pool.query('SELECT COUNT(*) AS total FROM baptized_members');
  const [perBarangay] = await pool.query(
    `SELECT b.name AS label, COUNT(bm.id) AS value
     FROM barangays b
     LEFT JOIN baptized_members bm ON bm.barangay_id = b.id
     GROUP BY b.id, b.name
     ORDER BY b.name`
  );
  const [perMsk] = await pool.query(
    `SELECT m.name AS label, COUNT(bm.id) AS value
     FROM msk_groups m
     LEFT JOIN baptized_members bm ON bm.msk_group_id = m.id
     GROUP BY m.id, m.name
     ORDER BY m.name`
  );

  res.render('dashboard', {
    title: 'Monitoring Dashboard',
    total: total.total,
    perBarangay,
    perMsk,
    user: req.session.user
  });
});

app.use('/admin', ensureAuthenticated, adminRoutes);
app.use('/encoder', ensureAuthenticated, encoderRoutes);
app.use('/reports', ensureAuthenticated, reportRoutes);

app.use((req, res) => {
  res.status(404).render('layouts/message', {
    title: 'Not Found',
    message: 'The page you are looking for does not exist.',
    type: 'warning',
    user: req.session.user
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Church Monitoring System running on http://localhost:${PORT}`);
});

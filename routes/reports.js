const express = require('express');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const pool = require('../config/db');
const { ensureRole } = require('../middleware/auth');

const router = express.Router();
router.use(ensureRole('admin'));

router.get('/', async (req, res) => {
  const [perBarangay] = await pool.query(
    `SELECT b.name AS barangay, COUNT(bm.id) AS total
     FROM barangays b
     LEFT JOIN baptized_members bm ON bm.barangay_id = b.id
     GROUP BY b.id, b.name
     ORDER BY b.name`
  );

  const [perMsk] = await pool.query(
    `SELECT m.name AS msk, b.name AS barangay, COUNT(bm.id) AS total
     FROM msk_groups m
     JOIN barangays b ON b.id = m.barangay_id
     LEFT JOIN baptized_members bm ON bm.msk_group_id = m.id
     GROUP BY m.id, m.name, b.name
     ORDER BY b.name, m.name`
  );

  res.render('admin/reports', { title: 'Reports', perBarangay, perMsk, user: req.session.user });
});

router.get('/excel', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT bm.full_name, bm.date_of_birth, bm.date_of_baptism, bm.baptism_location,
            bm.father_name, bm.mother_name, bm.address, b.name AS barangay, m.name AS msk
     FROM baptized_members bm
     JOIN barangays b ON b.id = bm.barangay_id
     JOIN msk_groups m ON m.id = bm.msk_group_id
     ORDER BY bm.date_of_baptism DESC`
  );

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Baptized Members');
  sheet.columns = [
    { header: 'Full Name', key: 'full_name', width: 30 },
    { header: 'Date of Birth', key: 'date_of_birth', width: 15 },
    { header: 'Date of Baptism', key: 'date_of_baptism', width: 15 },
    { header: 'Baptism Location', key: 'baptism_location', width: 20 },
    { header: 'Father Name', key: 'father_name', width: 25 },
    { header: 'Mother Name', key: 'mother_name', width: 25 },
    { header: 'Address', key: 'address', width: 30 },
    { header: 'Barangay', key: 'barangay', width: 20 },
    { header: 'MSK Group', key: 'msk', width: 20 }
  ];
  sheet.addRows(rows);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=baptized_members_report.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});

router.get('/pdf', async (req, res) => {
  const [perBarangay] = await pool.query(
    `SELECT b.name AS barangay, COUNT(bm.id) AS total
     FROM barangays b
     LEFT JOIN baptized_members bm ON bm.barangay_id = b.id
     GROUP BY b.id, b.name
     ORDER BY b.name`
  );

  const doc = new PDFDocument();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=baptized_members_summary.pdf');
  doc.pipe(res);

  doc.fontSize(18).text('St. Catherine of Siena Parish', { align: 'center' });
  doc.fontSize(14).text('Baptized Catholics per Barangay', { align: 'center' });
  doc.moveDown();

  perBarangay.forEach((row, index) => {
    doc.fontSize(12).text(`${index + 1}. ${row.barangay}: ${row.total}`);
  });

  doc.end();
});

module.exports = router;

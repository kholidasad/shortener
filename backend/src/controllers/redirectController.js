import { query } from '../config/database.js';
import { createHash } from 'crypto';
import geoip from 'geoip-lite';
import { UAParser } from 'ua-parser-js';

async function recordClick(linkId, req) {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const ip_hash = createHash('sha256').update(ip + process.env.JWT_SECRET).digest('hex');

    const geo = geoip.lookup(ip);
    const country = geo?.country || null;
    const city = geo?.city || null;

    const parser = new UAParser(req.headers['user-agent']);
    const ua = parser.getResult();

    const device_type = ua.device.type || 'desktop';
    const browser = ua.browser.name || null;
    const os = ua.os.name || null;

    let referer = req.headers.referer || req.headers.referrer || null;
    if (referer) {
      try { referer = new URL(referer).hostname; } catch {}
    }

    await Promise.all([
      query(
        `INSERT INTO clicks (link_id, ip_hash, country, city, device_type, browser, os, referer)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [linkId, ip_hash, country, city, device_type, browser, os, referer]
      ),
      query('UPDATE links SET click_count = click_count + 1 WHERE id = $1', [linkId]),
    ]);
  } catch (err) {
    console.error('Error recording click:', err);
  }
}

export async function redirect(req, res) {
  try {
    const { slug } = req.params;

    const result = await query(
      `SELECT id, original_url, expires_at, is_active
       FROM links WHERE slug = $1`,
      [slug]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Link tidak ditemukan' });
    }

    const link = result.rows[0];

    if (!link.is_active) {
      return res.status(410).json({ error: 'Link ini sudah dinonaktifkan' });
    }

    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      return res.status(410).json({ error: 'Link ini sudah kadaluwarsa' });
    }

    // Record click async - jangan tunda redirect
    recordClick(link.id, req);

    // Gunakan 302 agar analytics tetap berjalan (301 di-cache browser)
    res.redirect(302, link.original_url);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}
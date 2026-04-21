import { query } from '../config/database.js';
import { nanoid } from 'nanoid';

export async function createLink(req, res) {
  try {
    const { original_url, title, custom_alias, expires_at } = req.body;

    if (!original_url) {
      return res.status(400).json({ error: 'URL asli wajib diisi' });
    }

    // Validasi URL
    try { new URL(original_url); } catch {
      return res.status(400).json({ error: 'Format URL tidak valid' });
    }

    let slug = custom_alias || nanoid(6);

    // Cek apakah slug/alias sudah ada
    if (custom_alias) {
      const existing = await query('SELECT id FROM links WHERE slug = $1', [custom_alias]);
      if (existing.rows.length) {
        return res.status(409).json({ error: 'Alias tersebut sudah digunakan' });
      }
    } else {
      // Pastikan slug unik
      let attempts = 0;
      while (attempts < 5) {
        const existing = await query('SELECT id FROM links WHERE slug = $1', [slug]);
        if (!existing.rows.length) break;
        slug = nanoid(6);
        attempts++;
      }
    }

    const result = await query(
      `INSERT INTO links (user_id, slug, original_url, title, custom_alias, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, slug, original_url, title || null, custom_alias || null, expires_at || null]
    );

    const link = result.rows[0];
    link.short_url = `${process.env.BASE_URL}/${link.slug}`;

    res.status(201).json({ link });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export async function getLinks(req, res) {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE user_id = $1';
    const params = [req.user.id];

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (original_url ILIKE $${params.length} OR title ILIKE $${params.length} OR slug ILIKE $${params.length})`;
    }

    const [linksResult, countResult] = await Promise.all([
      query(
        `SELECT *, '${process.env.BASE_URL}/' || slug AS short_url
         FROM links ${whereClause}
         ORDER BY created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
      ),
      query(`SELECT COUNT(*) FROM links ${whereClause}`, params),
    ]);

    res.json({
      links: linksResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(countResult.rows[0].count / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export async function getLinkById(req, res) {
  try {
    const result = await query(
      `SELECT *, '${process.env.BASE_URL}/' || slug AS short_url
       FROM links WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Link tidak ditemukan' });
    }

    res.json({ link: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export async function updateLink(req, res) {
  try {
    const { title, expires_at, is_active } = req.body;

    const result = await query(
      `UPDATE links SET
         title = COALESCE($1, title),
         expires_at = COALESCE($2, expires_at),
         is_active = COALESCE($3, is_active),
         updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *, '${process.env.BASE_URL}/' || slug AS short_url`,
      [title, expires_at, is_active, req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Link tidak ditemukan' });
    }

    res.json({ link: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export async function deleteLink(req, res) {
  try {
    const result = await query(
      'DELETE FROM links WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Link tidak ditemukan' });
    }

    res.json({ message: 'Link berhasil dihapus' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export async function getLinkAnalytics(req, res) {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    // Verify ownership
    const linkResult = await query(
      'SELECT * FROM links WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    if (!linkResult.rows.length) {
      return res.status(404).json({ error: 'Link tidak ditemukan' });
    }

    const [clicksByDay, byCountry, byDevice, byBrowser, byReferer, totalUnique] =
      await Promise.all([
        query(
          `SELECT DATE(clicked_at) as date, COUNT(*) as clicks
           FROM clicks WHERE link_id = $1
             AND clicked_at >= NOW() - INTERVAL '${parseInt(days)} days'
           GROUP BY DATE(clicked_at) ORDER BY date`,
          [id]
        ),
        query(
          `SELECT COALESCE(country, 'Unknown') as country, COUNT(*) as clicks
           FROM clicks WHERE link_id = $1
           GROUP BY country ORDER BY clicks DESC LIMIT 10`,
          [id]
        ),
        query(
          `SELECT COALESCE(device_type, 'Unknown') as device, COUNT(*) as clicks
           FROM clicks WHERE link_id = $1
           GROUP BY device_type ORDER BY clicks DESC`,
          [id]
        ),
        query(
          `SELECT COALESCE(browser, 'Unknown') as browser, COUNT(*) as clicks
           FROM clicks WHERE link_id = $1
           GROUP BY browser ORDER BY clicks DESC LIMIT 10`,
          [id]
        ),
        query(
          `SELECT COALESCE(referer, 'Direct') as referer, COUNT(*) as clicks
           FROM clicks WHERE link_id = $1
           GROUP BY referer ORDER BY clicks DESC LIMIT 10`,
          [id]
        ),
        query(
          'SELECT COUNT(DISTINCT ip_hash) as unique_visitors FROM clicks WHERE link_id = $1',
          [id]
        ),
      ]);

    res.json({
      link: linkResult.rows[0],
      analytics: {
        clicks_by_day: clicksByDay.rows,
        by_country: byCountry.rows,
        by_device: byDevice.rows,
        by_browser: byBrowser.rows,
        by_referer: byReferer.rows,
        unique_visitors: parseInt(totalUnique.rows[0].unique_visitors),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}
import { pool } from '../config/database.js';

export const getDashboardStats = async (req, res) => {
  const userId = req.user.id;

  try {
    // Total links
    const linksRes = await pool.query('SELECT COUNT(*) FROM links WHERE user_id = $1', [userId]);
    const total_links = parseInt(linksRes.rows[0].count);

    // Total clicks
    const clicksRes = await pool.query(
      'SELECT SUM(click_count) FROM links WHERE user_id = $1',
      [userId]
    );
    const total_clicks = parseInt(clicksRes.rows[0].sum || 0);

    // Clicks today
    const clicksTodayRes = await pool.query(
      `SELECT COUNT(*) FROM clicks c 
       JOIN links l ON c.link_id = l.id 
       WHERE l.user_id = $1 AND c.clicked_at > NOW() - INTERVAL '24 hours'`,
      [userId]
    );
    const clicks_today = parseInt(clicksTodayRes.rows[0].count);

    // Top links
    const topLinksRes = await pool.query(
      'SELECT slug, title, click_count FROM links WHERE user_id = $1 ORDER BY click_count DESC LIMIT 5',
      [userId]
    );

    // Clicks trend (last 30 days)
    const trendRes = await pool.query(
      `SELECT DATE(clicked_at) as date, COUNT(*) as clicks 
       FROM clicks c 
       JOIN links l ON c.link_id = l.id 
       WHERE l.user_id = $1 AND c.clicked_at > NOW() - INTERVAL '30 days'
       GROUP BY DATE(clicked_at) 
       ORDER BY DATE(clicked_at) ASC`,
      [userId]
    );

    res.json({
      stats: { total_links, total_clicks, clicks_today },
      top_links: topLinksRes.rows,
      clicks_trend: trendRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal mengambil statistik dashboard' });
  }
};

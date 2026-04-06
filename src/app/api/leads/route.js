import { getDb } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    const db = await getDb();

    if (sessionId) {
      // Return single lead with all conversations
      const leadSql = 'SELECT * FROM leads WHERE session_id = ?';
      const leadStmt = db.prepare(leadSql);
      leadStmt.bind([sessionId]);

      let lead = null;
      if (leadStmt.step()) {
        lead = leadStmt.getAsObject();
      }
      leadStmt.free();

      if (!lead) {
        return Response.json(
          { error: 'Lead not found' },
          { status: 404 }
        );
      }

      // Get conversation history
      const convSql = 'SELECT * FROM conversations WHERE session_id = ? ORDER BY timestamp ASC';
      const convStmt = db.prepare(convSql);
      convStmt.bind([sessionId]);

      const conversations = [];
      while (convStmt.step()) {
        conversations.push(convStmt.getAsObject());
      }
      convStmt.free();

      return Response.json({
        lead,
        conversations
      });
    } else {
      // Return all leads with conversation count
      const sql = `
        SELECT
          l.*,
          COUNT(c.id) as conversation_count
        FROM leads l
        LEFT JOIN conversations c ON l.session_id = c.session_id
        GROUP BY l.session_id
        ORDER BY l.intent_score DESC, l.created_at DESC
      `;

      const stmt = db.prepare(sql);
      const leads = [];
      while (stmt.step()) {
        leads.push(stmt.getAsObject());
      }
      stmt.free();

      return Response.json({ leads });
    }
  } catch (error) {
    console.error('Error fetching leads:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

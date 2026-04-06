import { getDb, persistDb } from '@/lib/db';

export async function POST(request) {
  try {
    const { device_id, event_type, page, section, metadata } = await request.json();

    const db = await getDb();

    const metadataStr = typeof metadata === 'string' ? metadata : JSON.stringify(metadata || {});

    const sql = `
      INSERT INTO events (device_id, event_type, page, section, metadata)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [
      device_id || null,
      event_type || null,
      page || null,
      section || null,
      metadataStr,
    ]);
    await persistDb();

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error inserting event:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

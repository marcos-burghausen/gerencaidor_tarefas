const Database = require('better-sqlite3');
const db = new Database('./data/task-history.db');

// Delete existing entries for today
db.prepare(`DELETE FROM task_time_entries WHERE date(started_at) = '2026-05-15'`).run();

// Insert test entries: 9-12h and 14-17:30h (with lunch break)
const entries = [
    ['2026-05-15T09:00:00.000Z', '2026-05-15T10:00:00.000Z', 60],
    ['2026-05-15T10:00:00.000Z', '2026-05-15T11:00:00.000Z', 60],
    ['2026-05-15T11:00:00.000Z', '2026-05-15T12:00:00.000Z', 60],
    ['2026-05-15T14:00:00.000Z', '2026-05-15T15:00:00.000Z', 60],
    ['2026-05-15T15:00:00.000Z', '2026-05-15T16:00:00.000Z', 60],
    ['2026-05-15T16:00:00.000Z', '2026-05-15T17:30:00.000Z', 90],
];

const stmt = db.prepare(`
    INSERT INTO task_time_entries (task_id, started_at, ended_at, duration_minutes, created_at)
    VALUES (1, ?, ?, ?, datetime('now'))
`);

let count = 0;
for (const [start, end, duration] of entries) {
    stmt.run(start, end, duration);
    count++;
}

console.log(`✅ Inserted ${count} time entries for 2026-05-15`);
console.log('Hours worked: 9-12h (3h) + 14-17:30h (3.5h) = 6.5h total');

db.close();

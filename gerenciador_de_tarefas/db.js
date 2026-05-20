const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const databasePath = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'task-history.db');
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function now() {
    return new Date().toISOString();
}

function minutesBetween(startedAt, endedAt) {
    const start = new Date(startedAt).getTime();
    const end = new Date(endedAt).getTime();
    return Math.max(0, Math.round((end - start) / 60000));
}

function isValidDateValue(value) {
    return !Number.isNaN(new Date(value).getTime());
}

function getConflictingTimeEntry(startedAt, endedAt) {
    return db.prepare(
        `SELECT
           e.id,
           e.task_id AS taskId,
           e.started_at AS startedAt,
           e.ended_at AS endedAt,
           t.title AS taskTitle,
           p.name AS projectName
         FROM task_time_entries e
         INNER JOIN tasks t ON t.id = e.task_id
         INNER JOIN projects p ON p.id = t.project_id
         WHERE (? < COALESCE(e.ended_at, '9999-12-31T23:59:59.999Z'))
           AND (? > e.started_at)
         ORDER BY e.started_at DESC
         LIMIT 1`
    ).get(startedAt, endedAt) || null;
}

function hasColumn(tableName, columnName) {
    return db.prepare(`PRAGMA table_info(${tableName})`).all().some((column) => column.name === columnName);
}

function serializeReference(row) {
    return {
        id: row.id,
        seedKey: row.seed_key || null,
        category: row.category,
        sectionKey: row.section_key || '',
        isFavorite: Boolean(row.is_favorite),
        sortOrder: Number(row.sort_order || 0),
        icon: row.icon || '',
        title: row.title,
        description: row.description || '',
        content: row.content || '',
        url: row.url || '',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

function listReferenceEntries() {
    return db.prepare(
        `SELECT id, seed_key, category, section_key, is_favorite, sort_order, icon, title, description, content, url, created_at, updated_at
         FROM reference_entries
         ORDER BY sort_order ASC, updated_at DESC, id ASC`
    ).all().map(serializeReference);
}

function getReferenceById(referenceId) {
    const row = db.prepare(
        `SELECT id, seed_key, category, section_key, is_favorite, sort_order, icon, title, description, content, url, created_at, updated_at
         FROM reference_entries
         WHERE id = ?`
    ).get(referenceId);

    return row ? serializeReference(row) : null;
}

function getNextReferenceSortOrder() {
    const row = db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS nextOrder FROM reference_entries').get();
    return Number(row.nextOrder || 1);
}

function createReferenceEntry({ category, sectionKey = '', isFavorite = false, icon = '', title, description = '', content = '', url = '' }) {
    const createdAt = now();
    const info = db.prepare(
        `INSERT INTO reference_entries (seed_key, category, section_key, is_favorite, sort_order, icon, title, description, content, url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
        null,
        category.trim(),
        sectionKey.trim(),
        isFavorite ? 1 : 0,
        getNextReferenceSortOrder(),
        icon.trim(),
        title.trim(),
        description.trim(),
        content.trim(),
        url.trim(),
        createdAt,
        createdAt
    );

    return listReferenceEntries().find((entry) => entry.id === info.lastInsertRowid);
}

function updateReferenceEntry(referenceId, { category, sectionKey = '', isFavorite = false, sortOrder = null, icon = '', title, description = '', content = '', url = '' }) {
    const existing = getReferenceById(referenceId);
    if (!existing) {
        return null;
    }

    const updatedAt = now();
    db.prepare(
        `UPDATE reference_entries
         SET category = ?, section_key = ?, is_favorite = ?, sort_order = ?, icon = ?, title = ?, description = ?, content = ?, url = ?, updated_at = ?
         WHERE id = ?`
    ).run(
        category.trim(),
        sectionKey.trim(),
        isFavorite ? 1 : 0,
        sortOrder === null ? existing.sortOrder : Number(sortOrder),
        icon.trim(),
        title.trim(),
        description.trim(),
        content.trim(),
        url.trim(),
        updatedAt,
        referenceId
    );

    return getReferenceById(referenceId);
}

function reorderReferenceEntries(referenceIds) {
    const updateStatement = db.prepare(
        `UPDATE reference_entries
         SET sort_order = ?, updated_at = ?
         WHERE id = ?`
    );

    db.transaction((ids) => {
        ids.forEach((referenceId, index) => {
            updateStatement.run(index + 1, now(), referenceId);
        });
    })(referenceIds);

    return listReferenceEntries();
}

function deleteReferenceEntry(referenceId) {
    const existing = getReferenceById(referenceId);
    if (!existing) {
        return null;
    }

    db.prepare('DELETE FROM reference_entries WHERE id = ?').run(referenceId);
    return existing;
}

function seedReferenceEntries() {
    const seedEntries = [
        {
            seedKey: 'git-stash-list',
            category: 'git',
            title: 'Listar stashes',
            description: 'Consulta rapida para ver o indice antes de aplicar ou remover.',
            content: 'git stash list',
        },
        {
            seedKey: 'git-stash-apply',
            category: 'git',
            title: 'Aplicar stash especifico',
            description: 'Aplica um stash sem remover da pilha.',
            content: 'git stash apply stash@{0}',
        },
        {
            seedKey: 'git-stash-drop',
            category: 'git',
            title: 'Remover stash especifico',
            description: 'Remove um item da pilha depois de validar que nao sera mais usado.',
            content: 'git stash drop stash@{0}',
        },
        {
            seedKey: 'git-stash-push',
            category: 'git',
            title: 'Criar stash com descricao',
            description: 'Salva alteracoes com contexto legivel para recuperar depois.',
            content: 'git stash push -m "ajuste no fluxo de deploy"',
        },
        {
            seedKey: 'operacao-up-manager',
            category: 'operacao',
            title: 'Subir manager web local',
            description: 'Fluxo diario para levantar backend e frontend com a variavel de ambiente do manager.',
            content: 'export SSM_PARAMETER_NAME=/pioneira/lake/v2/env/local/app\ndocker compose up web-manager-backend web-manager-frontend -d',
        },
        {
            seedKey: 'operacao-logs-manager',
            category: 'operacao',
            title: 'Acompanhar logs do manager',
            description: 'Segue os logs dos dois servicos principais durante validacao.',
            content: 'docker compose logs -f web-manager-backend web-manager-frontend',
        },
        {
            seedKey: 'operacao-rebuild-service',
            category: 'operacao',
            title: 'Rebuildar e subir um servico',
            description: 'Forca rebuild antes de subir o container desejado.',
            content: 'docker compose up -d --build nome-do-servico',
        },
        {
            seedKey: 'link-airflow',
            category: 'link',
            title: 'LAKE DATADEV - Airflow',
            description: 'Acesso do ambiente. Credenciais devem ficar fora desta aplicacao.',
            url: 'https://lake.datadev.sicredipioneira.com.br',
        },
        {
            seedKey: 'link-dremio',
            category: 'link',
            title: 'LAKE DATADEV - Dremio',
            description: 'Acesso do ambiente. Credenciais devem ficar fora desta aplicacao.',
            url: 'http://10.1.224.98:9048',
        },
        {
            seedKey: 'nota-segredos',
            category: 'nota',
            title: 'Segredos e credenciais',
            description: 'Referencia operacional para lembrar onde buscar dados sensiveis sem gravar texto puro aqui.',
            content: 'Nao salvar token, usuario ou senha nesta base. Consultar variavel de ambiente, SSM, secret manager ou anotacao local protegida antes de executar o procedimento.',
        },
    ];

    const legacySeedByTitle = {
        'Aplicar stash específico': 'git-stash-apply',
        'Aplicar stash especifico': 'git-stash-apply',
        'Criar stash com nome': 'git-stash-push',
        'Limpar todos os stashes': 'git-stash-list',
        'Listar stashes': 'git-stash-list',
        'Remover um stash específico': 'git-stash-drop',
        'Remover um stash especifico': 'git-stash-drop',
        'Segredos do manager web': 'nota-segredos',
        'Subir manager web do lake': 'operacao-up-manager',
        'LAKE DATADEV - Airflow': 'link-airflow',
        'LAKE DATADEV - Dremio': 'link-dremio',
    };

    if (!hasColumn('reference_entries', 'seed_key')) {
        db.exec(`ALTER TABLE reference_entries ADD COLUMN seed_key TEXT`);
    }

    if (!hasColumn('reference_entries', 'section_key')) {
        db.exec(`ALTER TABLE reference_entries ADD COLUMN section_key TEXT DEFAULT ''`);
    }

    if (!hasColumn('reference_entries', 'is_favorite')) {
        db.exec(`ALTER TABLE reference_entries ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 0`);
    }

    if (!hasColumn('reference_entries', 'sort_order')) {
        db.exec(`ALTER TABLE reference_entries ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0`);
    }

    const existingEntries = db.prepare(
        `SELECT id, seed_key AS seedKey, title, sort_order AS sortOrder
         FROM reference_entries
         ORDER BY id ASC`
    ).all();

    existingEntries.forEach((entry, index) => {
        if (!entry.sortOrder) {
            db.prepare(
                `UPDATE reference_entries
                 SET sort_order = ?
                 WHERE id = ?`
            ).run(index + 1, entry.id);
        }
    });

    const seedByKey = new Map(seedEntries.map((entry) => [entry.seedKey, entry]));

    for (const entry of existingEntries) {
        if (entry.seedKey && seedByKey.has(entry.seedKey)) {
            const seed = seedByKey.get(entry.seedKey);
            db.prepare(
                `UPDATE reference_entries
                 SET category = ?, title = ?, description = ?, content = ?, url = ?, updated_at = ?
                 WHERE id = ?`
            ).run(
                seed.category,
                seed.title,
                seed.description || '',
                seed.content || '',
                seed.url || '',
                now(),
                entry.id
            );
            seedByKey.delete(entry.seedKey);
            continue;
        }

        const mappedSeedKey = legacySeedByTitle[entry.title];
        if (mappedSeedKey && seedByKey.has(mappedSeedKey)) {
            const seed = seedByKey.get(mappedSeedKey);
            db.prepare(
                `UPDATE reference_entries
                 SET seed_key = ?, category = ?, title = ?, description = ?, content = ?, url = ?, updated_at = ?
                 WHERE id = ?`
            ).run(
                seed.seedKey,
                seed.category,
                seed.title,
                seed.description || '',
                seed.content || '',
                seed.url || '',
                now(),
                entry.id
            );
            seedByKey.delete(mappedSeedKey);
        }
    }

    const legacyTitles = Object.keys(legacySeedByTitle);
    if (legacyTitles.length > 0) {
        const placeholders = legacyTitles.map(() => '?').join(', ');
        db.prepare(
            `DELETE FROM reference_entries
             WHERE seed_key IS NULL
               AND title IN (${placeholders})`
        ).run(...legacyTitles);
    }

    for (const seed of seedByKey.values()) {
        const createdAt = now();
        db.prepare(
            `INSERT INTO reference_entries (seed_key, category, section_key, is_favorite, sort_order, title, description, content, url, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
            seed.seedKey,
            seed.category,
            '',
            0,
            getNextReferenceSortOrder(),
            seed.title,
            seed.description || '',
            seed.content || '',
            seed.url || '',
            createdAt,
            createdAt
        );
    }
}

function init() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      color TEXT NOT NULL DEFAULT '#1f6feb',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      observations TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
      due_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS task_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      field_name TEXT,
      old_value TEXT,
      new_value TEXT,
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_progress_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_time_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      duration_minutes INTEGER DEFAULT 0,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

        CREATE TABLE IF NOT EXISTS reference_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            seed_key TEXT,
            category TEXT NOT NULL,
            section_key TEXT DEFAULT '',
            is_favorite INTEGER NOT NULL DEFAULT 0,
            sort_order INTEGER NOT NULL DEFAULT 0,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            content TEXT DEFAULT '',
            url TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

    CREATE TABLE IF NOT EXISTS work_hours (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      hours_worked REAL NOT NULL DEFAULT 0,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

    if (!hasColumn('tasks', 'observations')) {
        db.exec(`ALTER TABLE tasks ADD COLUMN observations TEXT DEFAULT ''`);
    }

    if (!hasColumn('reference_entries', 'icon')) {
        db.exec(`ALTER TABLE reference_entries ADD COLUMN icon TEXT DEFAULT ''`);
    }

    const projectCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get().count;
    if (projectCount === 0) {
        const createdAt = now();
        const info = db.prepare(
            'INSERT INTO projects (name, description, color, created_at) VALUES (?, ?, ?, ?)'
        ).run('Rotina', 'Projeto inicial para organizar o dia a dia e preparar feedbacks.', '#0f766e', createdAt);

        insertActivity({
            projectId: info.lastInsertRowid,
            eventType: 'project_created',
            note: 'Projeto padrão criado automaticamente.',
            createdAt,
        });
    }

    seedReferenceEntries();
}

function listProgressEntries(taskId) {
    return db.prepare(
        `SELECT id, message, created_at AS createdAt
         FROM task_progress_entries
         WHERE task_id = ?
         ORDER BY created_at DESC`
    ).all(taskId);
}

function listTimeEntries(taskId) {
    return db.prepare(
        `SELECT
           id,
           started_at AS startedAt,
           ended_at AS endedAt,
           duration_minutes AS durationMinutes,
           note,
           created_at AS createdAt
         FROM task_time_entries
         WHERE task_id = ?
         ORDER BY started_at DESC`
    ).all(taskId);
}

function getTotalTrackedMinutes(taskId) {
    return db.prepare(
        `SELECT COALESCE(SUM(duration_minutes), 0) AS total
         FROM task_time_entries
         WHERE task_id = ?`
    ).get(taskId).total;
}

function getActiveTimeEntryForTask(taskId) {
    return db.prepare(
        `SELECT
           id,
           started_at AS startedAt,
           ended_at AS endedAt,
           duration_minutes AS durationMinutes,
           note,
           created_at AS createdAt
         FROM task_time_entries
         WHERE task_id = ? AND ended_at IS NULL
         ORDER BY started_at DESC
         LIMIT 1`
    ).get(taskId) || null;
}

function serializeTask(row) {
    return {
        id: row.id,
        projectId: row.project_id,
        projectName: row.project_name,
        projectColor: row.project_color,
        title: row.title,
        description: row.description,
        observations: row.observations || '',
        status: row.status,
        priority: row.priority,
        dueDate: row.due_date,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        completedAt: row.completed_at,
        progressEntries: listProgressEntries(row.id),
        timeEntries: listTimeEntries(row.id),
        totalTrackedMinutes: getTotalTrackedMinutes(row.id),
        activeTimeEntry: getActiveTimeEntryForTask(row.id),
    };
}

function listProjects() {
    return db.prepare(
        `SELECT id, name, description, color, created_at AS createdAt
         FROM projects
         ORDER BY created_at ASC`
    ).all();
}

function listTasks() {
    return db.prepare(
        `SELECT
           t.id,
           t.project_id,
           p.name AS project_name,
           p.color AS project_color,
           t.title,
           t.description,
           t.observations,
           t.status,
           t.priority,
           t.due_date,
           t.created_at,
           t.updated_at,
           t.completed_at
         FROM tasks t
         INNER JOIN projects p ON p.id = t.project_id
         ORDER BY
           CASE t.status WHEN 'doing' THEN 0 WHEN 'todo' THEN 1 ELSE 2 END,
           COALESCE(t.due_date, '9999-12-31') ASC,
           t.updated_at DESC`
    ).all().map(serializeTask);
}

function listActivity(limit = 150) {
    return db.prepare(
        `SELECT
           a.id,
           a.task_id AS taskId,
           a.project_id AS projectId,
           p.name AS projectName,
           t.title AS taskTitle,
           a.event_type AS eventType,
           a.field_name AS fieldName,
           a.old_value AS oldValue,
           a.new_value AS newValue,
           a.note,
           a.created_at AS createdAt
         FROM task_activity a
         LEFT JOIN tasks t ON t.id = a.task_id
         LEFT JOIN projects p ON p.id = COALESCE(a.project_id, t.project_id)
         ORDER BY a.created_at DESC
         LIMIT ?`
    ).all(limit);
}

function getStats() {
    const counts = db.prepare(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) AS todo,
           SUM(CASE WHEN status = 'doing' THEN 1 ELSE 0 END) AS doing,
           SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done,
           SUM(CASE WHEN due_date IS NOT NULL AND due_date < date('now') AND status != 'done' THEN 1 ELSE 0 END) AS overdue
         FROM tasks`
    ).get();

    const tracked = db.prepare(
        `SELECT COALESCE(SUM(duration_minutes), 0) AS totalMinutes
         FROM task_time_entries`
    ).get();

    return {
        total: counts.total || 0,
        todo: counts.todo || 0,
        doing: counts.doing || 0,
        done: counts.done || 0,
        overdue: counts.overdue || 0,
        trackedMinutes: tracked.totalMinutes || 0,
    };
}

function getActiveTimer() {
    return db.prepare(
        `SELECT
           e.id,
           e.task_id AS taskId,
           e.started_at AS startedAt,
           e.ended_at AS endedAt,
           e.duration_minutes AS durationMinutes,
           e.note,
           e.created_at AS createdAt,
           t.title AS taskTitle,
           p.name AS projectName
         FROM task_time_entries e
         INNER JOIN tasks t ON t.id = e.task_id
         INNER JOIN projects p ON p.id = t.project_id
         WHERE e.ended_at IS NULL
         ORDER BY e.started_at DESC
         LIMIT 1`
    ).get() || null;
}

function getBootstrapData() {
    return {
        projects: listProjects(),
        tasks: listTasks(),
        activity: listActivity(),
        stats: getStats(),
        activeTimer: getActiveTimer(),
        references: listReferenceEntries(),
    };
}

function insertActivity({ taskId = null, projectId = null, eventType, fieldName = null, oldValue = null, newValue = null, note = null, createdAt = now() }) {
    db.prepare(
        `INSERT INTO task_activity (task_id, project_id, event_type, field_name, old_value, new_value, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(taskId, projectId, eventType, fieldName, oldValue, newValue, note, createdAt);
}

function createProject({ name, description = '', color = '#1f6feb' }) {
    const createdAt = now();
    const info = db.prepare(
        `INSERT INTO projects (name, description, color, created_at)
         VALUES (?, ?, ?, ?)`
    ).run(name.trim(), description.trim(), color, createdAt);

    insertActivity({
        projectId: info.lastInsertRowid,
        eventType: 'project_created',
        note: `Projeto "${name.trim()}" criado.`,
        createdAt,
    });

    return listProjects().find((project) => project.id === info.lastInsertRowid);
}

function createTask({ projectId, title, description = '', observations = '', status = 'todo', priority = 'medium', dueDate = null }) {
    const createdAt = now();
    const info = db.prepare(
        `INSERT INTO tasks (project_id, title, description, observations, status, priority, due_date, created_at, updated_at, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
        projectId,
        title.trim(),
        description.trim(),
        observations.trim(),
        status,
        priority,
        dueDate || null,
        createdAt,
        createdAt,
        status === 'done' ? createdAt : null
    );

    insertActivity({
        taskId: info.lastInsertRowid,
        projectId,
        eventType: 'task_created',
        note: `Task "${title.trim()}" criada com prioridade ${priority}.`,
        createdAt,
    });

    return listTasks().find((task) => task.id === info.lastInsertRowid);
}

function getTaskById(taskId) {
    return db.prepare(
        `SELECT
           t.id,
           t.project_id,
           p.name AS project_name,
           p.color AS project_color,
           t.title,
           t.description,
           t.observations,
           t.status,
           t.priority,
           t.due_date,
           t.created_at,
           t.updated_at,
           t.completed_at
         FROM tasks t
         INNER JOIN projects p ON p.id = t.project_id
         WHERE t.id = ?`
    ).get(taskId);
}

function updateTask(taskId, updates) {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const fieldMap = {
        title: 'title',
        description: 'description',
        observations: 'observations',
        status: 'status',
        priority: 'priority',
        dueDate: 'due_date',
        projectId: 'project_id',
    };

    const nextValues = {
        title: updates.title !== undefined ? String(updates.title).trim() : existing.title,
        description: updates.description !== undefined ? String(updates.description).trim() : existing.description,
        observations: updates.observations !== undefined ? String(updates.observations).trim() : (existing.observations || ''),
        status: updates.status || existing.status,
        priority: updates.priority || existing.priority,
        due_date: updates.dueDate !== undefined ? (updates.dueDate || null) : existing.due_date,
        project_id: updates.projectId !== undefined ? Number(updates.projectId) : existing.project_id,
    };

    const changes = [];
    for (const [apiField, dbField] of Object.entries(fieldMap)) {
        const beforeValue = existing[dbField];
        const afterValue = nextValues[dbField];
        if ((beforeValue || null) !== (afterValue || null)) {
            changes.push({
                fieldName: apiField,
                oldValue: beforeValue,
                newValue: afterValue,
            });
        }
    }

    if (changes.length === 0) {
        return serializeTask(existing);
    }

    const updatedAt = now();
    const completedAt = nextValues.status === 'done'
        ? (existing.completed_at || updatedAt)
        : null;

    db.prepare(
        `UPDATE tasks
         SET project_id = ?, title = ?, description = ?, observations = ?, status = ?, priority = ?, due_date = ?, updated_at = ?, completed_at = ?
         WHERE id = ?`
    ).run(
        nextValues.project_id,
        nextValues.title,
        nextValues.description,
        nextValues.observations,
        nextValues.status,
        nextValues.priority,
        nextValues.due_date,
        updatedAt,
        completedAt,
        taskId
    );

    for (const change of changes) {
        insertActivity({
            taskId,
            projectId: nextValues.project_id,
            eventType: 'task_updated',
            fieldName: change.fieldName,
            oldValue: change.oldValue,
            newValue: change.newValue,
            createdAt: updatedAt,
        });
    }

    return serializeTask(getTaskById(taskId));
}

function addTaskNote(taskId, message) {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const createdAt = now();
    insertActivity({
        taskId,
        projectId: existing.project_id,
        eventType: 'note_added',
        note: message.trim(),
        createdAt,
    });

    return { success: true };
}

function addTaskProgress(taskId, message) {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const createdAt = now();
    const trimmedMessage = message.trim();
    db.prepare(
        `INSERT INTO task_progress_entries (task_id, message, created_at)
         VALUES (?, ?, ?)`
    ).run(taskId, trimmedMessage, createdAt);

    insertActivity({
        taskId,
        projectId: existing.project_id,
        eventType: 'progress_added',
        note: trimmedMessage,
        createdAt,
    });

    return {
        task: serializeTask(getTaskById(taskId)),
        activity: listActivity(1)[0] || null,
    };
}

function addTimeEntry(taskId, startedAt, endedAt, note = '') {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const startedAtTimestamp = new Date(startedAt).getTime();
    const endedAtTimestamp = new Date(endedAt).getTime();
    const nowTimestamp = Date.now();

    if (!isValidDateValue(startedAt) || !isValidDateValue(endedAt)) {
        const error = new Error('Informe um horario inicial e final validos.');
        error.statusCode = 400;
        throw error;
    }

    if (startedAtTimestamp >= endedAtTimestamp) {
        const error = new Error('O horario inicial precisa ser menor que o horario final.');
        error.statusCode = 400;
        throw error;
    }

    if (startedAtTimestamp > nowTimestamp || endedAtTimestamp > nowTimestamp) {
        const error = new Error('Nao e permitido lancar horarios maiores que a data e hora atual.');
        error.statusCode = 400;
        throw error;
    }

    const conflictingEntry = getConflictingTimeEntry(startedAt, endedAt);
    if (conflictingEntry) {
        const error = new Error('Conflito de horario com registro existente.');
        error.statusCode = 409;
        error.conflict = {
            taskTitle: conflictingEntry.taskTitle,
            projectName: conflictingEntry.projectName,
            startedAt: conflictingEntry.startedAt,
            endedAt: conflictingEntry.endedAt,
        };
        throw error;
    }

    const createdAt = now();
    const durationMinutes = minutesBetween(startedAt, endedAt);
    db.prepare(
        `INSERT INTO task_time_entries (task_id, started_at, ended_at, duration_minutes, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
    ).run(taskId, startedAt, endedAt, durationMinutes, note.trim(), createdAt);

    insertActivity({
        taskId,
        projectId: existing.project_id,
        eventType: 'time_logged',
        note: `Tempo registrado: ${durationMinutes} min${note.trim() ? ` | ${note.trim()}` : ''}`,
        createdAt,
    });

    return serializeTask(getTaskById(taskId));
}

function startTaskTimer(taskId, note = '') {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const createdAt = now();
    const activeTimer = getActiveTimer();
    if (activeTimer && activeTimer.taskId !== taskId) {
        stopTaskTimer(activeTimer.taskId, 'Timer pausado automaticamente ao iniciar outra task.', createdAt);
    }

    const sameTaskActive = db.prepare(
        `SELECT id FROM task_time_entries WHERE task_id = ? AND ended_at IS NULL LIMIT 1`
    ).get(taskId);
    if (sameTaskActive) {
        return serializeTask(getTaskById(taskId));
    }

    db.prepare(
        `INSERT INTO task_time_entries (task_id, started_at, ended_at, duration_minutes, note, created_at)
         VALUES (?, ?, NULL, 0, ?, ?)`
    ).run(taskId, createdAt, note.trim(), createdAt);

    insertActivity({
        taskId,
        projectId: existing.project_id,
        eventType: 'timer_started',
        note: `Timer iniciado.${note.trim() ? ` ${note.trim()}` : ''}`,
        createdAt,
    });

    return serializeTask(getTaskById(taskId));
}

function stopTaskTimer(taskId, note = '', endedAt = now()) {
    const existing = getTaskById(taskId);
    if (!existing) {
        return null;
    }

    const activeEntry = db.prepare(
        `SELECT id, started_at AS startedAt, note
         FROM task_time_entries
         WHERE task_id = ? AND ended_at IS NULL
         ORDER BY started_at DESC
         LIMIT 1`
    ).get(taskId);

    if (!activeEntry) {
        return serializeTask(existing);
    }

    const mergedNote = [activeEntry.note, note.trim()].filter(Boolean).join(' | ');
    const durationMinutes = minutesBetween(activeEntry.startedAt, endedAt);
    db.prepare(
        `UPDATE task_time_entries
         SET ended_at = ?, duration_minutes = ?, note = ?
         WHERE id = ?`
    ).run(endedAt, durationMinutes, mergedNote, activeEntry.id);

    insertActivity({
        taskId,
        projectId: existing.project_id,
        eventType: 'timer_stopped',
        note: `Timer finalizado: ${durationMinutes} min${mergedNote ? ` | ${mergedNote}` : ''}`,
        createdAt: endedAt,
    });

    return serializeTask(getTaskById(taskId));
}

function getFeedbackReport(startDate, endDate) {
    const start = `${startDate}T00:00:00.000Z`;
    const end = `${endDate}T23:59:59.999Z`;

    const activity = db.prepare(
        `SELECT
           a.created_at AS createdAt,
           a.event_type AS eventType,
           a.field_name AS fieldName,
           a.old_value AS oldValue,
           a.new_value AS newValue,
           a.note,
           t.title AS taskTitle,
           p.name AS projectName
         FROM task_activity a
         LEFT JOIN tasks t ON t.id = a.task_id
         LEFT JOIN projects p ON p.id = COALESCE(a.project_id, t.project_id)
         WHERE a.created_at BETWEEN ? AND ?
         ORDER BY a.created_at DESC`
    ).all(start, end);

    const completed = db.prepare(
        `SELECT t.title, p.name AS projectName, t.completed_at AS completedAt
         FROM tasks t
         INNER JOIN projects p ON p.id = t.project_id
         WHERE t.completed_at BETWEEN ? AND ?
         ORDER BY t.completed_at DESC`
    ).all(start, end);

    const trackedTime = db.prepare(
        `SELECT
           t.title AS taskTitle,
           p.name AS projectName,
           SUM(e.duration_minutes) AS totalMinutes
         FROM task_time_entries e
         INNER JOIN tasks t ON t.id = e.task_id
         INNER JOIN projects p ON p.id = t.project_id
         WHERE COALESCE(e.ended_at, e.started_at) BETWEEN ? AND ?
         GROUP BY e.task_id, t.title, p.name
         ORDER BY totalMinutes DESC, t.title ASC`
    ).all(start, end);

    const summary = {
        activityCount: activity.length,
        completedCount: completed.length,
        projectsTouched: [...new Set(activity.map((item) => item.projectName).filter(Boolean))].length,
        trackedMinutes: trackedTime.reduce((total, item) => total + (item.totalMinutes || 0), 0),
    };

    const lines = [
        '# Relatorio de feedback',
        `Periodo: ${startDate} ate ${endDate}`,
        '',
        `- Movimentacoes registradas: ${summary.activityCount}`,
        `- Tasks concluidas: ${summary.completedCount}`,
        `- Projetos tocados: ${summary.projectsTouched}`,
        `- Tempo registrado: ${summary.trackedMinutes} min`,
        '',
        '## Entregas concluidas',
    ];

    if (completed.length === 0) {
        lines.push('- Nenhuma task concluida no periodo.');
    } else {
        for (const item of completed) {
            lines.push(`- ${item.title} (${item.projectName}) em ${item.completedAt}`);
        }
    }

    lines.push('', '## Tempo por task');
    if (trackedTime.length === 0) {
        lines.push('- Nenhum tempo registrado no periodo.');
    } else {
        for (const item of trackedTime) {
            lines.push(`- ${item.taskTitle} (${item.projectName}): ${item.totalMinutes} min`);
        }
    }

    lines.push('', '## Historico relevante');
    if (activity.length === 0) {
        lines.push('- Nenhuma movimentacao no periodo.');
    } else {
        for (const item of activity.slice(0, 25)) {
            const detail = item.note || `${item.fieldName || item.eventType}: ${item.oldValue || '-'} -> ${item.newValue || '-'}`;
            lines.push(`- ${item.createdAt} | ${item.projectName || 'Sem projeto'} | ${item.taskTitle || 'Sem task'} | ${detail}`);
        }
    }

    return {
        summary,
        completed,
        trackedTime,
        activity,
        markdown: lines.join('\n'),
    };
}

function exportTasksAsCsv() {
    const tasks = listTasks();
    const header = ['id', 'project', 'title', 'status', 'priority', 'dueDate', 'observations', 'totalTrackedMinutes', 'createdAt', 'updatedAt', 'completedAt'];
    const rows = tasks.map((task) => [
        task.id,
        task.projectName,
        task.title,
        task.status,
        task.priority,
        task.dueDate || '',
        task.observations || '',
        task.totalTrackedMinutes || 0,
        task.createdAt,
        task.updatedAt,
        task.completedAt || '',
    ]);

    return [header, ...rows]
        .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
        .join('\n');
}

// ============ Work Hours Functions ============

function getWorkHours(date) {
    const row = db.prepare(
        `SELECT date, hours_worked AS hoursWorked, notes, created_at AS createdAt, updated_at AS updatedAt
         FROM work_hours
         WHERE date = ?`
    ).get(date);

    return row || null;
}

function saveWorkHours(date, hoursWorked, notes = '') {
    const existing = getWorkHours(date);
    const timestamp = now();

    if (existing) {
        db.prepare(
            `UPDATE work_hours
             SET hours_worked = ?, notes = ?, updated_at = ?
             WHERE date = ?`
        ).run(hoursWorked, notes, timestamp, date);
    } else {
        db.prepare(
            `INSERT INTO work_hours (date, hours_worked, notes, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`
        ).run(date, hoursWorked, notes, timestamp, timestamp);
    }

    return getWorkHours(date);
}

function calculateWorkHoursFromTasks(date) {
    // Calcula as horas trabalhadas baseado nos time entries das tasks
    // O servidor está em UTC, mas precisamos calcular para o timezone -03:00 (Brasil)
    const timezoneOffset = -3; // UTC-3 (Brasília)

    // Parse the date and create start/end in local timezone
    const [year, month, day] = date.split('-').map(Number);
    const startOfDayUTC = new Date(Date.UTC(year, month - 1, day, -timezoneOffset, 0, 0, 0));
    const endOfDayUTC = new Date(Date.UTC(year, month - 1, day, 23 - timezoneOffset, 59, 59, 999));

    // Get all time entries for the day
    const entries = db.prepare(
        `SELECT started_at, ended_at, duration_minutes
         FROM task_time_entries
         WHERE started_at >= ? AND started_at <= ?
           AND ended_at IS NOT NULL`
    ).all(startOfDayUTC.toISOString(), endOfDayUTC.toISOString());

    // Initialize array for 24 hours
    const hourlyMinutes = new Array(24).fill(0);

    // Calculate minutes worked per hour in local timezone (UTC-3)
    entries.forEach(entry => {
        const start = new Date(entry.started_at);
        const end = new Date(entry.ended_at);

        let current = new Date(start);
        while (current < end) {
            // Calculate hour in local timezone
            const hour = current.getUTCHours() + timezoneOffset;
            const localHour = hour < 0 ? hour + 24 : hour >= 24 ? hour - 24 : hour;

            const nextHour = new Date(current);
            nextHour.setUTCHours(current.getUTCHours() + 1, 0, 0, 0);

            const endTime = end < nextHour ? end : nextHour;
            const minutesInHour = (endTime - current) / (1000 * 60);

            if (localHour >= 0 && localHour < 24) {
                hourlyMinutes[localHour] += minutesInHour;
            }
            current = nextHour;
        }
    });

    const totalMinutes = hourlyMinutes.reduce((sum, m) => sum + m, 0);
    const hoursWorked = Math.round((totalMinutes / 60) * 100) / 100;

    return {
        totalMinutes,
        hoursWorked,
        hourlyMinutes,
        date,
    };
}

init();

module.exports = {
    createProject,
    createTask,
    createReferenceEntry,
    updateReferenceEntry,
    reorderReferenceEntries,
    deleteReferenceEntry,
    updateTask,
    addTaskNote,
    addTaskProgress,
    addTimeEntry,
    startTaskTimer,
    stopTaskTimer,
    getBootstrapData,
    getFeedbackReport,
    exportTasksAsCsv,
    getWorkHours,
    saveWorkHours,
    calculateWorkHoursFromTasks,
};

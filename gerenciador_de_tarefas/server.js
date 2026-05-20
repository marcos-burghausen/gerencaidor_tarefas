const path = require('path');
const express = require('express');
const {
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
} = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());
app.use('/vendor/dompurify', express.static(path.join(__dirname, 'node_modules', 'dompurify', 'dist')));
app.use('/vendor/highlightjs', express.static(path.join(__dirname, 'node_modules', '@highlightjs', 'cdn-assets')));
app.use('/vendor/quill', express.static(path.join(__dirname, 'node_modules', 'quill', 'dist')));
app.use(express.static(path.join(__dirname, 'public')));

function validateRequired(value, label) {
    if (!value || !String(value).trim()) {
        const error = new Error(`${label} is required`);
        error.statusCode = 400;
        throw error;
    }
}

app.get('/api/bootstrap', (_request, response) => {
    response.json(getBootstrapData());
});

app.post('/api/projects', (request, response, next) => {
    try {
        validateRequired(request.body.name, 'Project name');
        const project = createProject(request.body);
        response.status(201).json(project);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks', (request, response, next) => {
    try {
        validateRequired(request.body.title, 'Task title');
        if (!request.body.projectId) {
            const error = new Error('projectId is required');
            error.statusCode = 400;
            throw error;
        }
        const task = createTask({
            projectId: Number(request.body.projectId),
            title: request.body.title,
            description: request.body.description || '',
            observations: request.body.observations || '',
            status: request.body.status || 'todo',
            priority: request.body.priority || 'medium',
            dueDate: request.body.dueDate || null,
        });
        response.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

app.post('/api/references', (request, response, next) => {
    try {
        validateRequired(request.body.category, 'Reference category');
        validateRequired(request.body.title, 'Reference title');
        const reference = createReferenceEntry({
            category: request.body.category,
            sectionKey: request.body.sectionKey || '',
            isFavorite: Boolean(request.body.isFavorite),
            title: request.body.title,
            description: request.body.description || '',
            content: request.body.content || '',
            url: request.body.url || '',
        });
        response.status(201).json(reference);
    } catch (error) {
        next(error);
    }
});

app.patch('/api/references/:id', (request, response, next) => {
    try {
        validateRequired(request.body.category, 'Reference category');
        validateRequired(request.body.title, 'Reference title');
        const reference = updateReferenceEntry(Number(request.params.id), {
            category: request.body.category,
            sectionKey: request.body.sectionKey || '',
            isFavorite: Boolean(request.body.isFavorite),
            sortOrder: request.body.sortOrder ?? null,
            title: request.body.title,
            description: request.body.description || '',
            content: request.body.content || '',
            url: request.body.url || '',
        });
        if (!reference) {
            response.status(404).json({ error: 'Reference not found' });
            return;
        }
        response.json(reference);
    } catch (error) {
        next(error);
    }
});

app.post('/api/references/reorder', (request, response, next) => {
    try {
        const referenceIds = Array.isArray(request.body.referenceIds)
            ? request.body.referenceIds.map((referenceId) => Number(referenceId)).filter(Number.isInteger)
            : [];

        if (referenceIds.length === 0) {
            const error = new Error('referenceIds is required');
            error.statusCode = 400;
            throw error;
        }

        response.json(reorderReferenceEntries(referenceIds));
    } catch (error) {
        next(error);
    }
});

app.delete('/api/references/:id', (request, response, next) => {
    try {
        const reference = deleteReferenceEntry(Number(request.params.id));
        if (!reference) {
            response.status(404).json({ error: 'Reference not found' });
            return;
        }
        response.status(204).end();
    } catch (error) {
        next(error);
    }
});

app.patch('/api/tasks/:id', (request, response, next) => {
    try {
        const task = updateTask(Number(request.params.id), request.body);
        if (!task) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.json(task);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks/:id/notes', (request, response, next) => {
    try {
        validateRequired(request.body.message, 'Note message');
        const result = addTaskNote(Number(request.params.id), request.body.message);
        if (!result) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.status(201).json(result);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks/:id/progress', (request, response, next) => {
    try {
        validateRequired(request.body.message, 'Progress message');
        const result = addTaskProgress(Number(request.params.id), request.body.message);
        if (!result) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.status(201).json(result);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks/:id/time-entries', (request, response, next) => {
    try {
        validateRequired(request.body.startedAt, 'startedAt');
        validateRequired(request.body.endedAt, 'endedAt');
        const task = addTimeEntry(
            Number(request.params.id),
            String(request.body.startedAt),
            String(request.body.endedAt),
            request.body.note || ''
        );
        if (!task) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks/:id/timer/start', (request, response, next) => {
    try {
        const task = startTaskTimer(Number(request.params.id), request.body.note || '');
        if (!task) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

app.post('/api/tasks/:id/timer/stop', (request, response, next) => {
    try {
        const task = stopTaskTimer(Number(request.params.id), request.body.note || '');
        if (!task) {
            response.status(404).json({ error: 'Task not found' });
            return;
        }
        response.status(200).json(task);
    } catch (error) {
        next(error);
    }
});

app.get('/api/reports/feedback', (request, response, next) => {
    try {
        validateRequired(request.query.from, 'from');
        validateRequired(request.query.to, 'to');
        response.json(getFeedbackReport(String(request.query.from), String(request.query.to)));
    } catch (error) {
        next(error);
    }
});

app.get('/api/export.csv', (_request, response) => {
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', 'attachment; filename="task-history-export.csv"');
    response.send(exportTasksAsCsv());
});

// Work Hours routes
app.get('/api/work-hours/:date', (request, response, next) => {
    try {
        const date = request.params.date;
        const workHours = getWorkHours(date);
        const calculated = calculateWorkHoursFromTasks(date);

        if (workHours) {
            response.json({
                ...workHours,
                calculated: calculated.hoursWorked,
                hourlyMinutes: calculated.hourlyMinutes,
            });
        } else {
            response.json({
                date,
                hoursWorked: 0,
                notes: '',
                calculated: calculated.hoursWorked,
                hourlyMinutes: calculated.hourlyMinutes,
                createdAt: null,
                updatedAt: null,
            });
        }
    } catch (error) {
        next(error);
    }
});

app.post('/api/work-hours', (request, response, next) => {
    try {
        validateRequired(request.body.date, 'Date');
        const hoursWorked = Number(request.body.hoursWorked) || 0;
        const notes = String(request.body.notes || '').trim();

        const saved = saveWorkHours(request.body.date, hoursWorked, notes);
        response.status(200).json(saved);
    } catch (error) {
        next(error);
    }
});

app.get('*', (_request, response) => {
    response.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((error, _request, response, _next) => {
    const statusCode = error.statusCode || 500;
    response.status(statusCode).json({
        error: error.message || 'Internal server error',
        conflict: error.conflict || null,
    });
});

app.listen(port, () => {
    console.log(`Task History Hub running on http://0.0.0.0:${port}`);
});

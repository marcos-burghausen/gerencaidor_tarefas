const state = {
    projects: [],
    tasks: [],
    activity: [],
    references: [],
    stats: {},
    activeTimer: null,
    taskFeedback: {},
    expandedTasks: {},
    currentView: 'tasks',
    filters: {
        search: '',
        status: [], // Empty = show all
        priority: [], // Empty = show all
        projectId: [], // Empty = show all
    },
    referenceFilters: {
        search: '',
        category: 'all',
    },
    editingReferenceId: null,
};

const STATUS_LABELS = {
    todo: 'A fazer',
    doing: 'Em andamento',
    done: 'Concluida',
};

const PRIORITY_LABELS = {
    low: 'Baixa',
    medium: 'Media',
    high: 'Alta',
    critical: 'Critica',
};

const statsGrid = document.querySelector('#statsGrid');
const activeTimerBanner = document.querySelector('#activeTimerBanner');
const projectsList = document.querySelector('#projectsList');
const tasksList = document.querySelector('#tasksList');
const activityList = document.querySelector('#activityList');
const reportOutput = document.querySelector('#reportOutput');
const toastMessage = document.querySelector('#toastMessage');
const projectForm = document.querySelector('#projectForm');
const taskForm = document.querySelector('#taskForm');
const reportForm = document.querySelector('#reportForm');
const taskProjectSelect = document.querySelector('#taskProjectSelect');
const searchInput = document.querySelector('#searchInput');
const statusFilterTrigger = document.querySelector('#statusFilterTrigger');
const statusFilterDropdown = document.querySelector('#statusFilterDropdown');
const statusFilterOptions = document.querySelector('#statusFilterOptions');
const priorityFilterTrigger = document.querySelector('#priorityFilterTrigger');
const priorityFilterDropdown = document.querySelector('#priorityFilterDropdown');
const priorityFilterOptions = document.querySelector('#priorityFilterOptions');
const projectFilterTrigger = document.querySelector('#projectFilterTrigger');
const projectFilterDropdown = document.querySelector('#projectFilterDropdown');
const projectFilterOptions = document.querySelector('#projectFilterOptions');
const refreshButton = document.querySelector('#refreshButton');
const taskCardTemplate = document.querySelector('#taskCardTemplate');
const referenceForm = document.querySelector('#referenceForm');
const referencesList = document.querySelector('#referencesList');
const referenceSearchInput = document.querySelector('#referenceSearchInput');
const referenceCategoryFilter = document.querySelector('#referenceCategoryFilter');
const referenceCardTemplate = document.querySelector('#referenceCardTemplate');
const referenceFormCancelButton = document.querySelector('#referenceFormCancelButton');
const referenceNewButton = document.querySelector('#referenceNewButton');
const referenceSubmitButton = document.querySelector('#referenceSubmitButton');
const referenceEditorTrail = document.querySelector('#referenceEditorTrail');
const referenceEditorHeading = document.querySelector('#referenceEditorHeading');
const referenceEditorMeta = document.querySelector('#referenceEditorMeta');
const referenceEditorCategoryBadge = document.querySelector('#referenceEditorCategoryBadge');
const referenceEditorNewButton = document.querySelector('#referenceEditorNewButton');
const referenceEditorFavoriteButton = document.querySelector('#referenceEditorFavoriteButton');
const referenceEditorOpenLinkButton = document.querySelector('#referenceEditorOpenLinkButton');
const referenceRichEditor = document.querySelector('#referenceRichEditor');
const referenceEditorShell = referenceRichEditor?.closest('.rich-editor');
const referenceEditorToolbar = document.querySelector('#referenceEditorToolbar');
const referenceSlashMenu = document.querySelector('#referenceSlashMenu');
const referenceSlashMenuList = document.querySelector('#referenceSlashMenuList');
const referenceCodeLanguageSelect = document.querySelector('#referenceCodeLanguageSelect');
const referenceApplyCodeLanguageButton = document.querySelector('#referenceApplyCodeLanguageButton');
const referenceCalloutToneSelect = document.querySelector('#referenceCalloutToneSelect');
const referenceApplyCalloutButton = document.querySelector('#referenceApplyCalloutButton');
const referenceInsertTableButton = document.querySelector('#referenceInsertTableButton');
const referenceInsertRowBelowButton = document.querySelector('#referenceInsertRowBelowButton');
const referenceInsertColumnRightButton = document.querySelector('#referenceInsertColumnRightButton');
const referenceDeleteRowButton = document.querySelector('#referenceDeleteRowButton');
const referenceDeleteColumnButton = document.querySelector('#referenceDeleteColumnButton');
const referenceDeleteTableButton = document.querySelector('#referenceDeleteTableButton');
const viewTriggers = document.querySelectorAll('[data-view-trigger]');
const viewSections = document.querySelectorAll('[data-view]');

// Work Hours elements
const workHoursToggle = document.querySelector('#workHoursToggle');
const workHoursContent = document.querySelector('#workHoursContent');
const workHoursDate = document.querySelector('#workHoursDate');
const workHoursTodayButton = document.querySelector('#workHoursTodayButton');
const workHoursSummary = document.querySelector('#workHoursSummary');
const workHoursBar = document.querySelector('#workHoursBar');

let referenceQuill = null;
let referenceQuillFormatsRegistered = false;
let referenceToolbarMenusBound = false;
let referenceSlashMenuState = {
    isOpen: false,
    query: '',
    selectedIndex: 0,
    triggerIndex: null,
    cursorIndex: null,
};

const REFERENCE_CATEGORY_META = {
    git: { label: 'Git', icon: 'Gi' },
    operacao: { label: 'Operacao', icon: 'Op' },
    link: { label: 'Link', icon: 'Ln' },
    nota: { label: 'Nota', icon: 'Nt' },
};

const REFERENCE_CATEGORY_LABELS = Object.fromEntries(
    Object.entries(REFERENCE_CATEGORY_META).map(([key, value]) => [key, value.label])
);

function getReferenceCategoryMeta(category) {
    return REFERENCE_CATEGORY_META[category] || { label: 'Outro', icon: 'Pg' };
}

function sortReferences(references) {
    return [...references].sort((left, right) => {
        const leftSortOrder = Number(left.sortOrder || 0);
        const rightSortOrder = Number(right.sortOrder || 0);
        if (leftSortOrder !== rightSortOrder) {
            return leftSortOrder - rightSortOrder;
        }

        const leftUpdatedAt = new Date(left.updatedAt || left.createdAt || 0).getTime();
        const rightUpdatedAt = new Date(right.updatedAt || right.createdAt || 0).getTime();
        if (leftUpdatedAt !== rightUpdatedAt) {
            return rightUpdatedAt - leftUpdatedAt;
        }

        return Number(left.id || 0) - Number(right.id || 0);
    });
}

function getReferenceById(referenceId) {
    return state.references.find((reference) => reference.id === referenceId) || null;
}

function isReferenceFavorite(referenceId) {
    return Boolean(getReferenceById(referenceId)?.isFavorite);
}

function getReferenceSectionTitle(reference) {
    const sectionKey = String(reference.sectionKey || '').trim();
    return sectionKey || REFERENCE_CATEGORY_LABELS[reference.category] || 'Outros';
}

function getReferenceFormSnapshot() {
    if (!referenceForm) {
        return null;
    }

    return {
        category: referenceForm.elements.category?.value || 'nota',
        sectionKey: String(referenceForm.elements.sectionKey?.value || '').trim(),
        title: String(referenceForm.elements.title?.value || '').trim(),
        url: String(referenceForm.elements.url?.value || '').trim(),
        isFavorite: Boolean(referenceForm.elements.isFavorite?.checked),
    };
}

function buildReferencePayload(referenceLike) {
    return {
        category: String(referenceLike.category || 'git').trim(),
        sectionKey: String(referenceLike.sectionKey || '').trim(),
        isFavorite: Boolean(referenceLike.isFavorite),
        sortOrder: referenceLike.sortOrder === null || referenceLike.sortOrder === undefined || referenceLike.sortOrder === ''
            ? null
            : Number(referenceLike.sortOrder),
        icon: String(referenceLike.icon || '').trim().substring(0, 2),
        title: String(referenceLike.title || '').trim(),
        description: String(referenceLike.description || '').trim(),
        content: String(referenceLike.content || ''),
        url: String(referenceLike.url || '').trim(),
    };
}

async function toggleReferenceFavorite(referenceId) {
    const reference = getReferenceById(referenceId);
    if (!reference) {
        return;
    }

    const updatedReference = await requestJson(`/api/references/${referenceId}`, {
        method: 'PATCH',
        body: JSON.stringify(buildReferencePayload({
            ...reference,
            isFavorite: !reference.isFavorite,
        })),
    });

    setState({
        references: upsertReferenceInState(updatedReference),
        currentView: 'references',
    });

    if (state.editingReferenceId === referenceId) {
        populateReferenceForm(updatedReference);
    }
}

async function duplicateReference(referenceId) {
    const reference = getReferenceById(referenceId);
    if (!reference) {
        return;
    }

    const duplicated = await requestJson('/api/references', {
        method: 'POST',
        body: JSON.stringify(buildReferencePayload({
            ...reference,
            title: `${reference.title} (copia)`,
            isFavorite: false,
            sortOrder: null,
        })),
    });

    setState({
        references: upsertReferenceInState(duplicated),
        currentView: 'references',
    });

    showToast(`Pagina "${reference.title}" duplicada`);
}

function exportReferenceToMarkdown(referenceId) {
    const reference = getReferenceById(referenceId);
    if (!reference) {
        return;
    }

    const htmlContent = reference.content || '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    let markdown = `# ${reference.title}\n\n`;

    if (reference.description) {
        markdown += `> ${reference.description}\n\n`;
    }

    if (reference.url) {
        markdown += `🔗 [${reference.url}](${reference.url})\n\n`;
    }

    markdown += `---\n\n`;

    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    markdown += textContent;

    markdown += `\n\n---\n\n`;
    markdown += `Categoria: ${getReferenceCategoryMeta(reference.category).label}\n`;
    markdown += `Criado: ${new Date(reference.createdAt).toLocaleString('pt-BR')}\n`;
    markdown += `Atualizado: ${new Date(reference.updatedAt).toLocaleString('pt-BR')}\n`;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reference.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Exportado: ${reference.title}`);
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ error: 'Erro inesperado' }));
        const error = new Error(errorBody.error || 'Erro inesperado');
        error.conflict = errorBody.conflict || null;
        throw error;
    }

    return response.json();
}

function buildConflictMessage(conflict) {
    if (!conflict) {
        return 'Conflito de horario com registro existente.';
    }

    const taskTitle = conflict.taskTitle || 'outra task';
    const projectName = conflict.projectName || 'sem projeto';
    const startedAt = formatDate(conflict.startedAt);
    const endedAt = formatDate(conflict.endedAt || conflict.startedAt);

    return `Conflito de horario com "${taskTitle}" (${projectName}) entre ${startedAt} e ${endedAt}.`;
}

function formatDate(dateString) {
    if (!dateString) {
        return 'Sem data';
    }

    return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'medium',
        timeStyle: dateString.includes('T') ? 'short' : undefined,
    }).format(new Date(dateString));
}

function formatMinutes(minutes) {
    const total = Number(minutes || 0);
    const hours = Math.floor(total / 60);
    const remainingMinutes = total % 60;
    if (hours === 0) {
        return `${remainingMinutes} min`;
    }
    return `${hours}h ${String(remainingMinutes).padStart(2, '0')}min`;
}

function formatDateTimeLocal(dateString) {
    if (!dateString) {
        return '';
    }
    const date = new Date(dateString);
    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getCurrentDateTimeLocal() {
    return formatDateTimeLocal(new Date().toISOString());
}

function splitLocalDateTime(value) {
    if (!value || !value.includes('T')) {
        return { date: '', time: '' };
    }

    const [date, time] = value.split('T');
    return {
        date,
        time: time.slice(0, 5),
    };
}

function combineLocalDateTime(date, time) {
    if (!date || !time) {
        return '';
    }

    return `${date}T${time}`;
}

function applyPickerValue(pickerElement, value) {
    const hiddenInput = pickerElement.querySelector('input[type="hidden"]');
    const valueElement = pickerElement.querySelector('.manual-picker-value');
    const dateInput = pickerElement.querySelector('[data-picker-date]');
    const timeInput = pickerElement.querySelector('[data-picker-time]');
    const { date, time } = splitLocalDateTime(value);

    hiddenInput.value = value;
    dateInput.value = date;
    timeInput.value = time;
    valueElement.textContent = value ? formatDate(value) : 'Selecionar data e hora';
}

function closeManualPickers(scope) {
    scope.querySelectorAll('[data-picker-popover]').forEach((popover) => {
        popover.classList.add('hidden');
    });
}

let manualPickerOutsideClickBound = false;

function bindManualPickerOutsideClick() {
    if (manualPickerOutsideClickBound) {
        return;
    }

    document.addEventListener('click', (event) => {
        document.querySelectorAll('.time-entry-form').forEach((formElement) => {
            if (!formElement.contains(event.target)) {
                closeManualPickers(formElement);
            }
        });
    });

    manualPickerOutsideClickBound = true;
}

function initializeManualPicker(pickerElement, options) {
    const trigger = pickerElement.querySelector('.manual-picker-trigger');
    const popover = pickerElement.querySelector('[data-picker-popover]');
    const dateInput = pickerElement.querySelector('[data-picker-date]');
    const timeInput = pickerElement.querySelector('[data-picker-time]');
    const clearButton = pickerElement.querySelector('[data-picker-clear]');
    const nowButton = pickerElement.querySelector('[data-picker-now]');
    const confirmButton = pickerElement.querySelector('[data-picker-confirm]');
    const currentDateTimeLocal = getCurrentDateTimeLocal();
    const initialValue = options.initialValue || '';
    const { date, time } = splitLocalDateTime(initialValue || currentDateTimeLocal);

    dateInput.max = currentDateTimeLocal.slice(0, 10);
    timeInput.value = time;
    dateInput.value = date;
    applyPickerValue(pickerElement, initialValue);

    trigger.addEventListener('click', () => {
        const isHidden = popover.classList.contains('hidden');
        closeManualPickers(options.scope);
        if (isHidden) {
            popover.classList.remove('hidden');
        }
    });

    clearButton.addEventListener('click', () => {
        dateInput.value = '';
        timeInput.value = '';
    });

    nowButton.addEventListener('click', () => {
        const nowValue = getCurrentDateTimeLocal();
        const nowParts = splitLocalDateTime(nowValue);
        dateInput.max = nowValue.slice(0, 10);
        dateInput.value = nowParts.date;
        timeInput.value = nowParts.time;
    });

    confirmButton.addEventListener('click', () => {
        const combinedValue = combineLocalDateTime(dateInput.value, timeInput.value);
        applyPickerValue(pickerElement, combinedValue);
        popover.classList.add('hidden');
    });
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function normalizeReferenceTextToHtml(value) {
    return escapeHtml(value || '').replaceAll('\n', '<br>');
}

function looksLikeHtml(value) {
    return /<\/?[a-z][\s\S]*>/i.test(String(value || ''));
}

function getSafeReferenceContentHtml(value) {
    const sourceHtml = looksLikeHtml(value) ? String(value || '') : normalizeReferenceTextToHtml(value || '');

    if (window.DOMPurify) {
        return window.DOMPurify.sanitize(sourceHtml, {
            ALLOWED_TAGS: ['a', 'b', 'blockquote', 'br', 'code', 'div', 'em', 'h1', 'h2', 'h3', 'i', 'li', 'mark', 'ol', 'p', 'pre', 'span', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul'],
            ALLOWED_ATTR: ['class', 'href', 'rel', 'style', 'target', 'data-language', 'data-row', 'colspan', 'rowspan'],
        });
    }

    return normalizeReferenceTextToHtml(value || '');
}

function getReferenceContentText(value) {
    const container = document.createElement('div');
    container.innerHTML = getSafeReferenceContentHtml(value);
    return (container.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
}

function registerReferenceQuillFormats() {
    if (!window.Quill || referenceQuillFormatsRegistered) {
        return;
    }

    const SizeStyle = window.Quill.import('attributors/style/size');
    const Parchment = window.Quill.import('parchment');
    SizeStyle.whitelist = ['12px', '14px', '16px', '18px', '22px', '28px'];
    window.Quill.register(SizeStyle, true);

    const CalloutClass = new Parchment.ClassAttributor('callout', 'ql-callout', {
        scope: Parchment.Scope.BLOCK,
        whitelist: ['info', 'warning', 'success'],
    });
    window.Quill.register(CalloutClass, true);
    referenceQuillFormatsRegistered = true;
}

function getReferenceSyntaxLanguages() {
    return [
        { key: 'plain', label: 'Texto' },
        { key: 'bash', label: 'Bash' },
        { key: 'javascript', label: 'JavaScript' },
        { key: 'json', label: 'JSON' },
        { key: 'python', label: 'Python' },
        { key: 'sql', label: 'SQL' },
        { key: 'xml', label: 'HTML/XML' },
        { key: 'yaml', label: 'YAML' },
    ];
}

function normalizeCodeLanguage(language) {
    return language === 'plaintext' ? 'plain' : (language || 'plain');
}

function initializeReferenceQuill() {
    if (!window.Quill || !referenceRichEditor) {
        return;
    }

    bindReferenceToolbarMenus();
    registerReferenceQuillFormats();
    referenceQuill = new window.Quill(referenceRichEditor, {
        theme: 'snow',
        placeholder: 'Comando, anotacao ou passo a passo',
        modules: {
            toolbar: '#referenceEditorToolbar',
            syntax: {
                hljs: window.hljs,
                languages: getReferenceSyntaxLanguages(),
            },
            table: true,
        },
    });

    referenceQuill.on('text-change', () => {
        syncReferenceEditorToInput();
        syncReferenceSlashMenu();
    });

    referenceQuill.on('selection-change', (range) => {
        setReferenceEditorContextState(Boolean(range));
        if (!range) {
            closeReferenceSlashMenu();
            return;
        }

        syncReferenceSlashMenu();
    });

    referenceQuill.root.addEventListener('keydown', handleReferenceSlashMenuKeydown);
    referenceQuill.root.addEventListener('focus', () => setReferenceEditorContextState(true));
}

function setReferenceEditorContextState(isEngaged) {
    if (!referenceEditorShell) {
        return;
    }

    referenceEditorShell.classList.toggle('is-engaged', Boolean(isEngaged));
}

function closeReferenceToolbarMenus(activeMenu = null) {
    if (!referenceEditorToolbar) {
        return;
    }

    referenceEditorToolbar.querySelectorAll('.editor-toolbar-menu[open]').forEach((menuElement) => {
        if (menuElement !== activeMenu) {
            menuElement.open = false;
        }
    });
}

function bindReferenceToolbarMenus() {
    if (referenceToolbarMenusBound || !referenceEditorToolbar) {
        return;
    }

    referenceEditorToolbar.querySelectorAll('.editor-toolbar-menu').forEach((menuElement) => {
        menuElement.addEventListener('toggle', () => {
            if (menuElement.open) {
                closeReferenceToolbarMenus(menuElement);
            }
        });
    });

    document.addEventListener('click', (event) => {
        if (!referenceEditorToolbar.contains(event.target)) {
            closeReferenceToolbarMenus();
        }

        if (referenceSlashMenuState.isOpen && referenceEditorShell && !referenceEditorShell.contains(event.target)) {
            closeReferenceSlashMenu();
        }
    });

    referenceToolbarMenusBound = true;
}

function getReferenceSlashCommands() {
    return [
        {
            key: 'texto',
            label: 'Texto',
            description: 'Paragrafo simples',
            keywords: ['texto', 'paragrafo', 'plain'],
            execute: () => clearReferenceBlockFormatting(),
        },
        {
            key: 'titulo1',
            label: 'Titulo 1',
            description: 'Cabecalho principal',
            keywords: ['titulo', 'heading', 'h1'],
            execute: () => {
                clearReferenceBlockFormatting();
                referenceQuill.formatLine(referenceQuill.getSelection(true).index, 1, 'header', 1, 'user');
            },
        },
        {
            key: 'titulo2',
            label: 'Titulo 2',
            description: 'Cabecalho secundario',
            keywords: ['titulo', 'heading', 'h2'],
            execute: () => {
                clearReferenceBlockFormatting();
                referenceQuill.formatLine(referenceQuill.getSelection(true).index, 1, 'header', 2, 'user');
            },
        },
        {
            key: 'lista',
            label: 'Lista',
            description: 'Lista com marcadores',
            keywords: ['lista', 'bullet'],
            execute: () => {
                clearReferenceBlockFormatting();
                referenceQuill.formatLine(referenceQuill.getSelection(true).index, 1, 'list', 'bullet', 'user');
            },
        },
        {
            key: 'numerada',
            label: 'Lista numerada',
            description: 'Lista ordenada',
            keywords: ['numero', 'ordered'],
            execute: () => {
                clearReferenceBlockFormatting();
                referenceQuill.formatLine(referenceQuill.getSelection(true).index, 1, 'list', 'ordered', 'user');
            },
        },
        {
            key: 'citacao',
            label: 'Citacao',
            description: 'Bloco de citacao',
            keywords: ['quote', 'citacao'],
            execute: () => {
                clearReferenceBlockFormatting();
                referenceQuill.formatLine(referenceQuill.getSelection(true).index, 1, 'blockquote', true, 'user');
            },
        },
        {
            key: 'codigo',
            label: 'Codigo',
            description: 'Bloco de codigo com a linguagem atual',
            keywords: ['code', 'codigo'],
            execute: () => {
                clearReferenceBlockFormatting();
                applyCodeLanguageToActiveBlock();
            },
        },
        {
            key: 'aviso',
            label: 'Aviso',
            description: 'Callout com o tom selecionado',
            keywords: ['callout', 'warning', 'aviso'],
            execute: () => {
                clearReferenceBlockFormatting();
                applyCalloutToSelection();
            },
        },
        {
            key: 'tabela',
            label: 'Tabela',
            description: 'Insere tabela 2x2',
            keywords: ['table', 'tabela'],
            execute: () => {
                insertReferenceTable(2, 2);
            },
        },
    ];
}

function getFilteredReferenceSlashCommands(query) {
    const normalizedQuery = String(query || '').trim().toLowerCase();
    const commands = getReferenceSlashCommands();
    if (!normalizedQuery) {
        return commands;
    }

    return commands.filter((command) => {
        const haystack = [command.label, command.description, ...(command.keywords || [])]
            .join(' ')
            .toLowerCase();
        return haystack.includes(normalizedQuery);
    });
}

function getReferenceSlashContext() {
    if (!referenceQuill) {
        return null;
    }

    const selection = referenceQuill.getSelection();
    if (!selection || selection.length > 0) {
        return null;
    }

    const [line, offset] = referenceQuill.getLine(selection.index);
    if (!line) {
        return null;
    }

    const lineStartIndex = selection.index - offset;
    const textBeforeCursor = referenceQuill.getText(lineStartIndex, offset);
    const match = textBeforeCursor.match(/(?:^|\s)\/([a-z0-9-]*)$/i);
    if (!match) {
        return null;
    }

    const slashOffset = match[0].lastIndexOf('/');
    return {
        query: (match[1] || '').toLowerCase(),
        triggerIndex: selection.index - (match[0].length - slashOffset),
        cursorIndex: selection.index,
    };
}

function renderReferenceSlashMenu() {
    if (!referenceSlashMenu || !referenceSlashMenuList) {
        return;
    }

    const commands = getFilteredReferenceSlashCommands(referenceSlashMenuState.query);
    if (!referenceSlashMenuState.isOpen || commands.length === 0) {
        referenceSlashMenu.classList.add('hidden');
        referenceSlashMenuList.innerHTML = '';
        return;
    }

    referenceSlashMenuState.selectedIndex = Math.min(referenceSlashMenuState.selectedIndex, commands.length - 1);
    referenceSlashMenuList.innerHTML = '';

    commands.forEach((command, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'reference-slash-menu-item';
        button.classList.toggle('is-selected', index === referenceSlashMenuState.selectedIndex);
        button.innerHTML = `<strong>${escapeHtml(command.label)}</strong><small>${escapeHtml(command.description)}</small>`;
        button.addEventListener('mousedown', (event) => {
            event.preventDefault();
        });
        button.addEventListener('click', () => {
            applyReferenceSlashCommand(command);
        });
        referenceSlashMenuList.appendChild(button);
    });

    referenceSlashMenu.classList.remove('hidden');
}

function openReferenceSlashMenu(context) {
    referenceSlashMenuState = {
        isOpen: true,
        query: context.query,
        selectedIndex: 0,
        triggerIndex: context.triggerIndex,
        cursorIndex: context.cursorIndex,
    };
    renderReferenceSlashMenu();
}

function closeReferenceSlashMenu() {
    referenceSlashMenuState = {
        isOpen: false,
        query: '',
        selectedIndex: 0,
        triggerIndex: null,
        cursorIndex: null,
    };
    renderReferenceSlashMenu();
}

function syncReferenceSlashMenu() {
    const context = getReferenceSlashContext();
    if (!context) {
        closeReferenceSlashMenu();
        return;
    }

    if (!referenceSlashMenuState.isOpen) {
        openReferenceSlashMenu(context);
        return;
    }

    referenceSlashMenuState.query = context.query;
    referenceSlashMenuState.triggerIndex = context.triggerIndex;
    referenceSlashMenuState.cursorIndex = context.cursorIndex;
    referenceSlashMenuState.selectedIndex = 0;
    renderReferenceSlashMenu();
}

function clearReferenceBlockFormatting() {
    if (!referenceQuill) {
        return;
    }

    const selection = referenceQuill.getSelection(true);
    if (!selection) {
        return;
    }

    referenceQuill.formatLine(selection.index, 1, 'header', false, 'user');
    referenceQuill.formatLine(selection.index, 1, 'list', false, 'user');
    referenceQuill.formatLine(selection.index, 1, 'blockquote', false, 'user');
    referenceQuill.formatLine(selection.index, 1, 'code-block', false, 'user');
    referenceQuill.formatLine(selection.index, 1, 'callout', false, 'user');
}

function applyReferenceSlashCommand(command) {
    if (!referenceQuill || !referenceSlashMenuState.isOpen || referenceSlashMenuState.triggerIndex === null) {
        return;
    }

    const lengthToDelete = Math.max((referenceSlashMenuState.cursorIndex || referenceSlashMenuState.triggerIndex) - referenceSlashMenuState.triggerIndex, 0);
    if (lengthToDelete > 0) {
        referenceQuill.deleteText(referenceSlashMenuState.triggerIndex, lengthToDelete, 'user');
    }

    referenceQuill.setSelection(referenceSlashMenuState.triggerIndex, 0, 'silent');
    command.execute();
    syncReferenceEditorToInput();
    closeReferenceSlashMenu();
}

function handleReferenceSlashMenuKeydown(event) {
    if (!referenceSlashMenuState.isOpen) {
        return;
    }

    const commands = getFilteredReferenceSlashCommands(referenceSlashMenuState.query);
    if (!commands.length) {
        closeReferenceSlashMenu();
        return;
    }

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        referenceSlashMenuState.selectedIndex = (referenceSlashMenuState.selectedIndex + 1) % commands.length;
        renderReferenceSlashMenu();
        return;
    }

    if (event.key === 'ArrowUp') {
        event.preventDefault();
        referenceSlashMenuState.selectedIndex = (referenceSlashMenuState.selectedIndex - 1 + commands.length) % commands.length;
        renderReferenceSlashMenu();
        return;
    }

    if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        applyReferenceSlashCommand(commands[referenceSlashMenuState.selectedIndex]);
        return;
    }

    if (event.key === 'Escape') {
        event.preventDefault();
        closeReferenceSlashMenu();
    }
}

function getReferenceEditorRawHtml() {
    if (!referenceQuill) {
        return referenceRichEditor?.innerHTML || '';
    }

    return referenceQuill.getText().trim() ? referenceQuill.root.innerHTML : '';
}

function syncReferenceEditorToInput() {
    referenceForm.elements.content.value = getSafeReferenceContentHtml(getReferenceEditorRawHtml());
}

function setReferenceEditorContent(value) {
    const safeHtml = getSafeReferenceContentHtml(value || '');
    if (referenceQuill) {
        if (!safeHtml) {
            referenceQuill.setContents([]);
        } else {
            referenceQuill.clipboard.dangerouslyPasteHTML(safeHtml);
        }
    } else if (referenceRichEditor) {
        referenceRichEditor.innerHTML = safeHtml;
    }
    syncReferenceEditorToInput();
}

function getReferenceTableModule() {
    return referenceQuill ? referenceQuill.getModule('table') : null;
}

function promptForPositiveInteger(message, fallbackValue) {
    const rawValue = window.prompt(message, String(fallbackValue));
    if (rawValue === null) {
        return null;
    }

    const value = Number(rawValue);
    if (!Number.isInteger(value) || value < 1 || value > 12) {
        showToast('error', 'Informe um numero inteiro entre 1 e 12.');
        return null;
    }

    return value;
}

function applyCodeLanguageToActiveBlock() {
    if (!referenceQuill) {
        return;
    }

    const selection = referenceQuill.getSelection(true);
    if (!selection) {
        return;
    }

    const language = normalizeCodeLanguage(referenceCodeLanguageSelect.value);
    referenceQuill.formatLine(selection.index, Math.max(selection.length, 1), 'code-block', language, 'user');
    syncReferenceEditorToInput();
    showToast('success', `Linguagem ${language} aplicada ao bloco de codigo.`);
}

function applyCalloutToSelection() {
    if (!referenceQuill) {
        return;
    }

    const selection = referenceQuill.getSelection(true);
    if (!selection) {
        showToast('error', 'Selecione uma linha ou posicione o cursor para aplicar o aviso.');
        return;
    }

    const tone = referenceCalloutToneSelect.value || 'warning';
    referenceQuill.formatLine(selection.index, Math.max(selection.length, 1), 'callout', tone, 'user');
    syncReferenceEditorToInput();
    showToast('success', `Bloco de aviso ${tone} aplicado.`);
}

function insertReferenceTable(defaultRows = null, defaultColumns = null) {
    const tableModule = getReferenceTableModule();
    if (!referenceQuill || !tableModule) {
        return;
    }

    const rows = defaultRows ?? promptForPositiveInteger('Quantas linhas a tabela deve ter?', 3);
    if (rows === null) {
        return;
    }

    const columns = defaultColumns ?? promptForPositiveInteger('Quantas colunas a tabela deve ter?', 3);
    if (columns === null) {
        return;
    }

    tableModule.insertTable(rows, columns);
    syncReferenceEditorToInput();
    showToast('success', `Tabela ${rows}x${columns} inserida.`);
}

function runReferenceTableAction(action, successMessage) {
    const tableModule = getReferenceTableModule();
    if (!referenceQuill || !tableModule) {
        return;
    }

    const selection = referenceQuill.getSelection(true);
    const [table] = tableModule.getTable(selection);
    if (!table) {
        showToast('error', 'Posicione o cursor dentro de uma tabela para usar essa acao.');
        return;
    }

    action(tableModule);
    syncReferenceEditorToInput();
    showToast('success', successMessage);
}

function enhanceReferenceContentElement(contentElement) {
    contentElement.querySelectorAll('.ql-code-block-container').forEach((blockContainer) => {
        const language = blockContainer.dataset.language || 'plain';
        const codeText = Array.from(blockContainer.querySelectorAll('.ql-code-block'))
            .map((line) => line.textContent || '')
            .join('\n');

        const pre = document.createElement('pre');
        pre.dataset.language = language;

        const code = document.createElement('code');
        code.textContent = codeText;
        pre.appendChild(code);
        blockContainer.replaceWith(pre);
    });

    if (!window.hljs) {
        return;
    }

    contentElement.querySelectorAll('pre code').forEach((codeElement) => {
        const language = normalizeCodeLanguage(codeElement.parentElement?.dataset.language || 'plain');
        if (language === 'plain') {
            codeElement.classList.add('hljs');
            return;
        }

        codeElement.classList.add(`language-${language}`);

        try {
            window.hljs.highlightElement(codeElement);
        } catch (_error) {
            codeElement.classList.add('hljs');
        }
    });
}

function setState(nextState) {
    console.log('=== setState() called ===');
    Object.assign(state, nextState);
    console.log('State updated, calling renderAll()...');
    renderAll();
    console.log('=== setState() completed ===');
}

function setCurrentView(viewName) {
    state.currentView = viewName;
    renderViews();
}

function upsertReferenceInState(updatedReference) {
    const nextReferences = [...state.references];
    const index = nextReferences.findIndex((reference) => reference.id === updatedReference.id);
    if (index >= 0) {
        nextReferences[index] = updatedReference;
        return sortReferences(nextReferences);
    }

    return sortReferences([...nextReferences, updatedReference]);
}

function removeReferenceFromState(referenceId) {
    return state.references.filter((reference) => reference.id !== referenceId);
}

function resetReferenceForm() {
    referenceForm.reset();
    referenceForm.elements.referenceId.value = '';
    referenceForm.elements.category.value = 'git';
    referenceForm.elements.sectionKey.value = '';
    referenceForm.elements.isFavorite.checked = false;
    setReferenceEditorContent('');
    state.editingReferenceId = null;
    closeReferenceSlashMenu();
    setReferenceEditorContextState(false);
    renderReferenceFormState();
}

function populateReferenceForm(reference) {
    referenceForm.elements.referenceId.value = String(reference.id);
    referenceForm.elements.category.value = reference.category;
    referenceForm.elements.sectionKey.value = reference.sectionKey || '';
    referenceForm.elements.isFavorite.checked = Boolean(reference.isFavorite);
    referenceForm.elements.title.value = reference.title;
    referenceForm.elements.description.value = reference.description || '';
    setReferenceEditorContent(reference.content || '');
    referenceForm.elements.url.value = reference.url || '';
    state.editingReferenceId = reference.id;
    renderReferenceFormState();
}

function renderReferenceFormState() {
    const isEditing = Boolean(state.editingReferenceId);
    const snapshot = getReferenceFormSnapshot();
    const categoryMeta = getReferenceCategoryMeta(snapshot?.category);
    const title = snapshot?.title || (isEditing ? 'Documento sem titulo' : 'Novo documento');
    const sectionLabel = snapshot?.sectionKey || categoryMeta.label;
    const metaParts = [sectionLabel];

    if (snapshot?.isFavorite) {
        metaParts.push('Favorito');
    }

    if (snapshot?.url) {
        metaParts.push('Com link');
    }

    referenceSubmitButton.textContent = isEditing ? 'Atualizar referencia' : 'Salvar referencia';
    referenceFormCancelButton.classList.toggle('hidden', !isEditing);

    if (referenceEditorTrail) {
        referenceEditorTrail.textContent = `Workspace / Base de consulta / ${sectionLabel} / ${title}`;
    }

    if (referenceEditorHeading) {
        referenceEditorHeading.textContent = title;
    }

    if (referenceEditorMeta) {
        referenceEditorMeta.textContent = metaParts.join(' · ');
    }

    if (referenceEditorCategoryBadge) {
        referenceEditorCategoryBadge.textContent = categoryMeta.icon;
        referenceEditorCategoryBadge.dataset.referenceCategory = snapshot?.category || 'nota';
        referenceEditorCategoryBadge.title = categoryMeta.label;
    }

    if (referenceEditorFavoriteButton) {
        referenceEditorFavoriteButton.textContent = snapshot?.isFavorite ? 'Desfavoritar' : 'Favoritar';
    }

    if (referenceEditorOpenLinkButton) {
        const hasUrl = Boolean(snapshot?.url);
        referenceEditorOpenLinkButton.classList.toggle('hidden', !hasUrl);
        referenceEditorOpenLinkButton.disabled = !hasUrl;
    }
}

function updateTaskInState(updatedTask) {
    return state.tasks.map((task) => task.id === updatedTask.id ? updatedTask : task);
}

function prependActivityInState(activityItem) {
    if (!activityItem) {
        return state.activity;
    }

    return [activityItem, ...state.activity].slice(0, 150);
}

function setTaskFeedback(taskId, type, message) {
    state.taskFeedback = {
        ...state.taskFeedback,
        [taskId]: { type, message },
    };
    renderTasks();
}

function setTaskExpanded(taskId, isExpanded) {
    state.expandedTasks = {
        ...state.expandedTasks,
        [taskId]: isExpanded,
    };
    renderTasks();
}

let toastTimeoutId = null;

function showToast(type, message) {
    if (!toastMessage) {
        return;
    }

    toastMessage.classList.remove('hidden', 'is-success', 'is-error');
    toastMessage.classList.add(type === 'error' ? 'is-error' : 'is-success');
    toastMessage.textContent = message;

    if (toastTimeoutId) {
        clearTimeout(toastTimeoutId);
    }

    toastTimeoutId = window.setTimeout(() => {
        toastMessage.classList.add('hidden');
    }, 2500);
}

async function loadData() {
    console.log('=== loadData() called ===');
    const data = await requestJson('/api/bootstrap');
    console.log('Bootstrap data received:', data);
    console.log('Projects:', data.projects?.length, 'Tasks:', data.tasks?.length);
    setState(data);
    console.log('=== loadData() completed ===');
}

function renderAll() {
    console.log('=== renderAll() called ===');

    try {
        console.log('1. Calling renderViews()...');
        renderViews();
        console.log('2. renderViews() OK, calling renderStats()...');

        renderStats();
        console.log('3. renderStats() OK, calling renderActiveTimerBanner()...');

        renderActiveTimerBanner();
        console.log('4. renderActiveTimerBanner() OK, calling renderProjectSelectors()...');

        renderProjectSelectors();
        console.log('5. renderProjectSelectors() OK, calling renderProjects()...');

        renderProjects();
        console.log('6. renderProjects() OK, calling renderTasks()...');

        renderTasks();
        console.log('7. renderTasks() OK, calling renderActivity()...');

        renderActivity();
        console.log('8. renderActivity() OK, calling renderReferences()...');

        renderReferences();
        console.log('=== renderAll() completed ===');
    } catch (error) {
        console.error('!!! renderAll() FAILED !!!', error);
        console.error('Error stack:', error.stack);
        throw error;
    }
}

function renderViews() {
    viewSections.forEach((section) => {
        section.classList.toggle('hidden', section.dataset.view !== state.currentView);
    });

    viewTriggers.forEach((trigger) => {
        trigger.classList.toggle('is-active', trigger.dataset.viewTrigger === state.currentView);
    });
}

function renderStats() {
    const cards = [
        { label: 'Total', value: state.stats.total || 0 },
        { label: 'A fazer', value: state.stats.todo || 0 },
        { label: 'Em andamento', value: state.stats.doing || 0 },
        { label: 'Concluidas', value: state.stats.done || 0 },
        { label: 'Tempo total', value: formatMinutes(state.stats.trackedMinutes || 0) },
    ];

    statsGrid.innerHTML = cards.map((card) => `
    <article class="stat-card surface reveal">
      <span>${card.label}</span>
      <strong>${card.value}</strong>
    </article>
  `).join('');
}

function renderActiveTimerBanner() {
    if (!state.activeTimer) {
        activeTimerBanner.classList.add('hidden');
        activeTimerBanner.innerHTML = '';
        return;
    }

    activeTimerBanner.classList.remove('hidden');
    activeTimerBanner.innerHTML = `
      <div>
        <p class="eyebrow">Timer ativo</p>
        <strong>${escapeHtml(state.activeTimer.taskTitle)}</strong>
        <p>Projeto: ${escapeHtml(state.activeTimer.projectName)} | Iniciado em ${formatDate(state.activeTimer.startedAt)}</p>
      </div>
      <div class="timer-banner-meta">
        <span>${escapeHtml(state.activeTimer.note || 'Sem observacao inicial')}</span>
      </div>
    `;
}

function renderProjectSelectors() {
    const options = state.projects.map((project) => `
    <option value="${project.id}">${escapeHtml(project.name)}</option>
  `).join('');

    taskProjectSelect.innerHTML = options;

    // Render project filter checkboxes
    projectFilterOptions.innerHTML = state.projects.map((project) => `
        <label class="filter-checkbox">
            <input type="checkbox" value="${project.id}" ${state.filters.projectId.includes(String(project.id)) ? 'checked' : ''} />
            <span>${escapeHtml(project.name)}</span>
        </label>
    `).join('');

    // Add event listeners to newly created checkboxes
    projectFilterOptions.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleProjectFilterChange);
    });

    updateFilterDropdownLabel('projectFilterTrigger', state.filters.projectId, state.projects);
}

function renderProjects() {
    try {
        console.log('>>> renderProjects() called');
        projectsList.innerHTML = state.projects.map((project) => `
            <article class="project-card surface reveal">
                <div class="project-card-top">
                    <span class="color-dot" style="background:${escapeHtml(project.color)}"></span>
                    <strong>${escapeHtml(project.name)}</strong>
                </div>
                <p>${escapeHtml(project.description || 'Sem descricao')}</p>
                <small>Criado em ${formatDate(project.createdAt)}</small>
            </article>
        `).join('');
        console.log('>>> renderProjects() SUCCESS');
    } catch (error) {
        console.error('>>> renderProjects() ERROR:', error);
        throw error;
    }
}

function getFilteredTasks() {
    return state.tasks.filter((task) => {
        const searchableText = `${task.title} ${task.description} ${task.observations} `.toLowerCase();
        const matchesSearch = !state.filters.search || searchableText.includes(state.filters.search);
        const matchesStatus = state.filters.status.length === 0 || state.filters.status.includes(task.status);
        const matchesPriority = state.filters.priority.length === 0 || state.filters.priority.includes(task.priority);
        const matchesProject = state.filters.projectId.length === 0 || state.filters.projectId.includes(String(task.projectId));
        return matchesSearch && matchesStatus && matchesPriority && matchesProject;
    });
}

function renderProgressEntries(task) {
    if (!task.progressEntries.length) {
        return '<div class="empty-mini-state">Sem progresso registrado ainda.</div>';
    }

    return task.progressEntries.map((entry) => `
        < article class="mini-entry" >
        <p>${escapeHtml(entry.message)}</p>
        <small>${formatDate(entry.createdAt)}</small>
      </article >
        `).join('');
}

function renderTimeEntries(task) {
    if (!task.timeEntries.length) {
        return '<div class="empty-mini-state">Nenhum tempo lancado ainda.</div>';
    }

    return task.timeEntries.map((entry) => `
        < article class="mini-entry" >
        <p>${formatMinutes(entry.durationMinutes)} | ${formatDate(entry.startedAt)}${entry.endedAt ? ` ate ${formatDate(entry.endedAt)}` : ' | em andamento'}</p>
        <small>${escapeHtml(entry.note || 'Sem observacao')}</small>
      </article >
        `).join('');
}

function renderTasks() {
    console.log('=== renderTasks() called ===');
    console.log('tasksList element:', tasksList);
    console.log('Total tasks in state:', state.tasks?.length);

    bindManualPickerOutsideClick();
    const filteredTasks = getFilteredTasks();
    console.log('Filtered tasks:', filteredTasks.length);

    tasksList.innerHTML = '';

    if (filteredTasks.length === 0) {
        console.log('No filtered tasks found, showing empty state');
        tasksList.innerHTML = '<article class="empty-state">Nenhuma task encontrada com os filtros atuais.</article>';
        return;
    }

    console.log('Creating task cards for', filteredTasks.length, 'tasks');
    const fragment = document.createDocumentFragment();

    filteredTasks.forEach((task) => {
        const node = taskCardTemplate.content.firstElementChild.cloneNode(true);
        const isExpanded = Boolean(state.expandedTasks[task.id]);
        node.dataset.taskId = task.id;
        node.classList.toggle('is-expanded', isExpanded);
        node.querySelector('.task-project-pill').textContent = task.projectName;
        node.querySelector('.task-project-pill').style.background = task.projectColor;
        node.querySelector('.task-title').textContent = task.title;
        node.querySelector('.task-description').textContent = task.description || 'Sem descricao adicional.';
        node.querySelector('.status-badge').textContent = STATUS_LABELS[task.status];
        node.querySelector('.priority-badge').textContent = PRIORITY_LABELS[task.priority];
        node.querySelector('.task-expand-indicator').textContent = isExpanded ? 'Recolher' : 'Expandir';
        node.querySelector('.task-card-details').classList.toggle('hidden', !isExpanded);

        node.querySelector('[data-field="title"]').value = task.title;
        node.querySelector('[data-field="status"]').value = task.status;
        node.querySelector('[data-field="priority"]').value = task.priority;
        node.querySelector('[data-field="dueDate"]').value = task.dueDate || '';
        node.querySelector('[data-field="description"]').value = task.description || '';
        node.querySelector('[data-field="observations"]').value = task.observations || '';
        node.querySelector('.task-project-select').innerHTML = state.projects.map((project) => `
        < option value = "${project.id}" ${project.id === task.projectId ? 'selected' : ''}> ${escapeHtml(project.name)}</option >
            `).join('');

        node.querySelector('.task-timestamps').innerHTML = `
            < span > Criada: ${formatDate(task.createdAt)}</span >
      <span>Atualizada: ${formatDate(task.updatedAt)}</span>
      <span>Prazo: ${formatDate(task.dueDate)}</span>
      <span>Total: ${formatMinutes(task.totalTrackedMinutes)}</span>
    `;

        node.querySelector('.progress-list').innerHTML = renderProgressEntries(task);
        node.querySelector('.time-entry-list').innerHTML = renderTimeEntries(task);
        node.querySelector('.time-summary').innerHTML = `
        < div class="time-summary-row" >
            <span>Total acumulado</span>
            <strong>${formatMinutes(task.totalTrackedMinutes)}</strong>
          </div >
        <div class="time-summary-row">
            <span>Status do timer</span>
            <strong>${task.activeTimeEntry ? `Ativo desde ${formatDate(task.activeTimeEntry.startedAt)}` : 'Parado'}</strong>
        </div>
    `;

        const feedback = state.taskFeedback[task.id];
        const timeFormStatus = node.querySelector('.time-form-status');
        if (feedback?.message) {
            timeFormStatus.classList.remove('hidden', 'is-success', 'is-error');
            timeFormStatus.classList.add(feedback.type === 'error' ? 'is-error' : 'is-success');
            timeFormStatus.textContent = feedback.message;
        } else {
            timeFormStatus.classList.add('hidden');
            timeFormStatus.textContent = '';
        }

        const manualTimeForm = node.querySelector('.time-entry-form');
        const manualTimeButton = manualTimeForm.querySelector('button[type="submit"]');
        const currentDateTimeLocal = getCurrentDateTimeLocal();
        manualTimeForm.elements.startedAt.value = task.activeTimeEntry ? '' : currentDateTimeLocal;
        manualTimeForm.elements.endedAt.value = currentDateTimeLocal;
        manualTimeForm.querySelectorAll('.manual-picker').forEach((pickerElement) => {
            const fieldName = pickerElement.dataset.pickerField;
            initializeManualPicker(pickerElement, {
                initialValue: manualTimeForm.elements[fieldName].value,
                scope: manualTimeForm,
            });
        });
        if (feedback?.message === 'Salvando apontamento...') {
            manualTimeButton.disabled = true;
            manualTimeButton.textContent = 'Salvando...';
        }

        node.querySelector('.task-card-summary').addEventListener('click', () => {
            setTaskExpanded(task.id, !isExpanded);
        });

        node.querySelector('.save-task-button').addEventListener('click', async () => {
            const dueDateValue = node.querySelector('[data-field="dueDate"]').value;
            const projectIdValue = Number(node.querySelector('[data-field="projectId"]').value);

            const payload = {
                title: node.querySelector('[data-field="title"]').value,
                description: node.querySelector('[data-field="description"]').value,
                observations: node.querySelector('[data-field="observations"]').value,
                status: node.querySelector('[data-field="status"]').value,
                priority: node.querySelector('[data-field="priority"]').value,
                dueDate: dueDateValue || null,
                projectId: projectIdValue || task.projectId,
            };

            await requestJson(`/api/tasks/${task.id}`, {
                method: 'PATCH',
                body: JSON.stringify(payload),
            });
            await loadData();
        });

        node.querySelector('.note-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            await requestJson(`/api/tasks/${task.id}/notes`, {
                method: 'POST',
                body: JSON.stringify({ message: form.get('message') }),
            });
            event.currentTarget.reset();
            await loadData();
        });

        node.querySelector('.progress-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const formElement = event.currentTarget;
            const form = new FormData(formElement);
            const result = await requestJson(`/api/tasks/${task.id}/progress`, {
                method: 'POST',
                body: JSON.stringify({ message: form.get('message') }),
            });
            formElement.reset();

            if (result.task) {
                setState({
                    tasks: updateTaskInState(result.task),
                    activity: prependActivityInState(result.activity),
                });
                showToast('success', 'Progresso registrado com sucesso.');
                return;
            }

            await loadData();
        });

        node.querySelector('.time-entry-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const formElement = event.currentTarget;
            const form = new FormData(formElement);
            setTaskFeedback(task.id, 'success', 'Salvando apontamento...');
            showToast('success', 'Salvando apontamento...');

            try {
                const updatedCurrentDateTimeLocal = getCurrentDateTimeLocal();
                if (form.get('startedAt') > updatedCurrentDateTimeLocal || form.get('endedAt') > updatedCurrentDateTimeLocal) {
                    throw new Error('Nao e permitido lancar horarios maiores que a data e hora atual.');
                }

                if (!form.get('startedAt') || !form.get('endedAt')) {
                    throw new Error('Preencha inicio e fim antes de registrar o tempo.');
                }

                await requestJson(`/api/tasks/${task.id}/time-entries`, {
                    method: 'POST',
                    body: JSON.stringify({
                        startedAt: new Date(form.get('startedAt')).toISOString(),
                        endedAt: new Date(form.get('endedAt')).toISOString(),
                        note: form.get('note') || '',
                    }),
                });
                formElement.reset();
                setTaskFeedback(task.id, 'success', 'Tempo registrado com sucesso.');
                showToast('success', 'Tempo registrado com sucesso.');
                await loadData();
                // Atualizar barra de horas trabalhadas
                if (workHoursDate) {
                    await loadWorkHours(workHoursDate.value || getTodayDate());
                }
            } catch (error) {
                const message = error.conflict
                    ? buildConflictMessage(error.conflict)
                    : (error.message || 'Nao foi possivel registrar o tempo.');
                setTaskFeedback(task.id, 'error', message);
                showToast('error', message);
            }
        });

        node.querySelector('.start-timer-button').addEventListener('click', async () => {
            await requestJson(`/api/tasks/${task.id}/timer/start`, {
                method: 'POST',
                body: JSON.stringify({}),
            });
            await loadData();
            // Atualizar barra de horas trabalhadas
            if (workHoursDate) {
                await loadWorkHours(workHoursDate.value || getTodayDate());
            }
        });

        node.querySelector('.stop-timer-button').addEventListener('click', async () => {
            await requestJson(`/api/tasks/${task.id}/timer/stop`, {
                method: 'POST',
                body: JSON.stringify({}),
            });
            await loadData();
            // Atualizar barra de horas trabalhadas
            if (workHoursDate) {
                await loadWorkHours(workHoursDate.value || getTodayDate());
            }
        });

        fragment.appendChild(node);
    });

    tasksList.appendChild(fragment);
}

function getFilteredReferences() {
    return state.references.filter((reference) => {
        const searchableText = `${reference.title} ${reference.description} ${getReferenceContentText(reference.content)} ${reference.url}`.toLowerCase();
        const matchesSearch = !state.referenceFilters.search || searchableText.includes(state.referenceFilters.search);
        const matchesCategory = state.referenceFilters.category === 'all' || reference.category === state.referenceFilters.category;
        return matchesSearch && matchesCategory;
    });
}

function createReferenceActionButton(label, onClick, options = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `button button-tertiary button-small${options.compact ? ' reference-action-button-compact' : ''}`;
    button.textContent = label;
    if (options.title) {
        button.title = options.title;
        button.setAttribute('aria-label', options.title);
    }
    button.addEventListener('click', async (event) => {
        event.stopPropagation();
        try {
            await onClick(event);
        } catch (error) {
            showToast('error', error.message || 'Erro inesperado.');
        }
    });
    return button;
}

function buildReferenceSidebarSections(references) {
    const favoriteReferences = references.filter((reference) => reference.isFavorite);
    const sections = [];

    if (favoriteReferences.length) {
        sections.push({
            kind: 'favorites',
            title: 'Favoritos',
            references: favoriteReferences,
        });
    }

    const recentReferences = [...references]
        .filter((reference) => !reference.isFavorite)
        .sort((left, right) => {
            const leftUpdatedAt = new Date(left.updatedAt || left.createdAt || 0).getTime();
            const rightUpdatedAt = new Date(right.updatedAt || right.createdAt || 0).getTime();
            return rightUpdatedAt - leftUpdatedAt;
        })
        .slice(0, 4);

    if (recentReferences.length) {
        sections.push({
            kind: 'recent',
            title: 'Recentes',
            references: recentReferences,
        });
    }

    const regularSections = new Map();
    references.filter((reference) => !reference.isFavorite).forEach((reference) => {
        const sectionTitle = getReferenceSectionTitle(reference);
        if (!regularSections.has(sectionTitle)) {
            regularSections.set(sectionTitle, []);
        }
        regularSections.get(sectionTitle).push(reference);
    });

    regularSections.forEach((sectionReferences, sectionTitle) => {
        sections.push({
            kind: 'library',
            title: sectionTitle,
            references: sectionReferences,
        });
    });

    return sections;
}

function getReferenceSectionMeta(section) {
    if (section.kind === 'favorites') {
        return { icon: '*', label: 'Colecao fixa' };
    }

    if (section.kind === 'recent') {
        return { icon: 'R', label: 'Acesso rapido' };
    }

    return { icon: 'S', label: 'Secao' };
}

async function moveReference(referenceId, direction) {
    const currentIndex = state.references.findIndex((reference) => reference.id === referenceId);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= state.references.length) {
        return;
    }

    const reorderedReferences = [...state.references];
    const [movedReference] = reorderedReferences.splice(currentIndex, 1);
    reorderedReferences.splice(targetIndex, 0, movedReference);

    const persistedReferences = await requestJson('/api/references/reorder', {
        method: 'POST',
        body: JSON.stringify({
            referenceIds: reorderedReferences.map((reference) => reference.id),
        }),
    });

    setState({
        references: sortReferences(persistedReferences),
        currentView: 'references',
    });
}

function createReferenceSidebarCard(reference) {
    const node = referenceCardTemplate.content.firstElementChild.cloneNode(true);
    node.classList.toggle('is-active', state.editingReferenceId === reference.id);
    node.setAttribute('draggable', 'true');
    node.dataset.referenceId = reference.id;

    const categoryMeta = getReferenceCategoryMeta(reference.category);
    const categoryBadge = node.querySelector('.reference-category-badge');

    if (reference.icon) {
        categoryBadge.textContent = reference.icon;
        categoryBadge.title = `${reference.icon} · ${categoryMeta.label}`;
    } else {
        categoryBadge.textContent = categoryMeta.icon;
        categoryBadge.title = categoryMeta.label;
    }

    categoryBadge.dataset.referenceCategory = reference.category;
    const titleElement = node.querySelector('.reference-title');
    titleElement.textContent = reference.title;

    titleElement.addEventListener('dblclick', (event) => {
        event.stopPropagation();

        const input = document.createElement('input');
        input.type = 'text';
        input.value = reference.title;
        input.className = 'reference-title-inline-edit';
        input.style.cssText = 'width: 100%; background: rgba(255,255,255,0.1); border: 1px solid rgba(59,130,246,0.5); padding: 2px 4px; border-radius: 4px; color: inherit; font: inherit;';

        const saveEdit = async () => {
            const newTitle = input.value.trim();
            if (newTitle && newTitle !== reference.title) {
                const updatedReference = await requestJson(`/api/references/${reference.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify(buildReferencePayload({
                        ...reference,
                        title: newTitle,
                    })),
                });

                setState({
                    references: upsertReferenceInState(updatedReference),
                    currentView: 'references',
                });

                if (state.editingReferenceId === reference.id) {
                    populateReferenceForm(updatedReference);
                }
            } else {
                titleElement.textContent = reference.title;
                titleElement.style.display = '';
            }
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                titleElement.textContent = reference.title;
                titleElement.style.display = '';
            }
        });

        titleElement.style.display = 'none';
        titleElement.parentNode.insertBefore(input, titleElement);
        input.focus();
        input.select();
    });

    const sectionLabel = getReferenceSectionTitle(reference);
    node.querySelector('.reference-meta').textContent = `${sectionLabel} · Atualizada em ${formatDate(reference.updatedAt || reference.createdAt)}`;

    node.addEventListener('dragstart', (event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', reference.id);
        node.classList.add('is-dragging');
    });

    node.addEventListener('dragend', () => {
        node.classList.remove('is-dragging');
        document.querySelectorAll('.reference-card-sidebar.drag-over').forEach((el) => {
            el.classList.remove('drag-over');
        });
    });

    node.addEventListener('dragover', (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        const draggingElement = document.querySelector('.reference-card-sidebar.is-dragging');
        if (draggingElement && draggingElement !== node) {
            node.classList.add('drag-over');
        }
    });

    node.addEventListener('dragleave', () => {
        node.classList.remove('drag-over');
    });

    node.addEventListener('drop', async (event) => {
        event.preventDefault();
        node.classList.remove('drag-over');

        const draggedId = parseInt(event.dataTransfer.getData('text/plain'), 10);
        const targetId = reference.id;

        if (draggedId === targetId) {
            return;
        }

        const allReferences = [...state.references];
        const draggedIndex = allReferences.findIndex((r) => r.id === draggedId);
        const targetIndex = allReferences.findIndex((r) => r.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) {
            return;
        }

        const [draggedRef] = allReferences.splice(draggedIndex, 1);
        allReferences.splice(targetIndex, 0, draggedRef);

        const persistedReferences = await requestJson('/api/references/reorder', {
            method: 'POST',
            body: JSON.stringify({
                referenceIds: allReferences.map((r) => r.id),
            }),
        });

        setState({
            references: sortReferences(persistedReferences),
            currentView: 'references',
        });
    });

    node.addEventListener('click', (event) => {
        if (event.target.closest('button, a')) {
            return;
        }

        populateReferenceForm(reference);
        setCurrentView('references');
        referenceForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (referenceQuill) {
            referenceQuill.focus();
        }
    });

    const descriptionElement = node.querySelector('.reference-description');
    if (reference.description) {
        descriptionElement.classList.remove('hidden');
        descriptionElement.textContent = reference.description;
    }

    const contentElement = node.querySelector('.reference-content');
    if (reference.content) {
        contentElement.classList.remove('hidden');
        contentElement.innerHTML = getSafeReferenceContentHtml(reference.content);
        enhanceReferenceContentElement(contentElement);
    }

    const linkElement = node.querySelector('.reference-link');
    if (reference.url) {
        linkElement.classList.remove('hidden');
        linkElement.href = reference.url;
        linkElement.textContent = reference.url;
    }

    const actionsElement = node.querySelector('.reference-actions');
    actionsElement.appendChild(createReferenceActionButton(reference.isFavorite ? '*' : '+', async () => {
        await toggleReferenceFavorite(reference.id);
        showToast('success', reference.isFavorite ? 'Referencia removida dos favoritos.' : 'Referencia fixada nos favoritos.');
    }, { compact: true, title: reference.isFavorite ? 'Remover dos favoritos' : 'Fixar nos favoritos' }));

    actionsElement.appendChild(createReferenceActionButton('^', async () => {
        await moveReference(reference.id, -1);
    }, { compact: true, title: 'Mover para cima' }));

    actionsElement.appendChild(createReferenceActionButton('v', async () => {
        await moveReference(reference.id, 1);
    }, { compact: true, title: 'Mover para baixo' }));

    if (reference.content) {
        actionsElement.appendChild(createReferenceActionButton('Cp', async () => {
            await navigator.clipboard.writeText(getReferenceContentText(reference.content));
            showToast('success', 'Referencia copiada.');
        }, { compact: true, title: 'Copiar conteudo' }));
    }

    if (reference.url) {
        actionsElement.appendChild(createReferenceActionButton('Go', () => {
            window.open(reference.url, '_blank', 'noopener,noreferrer');
        }, { compact: true, title: 'Abrir link' }));
    }

    actionsElement.appendChild(createReferenceActionButton('Ed', () => {
        populateReferenceForm(reference);
        setCurrentView('references');
        referenceForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, { compact: true, title: 'Editar referencia' }));

    actionsElement.appendChild(createReferenceActionButton('Dp', async () => {
        await duplicateReference(reference.id);
    }, { compact: true, title: 'Duplicar pagina' }));

    actionsElement.appendChild(createReferenceActionButton('Ex', () => {
        exportReferenceToMarkdown(reference.id);
    }, { compact: true, title: 'Exportar para Markdown' }));

    actionsElement.appendChild(createReferenceActionButton('X', async () => {
        const confirmed = window.confirm(`Excluir a referencia "${reference.title}"?`);
        if (!confirmed) {
            return;
        }

        await requestJson(`/api/references/${reference.id}`, {
            method: 'DELETE',
        });

        if (state.editingReferenceId === reference.id) {
            resetReferenceForm();
        }

        setState({
            references: removeReferenceFromState(reference.id),
            currentView: 'references',
        });
        showToast('success', 'Referencia excluida com sucesso.');
    }, { compact: true, title: 'Excluir referencia' }));

    return node;
}

function renderReferences() {
    if (!referencesList) {
        return;
    }

    referencesList.innerHTML = '';
    const filteredReferences = getFilteredReferences();

    if (filteredReferences.length === 0) {
        referencesList.innerHTML = '<article class="empty-state">Nenhuma referencia encontrada com os filtros atuais.</article>';
        return;
    }

    const fragment = document.createDocumentFragment();
    const sections = buildReferenceSidebarSections(filteredReferences);

    sections.forEach((section) => {
        const sectionElement = document.createElement('details');
        sectionElement.className = 'reference-sidebar-section';
        sectionElement.dataset.sectionKind = section.kind || 'library';
        sectionElement.open = true;

        const sectionMeta = getReferenceSectionMeta(section);
        const summaryElement = document.createElement('summary');
        summaryElement.innerHTML = `<span class="reference-sidebar-section-summary-main"><span class="reference-sidebar-section-icon" aria-hidden="true">${escapeHtml(sectionMeta.icon)}</span><span class="reference-sidebar-section-title-wrap"><span class="reference-sidebar-section-title">${escapeHtml(section.title)}</span><small class="reference-sidebar-section-label">${escapeHtml(sectionMeta.label)}</small></span></span><span class="reference-sidebar-section-count">${section.references.length}</span>`;
        sectionElement.appendChild(summaryElement);

        const listElement = document.createElement('div');
        listElement.className = 'reference-sidebar-section-list';
        section.references.forEach((reference) => {
            listElement.appendChild(createReferenceSidebarCard(reference));
        });
        sectionElement.appendChild(listElement);
        fragment.appendChild(sectionElement);
    });

    referencesList.appendChild(fragment);
}

function describeActivity(item) {
    if (item.note) {
        return item.note;
    }

    if (item.eventType === 'task_updated') {
        return `${item.fieldName} alterado de ${item.oldValue || '-'} para ${item.newValue || '-'}.`;
    }

    if (item.eventType === 'task_created') {
        return 'Task criada.';
    }

    return item.eventType;
}

function renderActivity() {
    activityList.innerHTML = state.activity.map((item) => `
    <article class="activity-item reveal">
      <div>
        <strong>${escapeHtml(item.taskTitle || item.projectName || 'Registro')}</strong>
        <p>${escapeHtml(describeActivity(item))}</p>
      </div>
      <small>${formatDate(item.createdAt)}</small>
    </article>
  `).join('');
}

projectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(projectForm);
    await requestJson('/api/projects', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    projectForm.reset();
    projectForm.elements.color.value = '#1f6feb';
    await loadData();
});

referenceForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    syncReferenceEditorToInput();
    const form = new FormData(referenceForm);
    const referenceId = String(form.get('referenceId') || '');
    const isEditing = Boolean(referenceId);
    const payload = buildReferencePayload({
        category: form.get('category'),
        sectionKey: form.get('sectionKey'),
        isFavorite: form.get('isFavorite') === 'on',
        title: form.get('title'),
        description: form.get('description'),
        content: form.get('content'),
        url: form.get('url'),
        sortOrder: isEditing ? getReferenceById(Number(referenceId))?.sortOrder ?? null : null,
    });

    const reference = await requestJson(isEditing ? `/api/references/${referenceId}` : '/api/references', {
        method: isEditing ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
    });

    resetReferenceForm();
    setState({
        references: upsertReferenceInState(reference),
        currentView: 'references',
    });
    showToast('success', isEditing ? 'Referencia atualizada com sucesso.' : 'Referencia salva com sucesso.');
});

referenceFormCancelButton.addEventListener('click', () => {
    resetReferenceForm();
});

referenceEditorNewButton?.addEventListener('click', () => {
    resetReferenceForm();
    setCurrentView('references');
    referenceForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    referenceQuill?.focus();
});

referenceEditorFavoriteButton?.addEventListener('click', () => {
    referenceForm.elements.isFavorite.checked = !referenceForm.elements.isFavorite.checked;
    renderReferenceFormState();
});

referenceEditorOpenLinkButton?.addEventListener('click', () => {
    const url = String(referenceForm.elements.url?.value || '').trim();
    if (!url) {
        return;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
});

referenceForm.addEventListener('input', () => {
    renderReferenceFormState();
});

referenceForm.addEventListener('change', () => {
    renderReferenceFormState();
});

if (referenceNewButton) {
    referenceNewButton.addEventListener('click', () => {
        resetReferenceForm();
        setCurrentView('references');
        referenceForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        referenceForm.elements.title.focus();
    });
}

referenceApplyCodeLanguageButton.addEventListener('click', () => {
    applyCodeLanguageToActiveBlock();
    closeReferenceToolbarMenus();
});

referenceApplyCalloutButton.addEventListener('click', () => {
    applyCalloutToSelection();
    closeReferenceToolbarMenus();
});

referenceInsertTableButton.addEventListener('click', () => {
    insertReferenceTable();
    closeReferenceToolbarMenus();
});

referenceInsertRowBelowButton.addEventListener('click', () => {
    runReferenceTableAction((tableModule) => tableModule.insertRowBelow(), 'Linha inserida abaixo.');
    closeReferenceToolbarMenus();
});

referenceInsertColumnRightButton.addEventListener('click', () => {
    runReferenceTableAction((tableModule) => tableModule.insertColumnRight(), 'Coluna inserida a direita.');
    closeReferenceToolbarMenus();
});

referenceDeleteRowButton.addEventListener('click', () => {
    runReferenceTableAction((tableModule) => tableModule.deleteRow(), 'Linha removida.');
    closeReferenceToolbarMenus();
});

referenceDeleteColumnButton.addEventListener('click', () => {
    runReferenceTableAction((tableModule) => tableModule.deleteColumn(), 'Coluna removida.');
    closeReferenceToolbarMenus();
});

referenceDeleteTableButton.addEventListener('click', () => {
    runReferenceTableAction((tableModule) => tableModule.deleteTable(), 'Tabela removida.');
    closeReferenceToolbarMenus();
});

taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(taskForm);
    await requestJson('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    taskForm.reset();
    await loadData();
});

reportForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(reportForm);
    const params = new URLSearchParams({
        from: form.get('from'),
        to: form.get('to'),
    });
    const report = await requestJson(`/api/reports/feedback?${params.toString()}`);
    reportOutput.textContent = report.markdown;
});

refreshButton.addEventListener('click', loadData);
viewTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
        setCurrentView(trigger.dataset.viewTrigger);
    });
});
searchInput.addEventListener('input', (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    renderTasks();
});

// ============ Filter Dropdown Functions ============

function toggleFilterDropdown(triggerId, dropdownId) {
    const trigger = document.querySelector(`#${triggerId}`);
    const dropdown = document.querySelector(`#${dropdownId}`);
    const isOpen = !dropdown.classList.contains('hidden');

    // Close all dropdowns first
    document.querySelectorAll('.filter-dropdown').forEach(d => d.classList.add('hidden'));
    document.querySelectorAll('.filter-dropdown-trigger').forEach(t => t.classList.add('collapsed'));

    // Toggle this one
    if (!isOpen) {
        dropdown.classList.remove('hidden');
        trigger.classList.remove('collapsed');
    }
}

function updateFilterDropdownLabel(triggerId, selectedValues, allOptions) {
    const trigger = document.querySelector(`#${triggerId}`);
    const valueSpan = trigger.querySelector('.filter-dropdown-value');

    if (!selectedValues || selectedValues.length === 0) {
        if (triggerId === 'statusFilterTrigger') valueSpan.textContent = 'Todos';
        else if (triggerId === 'priorityFilterTrigger') valueSpan.textContent = 'Todas';
        else if (triggerId === 'projectFilterTrigger') valueSpan.textContent = 'Todos';
    } else if (selectedValues.length === 1) {
        if (triggerId === 'projectFilterTrigger') {
            const project = allOptions.find(p => String(p.id) === selectedValues[0]);
            valueSpan.textContent = project ? project.name : selectedValues[0];
        } else {
            const labels = {
                todo: 'A fazer',
                doing: 'Em andamento',
                done: 'Concluida',
                low: 'Baixa',
                medium: 'Media',
                high: 'Alta',
                critical: 'Critica'
            };
            valueSpan.textContent = labels[selectedValues[0]] || selectedValues[0];
        }
    } else {
        valueSpan.textContent = `${selectedValues.length} selecionados`;
    }
}

// Close dropdowns when clicking outside
document.addEventListener('click', (event) => {
    if (!event.target.closest('.filter-group')) {
        document.querySelectorAll('.filter-dropdown').forEach(d => d.classList.add('hidden'));
        document.querySelectorAll('.filter-dropdown-trigger').forEach(t => t.classList.add('collapsed'));
    }
});

// Status filter
statusFilterTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFilterDropdown('statusFilterTrigger', 'statusFilterDropdown');
});

function handleStatusFilterChange() {
    const checkedValues = Array.from(statusFilterOptions.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);
    state.filters.status = checkedValues; // Empty array means show all
    updateFilterDropdownLabel('statusFilterTrigger', checkedValues);
    renderTasks();
}

statusFilterOptions.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', handleStatusFilterChange);
});

// Priority filter
priorityFilterTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFilterDropdown('priorityFilterTrigger', 'priorityFilterDropdown');
});

function handlePriorityFilterChange() {
    const checkedValues = Array.from(priorityFilterOptions.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);
    state.filters.priority = checkedValues; // Empty array means show all
    updateFilterDropdownLabel('priorityFilterTrigger', checkedValues);
    renderTasks();
}

priorityFilterOptions.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', handlePriorityFilterChange);
});

// Project filter
projectFilterTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFilterDropdown('projectFilterTrigger', 'projectFilterDropdown');
});

// Project filter checkboxes (added dynamically in renderProjectSelectors)
function handleProjectFilterChange() {
    const checkedValues = Array.from(projectFilterOptions.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);
    state.filters.projectId = checkedValues; // Empty array means show all
    updateFilterDropdownLabel('projectFilterTrigger', checkedValues, state.projects);
    renderTasks();
}

referenceSearchInput.addEventListener('input', (event) => {
    state.referenceFilters.search = event.target.value.trim().toLowerCase();
    renderReferences();
});
referenceCategoryFilter.addEventListener('change', (event) => {
    state.referenceFilters.category = event.target.value;
    renderReferences();
});

// ============ Work Hours Functions ============

let workHoursExpanded = false;

function formatDateToISO(date) {
    return date.toISOString().slice(0, 10);
}

function getTodayDate() {
    return formatDateToISO(new Date());
}

async function loadWorkHours(date) {
    try {
        const data = await requestJson(`/api/work-hours/${date}`);
        renderWorkHours(data);
    } catch (error) {
        showToast(`Erro ao carregar horas: ${error.message}`, 'error');
    }
}

function renderWorkHours(data) {
    if (!workHoursBar || !workHoursSummary) return;

    console.log('🔍 renderWorkHours - data:', data);

    const totalHours = 8; // Jornada de 8 horas
    const workedHours = data.calculated || 0; // Horas calculadas das tasks
    const hourlyMinutes = data.hourlyMinutes || new Array(24).fill(0);

    console.log('🔍 hourlyMinutes:', hourlyMinutes);

    // Summary text
    workHoursSummary.innerHTML = `
        <div class="work-hours-summary-text">
            <span class="hours-worked">${workedHours.toFixed(2)}h trabalhadas</span>
            <span class="hours-separator">de</span>
            <span class="hours-total">${totalHours}h</span>
        </div>
    `;

    // Render bar with 24 segments (one per hour)
    const segments = [];
    const labels = [];

    for (let i = 0; i < 24; i++) {
        const minutesWorked = hourlyMinutes[i] || 0;
        const percentWorked = Math.min(100, (minutesWorked / 60) * 100);
        const isWorked = percentWorked >= 99; // Considera trabalhada se >= 59.4 minutos
        const isPartial = percentWorked > 0 && percentWorked < 99;

        if (minutesWorked > 0) {
            console.log(`🔍 Hora ${i}: ${minutesWorked}min (${percentWorked.toFixed(1)}%) - isWorked: ${isWorked}, isPartial: ${isPartial}`);
        }

        let styleAttr = '';
        if (isPartial) {
            // Gradiente de baixo para cima: verde até percentWorked, depois branco
            styleAttr = `style="background: linear-gradient(to top, var(--work-hours-worked) 0%, var(--work-hours-worked) ${percentWorked}%, var(--work-hours-not-worked) ${percentWorked}%, var(--work-hours-not-worked) 100%) !important"`;
        }

        const segment = `
            <div class="work-hour-segment ${isWorked ? 'worked' : ''} ${isPartial ? 'partial' : ''}" 
                 title="${i}h - ${i + 1}h: ${Math.round(minutesWorked)}min"
                 ${styleAttr}>
            </div>
        `;

        if (isPartial || isWorked) {
            console.log(`🔍 HTML gerado para hora ${i}:`, segment.trim());
        }

        segments.push(segment);

        labels.push(`<span class="work-hour-label">${i}</span>`);
    }

    workHoursBar.innerHTML = `
        <div class="work-hours-bars">${segments.join('')}</div>
        <div class="work-hours-labels">${labels.join('')}</div>
    `;

    console.log('✅ renderWorkHours - barra atualizada');
}

function toggleWorkHours() {
    if (!workHoursContent || !workHoursToggle) return;

    workHoursExpanded = !workHoursExpanded;

    if (workHoursExpanded) {
        workHoursContent.classList.remove('hidden');
        const chevron = workHoursToggle.querySelector('.work-hours-chevron');
        if (chevron) chevron.textContent = '▲';
        loadWorkHours(workHoursDate?.value || getTodayDate());
    } else {
        workHoursContent.classList.add('hidden');
        const chevron = workHoursToggle.querySelector('.work-hours-chevron');
        if (chevron) chevron.textContent = '▼';
    }
}

// Event Listeners for Work Hours
if (workHoursToggle) {
    workHoursToggle.addEventListener('click', toggleWorkHours);
}

if (workHoursDate) {
    workHoursDate.addEventListener('change', (event) => {
        loadWorkHours(event.target.value);
    });
    // Initialize work hours date to today
    workHoursDate.value = getTodayDate();
}

if (workHoursTodayButton) {
    workHoursTodayButton.addEventListener('click', () => {
        const today = getTodayDate();
        if (workHoursDate) workHoursDate.value = today;
        loadWorkHours(today);
    });
}

const today = new Date().toISOString().slice(0, 10);
reportForm.elements.from.value = today;
reportForm.elements.to.value = today;
initializeReferenceQuill();
resetReferenceForm();

loadData().catch((error) => {
    reportOutput.textContent = error.message;
});

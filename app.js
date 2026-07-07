/* -------------------------------------------------------------
 * AETHER: Personal Productivity AI Assistant - Client Controller
 * ------------------------------------------------------------- */

// Application State
const state = {
    apiKey: '',
    model: 'gemini-3.5-flash',
    chatHistory: [],
    tasks: [],
    notes: ''
};

// Productivity Templates
const quickPrompts = [
    { label: "📅 Plan my day", prompt: "Help me structure my day for maximum productivity. Ask me about my tasks and commitments first." },
    { label: "✓ Break down a project", prompt: "I have a complex project. Help me break it down into concrete, actionable steps and assign priority to each." },
    { label: "✉ Draft a professional email", prompt: "Help me draft a concise, professional email. Ask me for the recipient, context, and key details first." },
    { label: "💡 Brainstorm ideas", prompt: "I need to brainstorm ideas for personal productivity habits. Suggest 5 high-impact habits and how to start them." }
];

// System Prompt
const SYSTEM_INSTRUCTION = `You are Aether, a highly efficient personal productivity assistant. 
Your goal is to help the user manage their time, plan their day, prioritize tasks, and draft documents.
Keep your responses concise, structured, and action-oriented. Use bold text for key actions and bullet points where helpful.
If the user asks to create or list tasks, guide them clearly on how to use the 'Task Planner' tab, or offer step-by-step breakdowns.`;

// DOM Selectors
const DOMElements = {
    appContainer: document.getElementById('app-container'),
    apiModal: document.getElementById('api-modal'),
    apiKeyForm: document.getElementById('api-key-form'),
    apiKeyInput: document.getElementById('api-key-input'),
    rememberKeyCheckbox: document.getElementById('remember-key-checkbox'),
    
    // Navigation
    btnChat: document.getElementById('btn-chat'),
    btnTasks: document.getElementById('btn-tasks'),
    btnNotes: document.getElementById('btn-notes'),
    btnSettings: document.getElementById('btn-settings'),
    taskBadge: document.getElementById('task-badge'),
    
    // Views
    viewChat: document.getElementById('view-chat'),
    viewTasks: document.getElementById('view-tasks'),
    viewNotes: document.getElementById('view-notes'),
    
    // Chat UI
    chatMessagesContainer: document.getElementById('chat-messages-container'),
    chatTextarea: document.getElementById('chat-textarea'),
    btnSendMessage: document.getElementById('btn-send-message'),
    quickPromptsContainer: document.getElementById('quick-prompts-container'),
    btnClearChat: document.getElementById('btn-clear-chat'),
    modelSelect: document.getElementById('model-select'),
    
    // Tasks UI
    taskForm: document.getElementById('task-form'),
    taskTitleInput: document.getElementById('task-title'),
    taskPrioritySelect: document.getElementById('task-priority'),
    tasksContainer: document.getElementById('tasks-container'),
    taskFilters: document.querySelectorAll('.filter-btn'),
    
    // Notes UI
    notesTextarea: document.getElementById('notes-textarea'),
    notesSaveStatus: document.getElementById('notes-save-status')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    loadLocalData();
    setupEventListeners();
    renderQuickPrompts();
    renderWelcomeMessage();
    updateTaskBadge();
    
    // Check if key is already in session
    const savedKey = sessionStorage.getItem('aether_api_key');
    if (savedKey) {
        state.apiKey = savedKey;
        DOMElements.apiKeyInput.value = savedKey;
        DOMElements.rememberKeyCheckbox.checked = true;
    } else {
        showModal(true);
    }
});

// Setup Events
function setupEventListeners() {
    // Navigation Tabs
    DOMElements.btnChat.addEventListener('click', () => switchView('chat'));
    DOMElements.btnTasks.addEventListener('click', () => switchView('tasks'));
    DOMElements.btnNotes.addEventListener('click', () => switchView('notes'));
    DOMElements.btnSettings.addEventListener('click', () => showModal(true));
    
    // API Modal Form
    DOMElements.apiKeyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const key = DOMElements.apiKeyInput.value.trim();
        if (key) {
            state.apiKey = key;
            if (DOMElements.rememberKeyCheckbox.checked) {
                sessionStorage.setItem('aether_api_key', key);
            } else {
                sessionStorage.removeItem('aether_api_key');
            }
            showModal(false);
            enableSendButton();
        }
    });

    // Chat Actions
    DOMElements.chatTextarea.addEventListener('input', handleChatInput);
    DOMElements.btnSendMessage.addEventListener('click', sendMessage);
    DOMElements.btnClearChat.addEventListener('click', clearChat);
    DOMElements.modelSelect.addEventListener('change', (e) => {
        state.model = e.target.value;
    });

    // Tasks Actions
    DOMElements.taskForm.addEventListener('submit', handleTaskAdd);
    DOMElements.taskFilters.forEach(btn => {
        btn.addEventListener('click', handleTaskFilter);
    });

    // Notes Autosave
    let saveTimeout = null;
    DOMElements.notesTextarea.addEventListener('input', () => {
        DOMElements.notesSaveStatus.textContent = 'Saving...';
        DOMElements.notesSaveStatus.className = 'save-status saving';
        
        if (saveTimeout) clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            state.notes = DOMElements.notesTextarea.value;
            localStorage.setItem('aether_notes', state.notes);
            DOMElements.notesSaveStatus.textContent = 'Saved';
            DOMElements.notesSaveStatus.className = 'save-status';
        }, 1000);
    });
}

// Enable send button if key exists and input is not empty
function handleChatInput() {
    DOMElements.chatTextarea.style.height = 'auto';
    DOMElements.chatTextarea.style.height = `${DOMElements.chatTextarea.scrollHeight}px`;
    enableSendButton();
}

function enableSendButton() {
    const hasKey = !!state.apiKey;
    const hasInput = DOMElements.chatTextarea.value.trim().length > 0;
    DOMElements.btnSendMessage.disabled = !(hasKey && hasInput);
}

// Show/Hide Modal Overlay
function showModal(show) {
    if (show) {
        DOMElements.apiModal.classList.add('active');
    } else {
        DOMElements.apiModal.classList.remove('active');
    }
}

// Switch Views
function switchView(viewName) {
    // Update active nav item
    DOMElements.btnChat.classList.toggle('active', viewName === 'chat');
    DOMElements.btnTasks.classList.toggle('active', viewName === 'tasks');
    DOMElements.btnNotes.classList.toggle('active', viewName === 'notes');

    // Show selected view
    DOMElements.viewChat.classList.toggle('active', viewName === 'chat');
    DOMElements.viewTasks.classList.toggle('active', viewName === 'tasks');
    DOMElements.viewNotes.classList.toggle('active', viewName === 'notes');
}

// State Persistence (Tasks & Notes)
function loadLocalData() {
    const savedTasks = localStorage.getItem('aether_tasks');
    if (savedTasks) {
        try {
            state.tasks = JSON.parse(savedTasks);
            renderTasks('all');
        } catch (e) {
            console.error('Error parsing stored tasks', e);
        }
    }
    
    const savedNotes = localStorage.getItem('aether_notes');
    if (savedNotes) {
        state.notes = savedNotes;
        DOMElements.notesTextarea.value = savedNotes;
    }
}

function saveTasksToLocalStorage() {
    localStorage.setItem('aether_tasks', JSON.stringify(state.tasks));
    updateTaskBadge();
}

// UI Rendering Utilities (Safe DOM manipulation - XSS Prevention)
function renderWelcomeMessage() {
    const welcomeBubble = createMessageElement('assistant');
    const heading = document.createElement('h3');
    heading.textContent = 'Welcome back to Aether ✦';
    heading.style.marginBottom = '8px';
    welcomeBubble.querySelector('.message-bubble').appendChild(heading);

    const desc = document.createElement('p');
    desc.textContent = 'I am your productivity assistant. Let\'s make today highly focused and productive. What projects or schedules can we work on?';
    welcomeBubble.querySelector('.message-bubble').appendChild(desc);

    DOMElements.chatMessagesContainer.appendChild(welcomeBubble);
}

function renderQuickPrompts() {
    DOMElements.quickPromptsContainer.replaceChildren();
    quickPrompts.forEach(item => {
        const tag = document.createElement('button');
        tag.className = 'prompt-tag';
        tag.textContent = item.label;
        tag.addEventListener('click', () => {
            DOMElements.chatTextarea.value = item.prompt;
            handleChatInput();
            DOMElements.chatTextarea.focus();
        });
        DOMElements.quickPromptsContainer.appendChild(tag);
    });
}

function createMessageElement(sender) {
    const message = document.createElement('div');
    message.className = `message ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = sender === 'user' ? 'U' : '✦';
    message.appendChild(avatar);

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    message.appendChild(bubble);

    return message;
}

// Safe Markdown-Like Parser (Strictly avoids innerHTML)
function parseMarkdownToDOM(text) {
    const fragment = document.createDocumentFragment();
    const lines = text.split('\n');
    let currentList = null;
    let inCodeBlock = false;
    let codeBlockLines = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Code block toggle
        if (line.trim().startsWith('```')) {
            if (inCodeBlock) {
                // End code block
                const pre = document.createElement('pre');
                const code = document.createElement('code');
                code.textContent = codeBlockLines.join('\n');
                pre.appendChild(code);
                fragment.appendChild(pre);
                inCodeBlock = false;
                codeBlockLines = [];
            } else {
                inCodeBlock = true;
            }
            continue;
        }

        if (inCodeBlock) {
            codeBlockLines.push(line);
            continue;
        }

        // List item handling
        const bulletMatch = line.match(/^(\s*)[-*+]\s+(.*)/);
        if (bulletMatch) {
            if (!currentList) {
                currentList = document.createElement('ul');
                fragment.appendChild(currentList);
            }
            const li = document.createElement('li');
            renderInlineText(bulletMatch[2], li);
            currentList.appendChild(li);
            continue;
        } else {
            currentList = null;
        }

        // Header handling
        const headerMatch = line.match(/^(#{1,6})\s+(.*)/);
        if (headerMatch) {
            const level = Math.min(headerMatch[1].length, 6);
            const h = document.createElement(`h${level}`);
            renderInlineText(headerMatch[2], h);
            fragment.appendChild(h);
            continue;
        }

        // Empty line spacer
        if (line.trim() === '') {
            continue;
        }

        // Standard Paragraph
        const p = document.createElement('p');
        renderInlineText(line, p);
        fragment.appendChild(p);
    }
    return fragment;
}

function renderInlineText(text, parentElement) {
    let index = 0;
    while (index < text.length) {
        const boldIndex = text.indexOf('**', index);
        const codeIndex = text.indexOf('`', index);

        let minIndex = -1;
        let type = '';
        if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
            minIndex = boldIndex;
            type = 'bold';
        } else if (codeIndex !== -1) {
            minIndex = codeIndex;
            type = 'code';
        }

        if (minIndex === -1) {
            // Append remaining plain text
            parentElement.appendChild(document.createTextNode(text.substring(index)));
            break;
        }

        // Add plain text before match
        if (minIndex > index) {
            parentElement.appendChild(document.createTextNode(text.substring(index, minIndex)));
        }

        if (type === 'bold') {
            const closingBold = text.indexOf('**', minIndex + 2);
            if (closingBold !== -1) {
                const strong = document.createElement('strong');
                strong.textContent = text.substring(minIndex + 2, closingBold);
                parentElement.appendChild(strong);
                index = closingBold + 2;
            } else {
                parentElement.appendChild(document.createTextNode('**'));
                index = minIndex + 2;
            }
        } else if (type === 'code') {
            const closingCode = text.indexOf('`', minIndex + 1);
            if (closingCode !== -1) {
                const code = document.createElement('code');
                code.textContent = text.substring(minIndex + 1, closingCode);
                parentElement.appendChild(code);
                index = closingCode + 1;
            } else {
                parentElement.appendChild(document.createTextNode('`'));
                index = minIndex + 1;
            }
        }
    }
}

// Send Message Flow
async function sendMessage() {
    const text = DOMElements.chatTextarea.value.trim();
    if (!text || !state.apiKey) return;

    // Clear and adjust input
    DOMElements.chatTextarea.value = '';
    DOMElements.chatTextarea.style.height = 'auto';
    enableSendButton();

    // Render User Message
    const userMsgElement = createMessageElement('user');
    userMsgElement.querySelector('.message-bubble').textContent = text;
    DOMElements.chatMessagesContainer.appendChild(userMsgElement);
    scrollChatToBottom();

    // Update history context
    state.chatHistory.push({ role: 'user', parts: [{ text: text }] });

    // Render typing indicator
    const typingIndicator = createMessageElement('assistant');
    const typingContainer = document.createElement('div');
    typingContainer.className = 'typing-indicator';
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        typingContainer.appendChild(dot);
    }
    typingIndicator.querySelector('.message-bubble').appendChild(typingContainer);
    DOMElements.chatMessagesContainer.appendChild(typingIndicator);
    scrollChatToBottom();

    try {
        const apiResponse = await callGeminiAPI();
        typingIndicator.remove();

        if (apiResponse && apiResponse.candidates && apiResponse.candidates[0].content) {
            const assistantText = apiResponse.candidates[0].content.parts[0].text;
            
            // Save to history
            state.chatHistory.push({ role: 'model', parts: [{ text: assistantText }] });

            // Render Response Safely
            const responseElement = createMessageElement('assistant');
            const bubble = responseElement.querySelector('.message-bubble');
            bubble.appendChild(parseMarkdownToDOM(assistantText));
            DOMElements.chatMessagesContainer.appendChild(responseElement);
        } else {
            throw new Error("Invalid API Response structure.");
        }
    } catch (error) {
        typingIndicator.remove();
        console.error('Gemini API Error:', error);
        
        const errorElement = createMessageElement('assistant');
        const bubble = errorElement.querySelector('.message-bubble');
        bubble.style.borderColor = 'var(--danger)';
        
        const errorHeading = document.createElement('strong');
        errorHeading.style.color = 'var(--danger)';
        errorHeading.textContent = 'API Connection Error';
        bubble.appendChild(errorHeading);

        const errorP = document.createElement('p');
        errorP.style.marginTop = '4px';
        errorP.textContent = 'Please make sure your API Key is valid and you have network connection. Go to API Settings to check or modify your key.';
        bubble.appendChild(errorP);

        DOMElements.chatMessagesContainer.appendChild(errorElement);
    }

    scrollChatToBottom();
}

// Call Google AI Studio Gemini API
async function callGeminiAPI() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${state.model}:generateContent?key=${state.apiKey}`;
    
    // Include system prompt instructions
    const requestData = {
        contents: state.chatHistory,
        systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }]
        }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
    });

    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error?.message || `HTTP ${response.status}`);
    }

    return await response.json();
}

function scrollChatToBottom() {
    DOMElements.chatMessagesContainer.scrollTop = DOMElements.chatMessagesContainer.scrollHeight;
}

function clearChat() {
    state.chatHistory = [];
    DOMElements.chatMessagesContainer.replaceChildren();
    renderWelcomeMessage();
}

// Task Manager Logic
function handleTaskAdd(e) {
    e.preventDefault();
    const title = DOMElements.taskTitleInput.value.trim();
    const priority = DOMElements.taskPrioritySelect.value;
    if (!title) return;

    const newTask = {
        id: Date.now().toString(),
        title,
        priority,
        completed: false
    };

    state.tasks.push(newTask);
    saveTasksToLocalStorage();
    
    // Reset Form
    DOMElements.taskTitleInput.value = '';
    DOMElements.taskPrioritySelect.value = 'medium';

    // Refresh display
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    renderTasks(activeFilter);
}

function renderTasks(filter = 'all') {
    DOMElements.tasksContainer.replaceChildren();

    const filtered = state.tasks.filter(task => {
        if (filter === 'active') return !task.completed;
        if (filter === 'completed') return task.completed;
        return true;
    });

    if (filtered.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.style.padding = '32px';
        emptyState.style.textAlign = 'center';
        emptyState.style.color = 'var(--text-muted)';
        emptyState.textContent = 'No tasks found.';
        DOMElements.tasksContainer.appendChild(emptyState);
        return;
    }

    filtered.forEach(task => {
        const item = document.createElement('div');
        item.className = `task-item ${task.completed ? 'completed' : ''}`;
        item.dataset.id = task.id;

        // Custom checkbox
        const checkbox = document.createElement('div');
        checkbox.className = 'task-checkbox';
        checkbox.addEventListener('click', () => toggleTaskComplete(task.id));
        
        const checkIcon = document.createElement('span');
        checkIcon.className = 'task-checkbox-checked';
        checkIcon.textContent = '✓';
        checkbox.appendChild(checkIcon);
        item.appendChild(checkbox);

        // Details
        const details = document.createElement('div');
        details.className = 'task-details';

        const title = document.createElement('div');
        title.className = 'task-item-title';
        title.textContent = task.title;
        details.appendChild(title);

        const priority = document.createElement('span');
        priority.className = `task-priority-tag ${task.priority}`;
        priority.textContent = task.priority;
        details.appendChild(priority);
        item.appendChild(details);

        // Delete button
        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn-delete-task';
        btnDelete.textContent = '🗑';
        btnDelete.setAttribute('aria-label', `Delete task: ${task.title}`);
        btnDelete.addEventListener('click', () => deleteTask(task.id));
        item.appendChild(btnDelete);

        DOMElements.tasksContainer.appendChild(item);
    });
}

function toggleTaskComplete(id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToLocalStorage();
        const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
        renderTasks(activeFilter);
    }
}

function deleteTask(id) {
    state.tasks = state.tasks.filter(t => t.id !== id);
    saveTasksToLocalStorage();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    renderTasks(activeFilter);
}

function handleTaskFilter(e) {
    DOMElements.taskFilters.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    renderTasks(e.target.dataset.filter);
}

function updateTaskBadge() {
    const activeCount = state.tasks.filter(t => !t.completed).length;
    if (activeCount > 0) {
        DOMElements.taskBadge.textContent = activeCount.toString();
        DOMElements.taskBadge.style.display = 'block';
    } else {
        DOMElements.taskBadge.style.display = 'none';
    }
}

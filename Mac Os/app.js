const State = {
    windows: [],
    activeWindowId: null,
    openApps: new Set(),
    theme: localStorage.getItem('theme') || 'light',
    isLoggedIn: localStorage.getItem('isLoggedIn') === 'true',
    notes: JSON.parse(localStorage.getItem('notes') || '[]'),
    currentNoteId: null,
    calculator: {
        display: '0',
        previousValue: null,
        operation: null,
        waitingForNewValue: false
    },
    terminalHistory: [],
    terminalCommandIndex: -1,
    backgroundIndex: parseInt(localStorage.getItem('backgroundIndex') || '0'),
    backgroundGradients: [
        'linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #475569 75%, #64748b 100%)',
        'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #7e8ba3 100%)',
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)',
        'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeBootSequence();
    initializeEventListeners();
    initializeClock();
    initializeKeyboardShortcuts();
});

function initializeTheme() {
    document.documentElement.setAttribute('data-theme', State.theme);
    if (State.theme === 'dark') {
        const toggle = document.getElementById('dark-mode-toggle');
        if (toggle) {
            toggle.querySelector('.toggle-switch')?.classList.add('active');
        }
    }

    // Initialize background
    const desktop = document.getElementById('desktop');
    if (desktop) {
        desktop.style.background = State.backgroundGradients[State.backgroundIndex];
    }
}

function initializeBootSequence() {
    const bootScreen = document.getElementById('boot-screen');
    const desktop = document.getElementById('desktop');

    // Boot animation - skip lock screen and go directly to desktop
    setTimeout(() => {
        bootScreen.style.transition = 'opacity 0.6s ease-out';
        bootScreen.style.opacity = '0';
        
        setTimeout(() => {
            bootScreen.classList.add('hidden');
            desktop.classList.remove('hidden');
            desktop.style.opacity = '0';
            desktop.style.transform = 'scale(1.02)';
            
            // Smooth desktop fade-in
            setTimeout(() => {
                desktop.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
                desktop.style.opacity = '1';
                desktop.style.transform = 'scale(1)';
            }, 50);
            
            // Auto-login state
            State.isLoggedIn = true;
            localStorage.setItem('isLoggedIn', 'true');
        }, 600);
    }, 2500);
}

function initializeEventListeners() {
    // Desktop icons
    setupDesktopIcons();
    
    // Dock
    setupDock();
    
    // Menu bar
    setupMenuBar();
    
    // Context menu
    setupContextMenu();
    
    // Spotlight
    setupSpotlight();
    
    // Control Center
    setupControlCenter();
    
    // Dark mode toggle
    setupDarkModeToggle();
}

function initializeClock() {
    updateMenuBarTime();
    updateLockScreenTime();
    setInterval(updateMenuBarTime, 1000);
    setInterval(updateLockScreenTime, 1000);
}

function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Cmd+Space for Spotlight
        if ((e.metaKey || e.ctrlKey) && e.key === ' ') {
            e.preventDefault();
            toggleSpotlight();
        }
        
        // Cmd+Q to close active window
        if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
            e.preventDefault();
            if (State.activeWindowId) {
                closeWindow(State.activeWindowId);
            }
        }
        
        // Cmd+M to minimize active window
        if ((e.metaKey || e.ctrlKey) && e.key === 'm') {
            e.preventDefault();
            if (State.activeWindowId) {
                minimizeWindow(State.activeWindowId);
            }
        }
        
        // Cmd+W to close active window
        if ((e.metaKey || e.ctrlKey) && e.key === 'w') {
            e.preventDefault();
            if (State.activeWindowId) {
                closeWindow(State.activeWindowId);
            }
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            closeModals();
        }

        // Ctrl/Cmd + B to change background
        if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
            e.preventDefault();
            changeBackground();
        }
    });
}


function updateMenuBarTime() {
    const timeEl = document.getElementById('menu-time');
    if (timeEl) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        timeEl.textContent = `${hours}:${minutes}`;
    }
}

function updateLockScreenTime() {
    const hourEl = document.getElementById('lock-hour');
    const minuteEl = document.getElementById('lock-minute');
    const dateEl = document.getElementById('lock-date');
    
    if (hourEl && minuteEl && dateEl) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        hourEl.textContent = hours;
        minuteEl.textContent = minutes;
        
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        dateEl.textContent = now.toLocaleDateString('en-US', options);
    }
}


function createWindow(appName, content, width = 800, height = 600) {
    const windowId = `window-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const container = document.getElementById('windows-container');
    
    const windowEl = document.createElement('div');
    windowEl.className = 'window';
    windowEl.id = windowId;
    windowEl.style.width = `${width}px`;
    windowEl.style.height = `${height}px`;
        windowEl.style.left = `${Math.max(50, (window.innerWidth - width) / 2)}px`;
        windowEl.style.top = `${Math.max(50, (window.innerHeight - height) / 2 + 12)}px`;
    
    const appConfig = getAppConfig(appName);
    
    windowEl.innerHTML = `
        <div class="window-titlebar" data-window-id="${windowId}">
            <div class="window-controls">
                <button class="window-control window-control-close" data-action="close"></button>
                <button class="window-control window-control-minimize" data-action="minimize"></button>
                <button class="window-control window-control-maximize" data-action="maximize"></button>
            </div>
            <div class="window-title">${appConfig.title}</div>
        </div>
        <div class="window-content">
            ${content}
        </div>
    `;
    
    container.appendChild(windowEl);
    
    // Window controls
    windowEl.querySelector('[data-action="close"]').addEventListener('click', () => {
        closeWindow(windowId);
    });
    
    windowEl.querySelector('[data-action="minimize"]').addEventListener('click', () => {
        minimizeWindow(windowId);
    });
    
    windowEl.querySelector('[data-action="maximize"]').addEventListener('click', () => {
        maximizeWindow(windowId);
    });
    
    // Make draggable
    makeWindowDraggable(windowEl);
    
    // Make resizable
    makeWindowResizable(windowEl);
    
    // Focus window
    focusWindow(windowId);
    
    State.windows.push({ id: windowId, appName, element: windowEl, isMinimized: false });
    State.openApps.add(appName);
    updateDockIndicators();
    
    // Bounce animation on dock icon
    bounceDockIcon(appName);
    
    return windowId;
}

function makeWindowDraggable(windowEl) {
    const titlebar = windowEl.querySelector('.window-titlebar');
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    
    titlebar.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('window-control')) return;
        
        isDragging = true;
        initialX = e.clientX - windowEl.offsetLeft;
        initialY = e.clientY - windowEl.offsetTop;
        focusWindow(windowEl.id);
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        
        windowEl.style.left = `${Math.max(0, Math.min(currentX, window.innerWidth - windowEl.offsetWidth))}px`;
        windowEl.style.top = `${Math.max(25, Math.min(currentY, window.innerHeight - 80 - windowEl.offsetHeight))}px`;
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
}

function makeWindowResizable(windowEl) {
    const resizeHandle = document.createElement('div');
    resizeHandle.style.cssText = `
        position: absolute;
        bottom: 0;
        right: 0;
        width: 20px;
        height: 20px;
        cursor: nwse-resize;
        z-index: 10;
    `;
    windowEl.style.position = 'absolute';
    windowEl.appendChild(resizeHandle);
    
    let isResizing = false;
    let startX, startY, startWidth, startHeight;
    
    resizeHandle.addEventListener('mousedown', (e) => {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(window.getComputedStyle(windowEl).width, 10);
        startHeight = parseInt(window.getComputedStyle(windowEl).height, 10);
        focusWindow(windowEl.id);
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        
        const width = startWidth + e.clientX - startX;
        const height = startHeight + e.clientY - startY;
        
        windowEl.style.width = `${Math.max(400, Math.min(width, window.innerWidth - windowEl.offsetLeft))}px`;
        windowEl.style.height = `${Math.max(300, Math.min(height, window.innerHeight - 25 - 80 - windowEl.offsetTop))}px`;
    });
    
    document.addEventListener('mouseup', () => {
        isResizing = false;
    });
}

function focusWindow(windowId) {
    State.windows.forEach(w => {
        w.element.classList.remove('focused');
    });
    
    const window = State.windows.find(w => w.id === windowId);
    if (window) {
        window.element.classList.add('focused');
        window.element.style.zIndex = '200';
        
        // Move to top of container
        const container = document.getElementById('windows-container');
        container.appendChild(window.element);
        
        State.activeWindowId = windowId;
    }
    
    // Update z-index for other windows
    State.windows.forEach((w, index) => {
        if (w.id !== windowId) {
            w.element.style.zIndex = `${100 + index}`;
        }
    });
}

function closeWindow(windowId) {
    const window = State.windows.find(w => w.id === windowId);
    if (!window) return;
    
    window.element.classList.add('closing');
    
    setTimeout(() => {
        window.element.remove();
        State.windows = State.windows.filter(w => w.id !== windowId);
        State.openApps.delete(window.appName);
        
        // Check if any windows of this app are still open
        const hasOpenWindows = State.windows.some(w => w.appName === window.appName);
        if (!hasOpenWindows) {
            State.openApps.delete(window.appName);
        }
        
        updateDockIndicators();
        
        if (State.activeWindowId === windowId) {
            State.activeWindowId = State.windows.length > 0 ? State.windows[State.windows.length - 1].id : null;
            if (State.activeWindowId) {
                focusWindow(State.activeWindowId);
            }
        }
    }, 300);
}

function minimizeWindow(windowId) {
    const window = State.windows.find(w => w.id === windowId);
    if (!window) return;
    
    window.isMinimized = true;
    window.element.classList.add('minimized');
    setTimeout(() => {
        window.element.style.visibility = 'hidden';
    }, 300);
    updateDockIndicators();
}

function restoreWindow(windowId) {
    const window = State.windows.find(w => w.id === windowId);
    if (!window || !window.isMinimized) return;
    
    window.isMinimized = false;
    window.element.style.visibility = 'visible';
    window.element.classList.remove('minimized');
    focusWindow(windowId);
    updateDockIndicators();
}

function maximizeWindow(windowId) {
    const window = State.windows.find(w => w.id === windowId);
    if (!window) return;
    
    if (window.element.classList.contains('maximized')) {
        window.element.classList.remove('maximized');
        window.element.style.width = window.originalWidth || '800px';
        window.element.style.height = window.originalHeight || '600px';
        window.element.style.left = window.originalLeft || '100px';
        window.element.style.top = window.originalTop || '100px';
    } else {
        window.originalWidth = window.element.style.width;
        window.originalHeight = window.element.style.height;
        window.originalLeft = window.element.style.left;
        window.originalTop = window.element.style.top;
        
        window.element.classList.add('maximized');
        window.element.style.width = `${window.innerWidth}px`;
        window.element.style.height = `${window.innerHeight - 25 - 80}px`;
        window.element.style.left = '0px';
        window.element.style.top = '25px';
    }
}

function closeModals() {
    document.getElementById('spotlight')?.classList.add('hidden');
    document.getElementById('control-center')?.classList.add('hidden');
}

function getAppConfig(appName) {
    const configs = {
        finder: { title: 'Finder', icon: '📁' },
        safari: { title: 'Safari', icon: '🌐' },
        notes: { title: 'Notes', icon: '📝' },
        calculator: { title: 'Calculator', icon: '🔢' },
        settings: { title: 'Settings', icon: '⚙️' },
        terminal: { title: 'Terminal', icon: '💻' },
        appstore: { title: 'App Store', icon: '🛒' }
    };
    return configs[appName] || { title: appName, icon: '📱' };
}

function getAppContent(appName) {
    switch (appName) {
        case 'finder':
            return getFinderContent();
        case 'safari':
            return getSafariContent();
        case 'notes':
            return getNotesContent();
        case 'calculator':
            return getCalculatorContent();
        case 'settings':
            return getSettingsContent();
        case 'terminal':
            return getTerminalContent();
        case 'appstore':
            return getAppStoreContent();
        default:
            return '<div>Unknown app</div>';
    }
}

function getFinderContent() {
    return `
        <div style="display: flex; height: 100%;">
            <div class="finder-sidebar">
                <div class="finder-sidebar-item" style="font-weight: 600;">Favorites</div>
                <div class="finder-sidebar-item">📁 Desktop</div>
                <div class="finder-sidebar-item">📁 Documents</div>
                <div class="finder-sidebar-item">📁 Downloads</div>
                <div class="finder-sidebar-item">📁 Applications</div>
                <div class="finder-sidebar-item" style="margin-top: 20px; font-weight: 600;">iCloud</div>
                <div class="finder-sidebar-item">☁️ iCloud Drive</div>
                <div class="finder-sidebar-item" style="margin-top: 20px; font-weight: 600;">Devices</div>
                <div class="finder-sidebar-item">💿 Macintosh HD</div>
            </div>
            <div class="finder-content">
                <div class="finder-item">
                    <div class="finder-item-icon">📄</div>
                    <div class="finder-item-name">Document.pdf</div>
                </div>
                <div class="finder-item">
                    <div class="finder-item-icon">🖼️</div>
                    <div class="finder-item-name">Photo.jpg</div>
                </div>
                <div class="finder-item">
                    <div class="finder-item-icon">🎵</div>
                    <div class="finder-item-name">Music.mp3</div>
                </div>
                <div class="finder-item">
                    <div class="finder-item-icon">📹</div>
                    <div class="finder-item-name">Video.mov</div>
                </div>
                <div class="finder-item">
                    <div class="finder-item-icon">📦</div>
                    <div class="finder-item-name">Archive.zip</div>
                </div>
                <div class="finder-item">
                    <div class="finder-item-icon">📝</div>
                    <div class="finder-item-name">Note.txt</div>
                </div>
            </div>
        </div>
    `;
}

function getSafariContent() {
    return `
        <div style="display: flex; flex-direction: column; height: 100%;">
            <div class="safari-toolbar">
                <button class="safari-nav-button">←</button>
                <button class="safari-nav-button">→</button>
                <button class="safari-nav-button">↻</button>
                <input type="text" class="safari-url-bar" value="https://www.apple.com" readonly>
            </div>
            <div class="safari-content">
                <div style="font-size: 48px; margin-bottom: 20px;">🍎</div>
                <h1>Welcome to Safari</h1>
                <p style="color: var(--text-secondary); margin-top: 10px;">
                    This is a simulated Safari browser window.<br>
                    In a real implementation, you could embed web content here.
                </p>
                <div style="margin-top: 40px; padding: 20px; background: var(--bg-tertiary); border-radius: 12px;">
                    <h3>Favorites</h3>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-top: 15px;">
                        <div style="text-align: center; cursor: pointer;">
                            <div style="font-size: 32px;">🔍</div>
                            <div style="font-size: 12px; margin-top: 5px;">Google</div>
                        </div>
                        <div style="text-align: center; cursor: pointer;">
                            <div style="font-size: 32px;">📺</div>
                            <div style="font-size: 12px; margin-top: 5px;">YouTube</div>
                        </div>
                        <div style="text-align: center; cursor: pointer;">
                            <div style="font-size: 32px;">🐦</div>
                            <div style="font-size: 12px; margin-top: 5px;">Twitter</div>
                        </div>
                        <div style="text-align: center; cursor: pointer;">
                            <div style="font-size: 32px;">📘</div>
                            <div style="font-size: 12px; margin-top: 5px;">Facebook</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function getNotesContent() {
    if (State.notes.length === 0) {
        State.notes.push({ id: Date.now(), title: 'Welcome', content: 'Welcome to Notes!\n\nStart typing to create your first note.' });
        localStorage.setItem('notes', JSON.stringify(State.notes));
    }
    
    State.currentNoteId = State.currentNoteId || State.notes[0].id;
    
    const notesList = State.notes.map(note => `
        <div class="note-item ${note.id === State.currentNoteId ? 'active' : ''}" data-note-id="${note.id}">
            <div style="font-weight: 500; margin-bottom: 4px;">${note.title}</div>
            <div style="font-size: 12px; color: var(--text-secondary);">${note.content.substring(0, 50)}...</div>
        </div>
    `).join('');
    
    const currentNote = State.notes.find(n => n.id === State.currentNoteId) || State.notes[0];
    
    return `
        <div style="display: flex; height: 100%;">
            <div class="notes-list">
                ${notesList}
                <button id="new-note-btn" style="width: 100%; padding: 12px; margin-top: 10px; background: var(--accent-blue); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">+ New Note</button>
            </div>
            <div class="note-content">
                <textarea class="note-editor" id="note-editor" placeholder="Start typing...">${currentNote.content}</textarea>
            </div>
        </div>
        <script>
            (function() {
                const noteItems = document.querySelectorAll('.note-item');
                const editor = document.getElementById('note-editor');
                const newNoteBtn = document.getElementById('new-note-btn');
                
                noteItems.forEach(item => {
                    item.addEventListener('click', () => {
                        const noteId = parseInt(item.dataset.noteId);
                        State.currentNoteId = noteId;
                        const note = State.notes.find(n => n.id === noteId);
                        if (note) {
                            editor.value = note.content;
                            noteItems.forEach(ni => ni.classList.remove('active'));
                            item.classList.add('active');
                        }
                    });
                });
                
                editor.addEventListener('input', () => {
                    const note = State.notes.find(n => n.id === State.currentNoteId);
                    if (note) {
                        note.content = editor.value;
                        note.title = editor.value.split('\\n')[0] || 'Untitled';
                        localStorage.setItem('notes', JSON.stringify(State.notes));
                    }
                });
                
                if (newNoteBtn) {
                    newNoteBtn.addEventListener('click', () => {
                        const newNote = { id: Date.now(), title: 'New Note', content: '' };
                        State.notes.push(newNote);
                        State.currentNoteId = newNote.id;
                        localStorage.setItem('notes', JSON.stringify(State.notes));
                        // Reload window content
                        const window = State.windows.find(w => w.appName === 'notes');
                        if (window) {
                            window.element.querySelector('.window-content').innerHTML = getNotesContent();
                        }
                    });
                }
            })();
        </script>
    `;
}

function getCalculatorContent() {
    return `
        <div class="calculator">
            <div class="calculator-display" id="calc-display">${State.calculator.display}</div>
            <div class="calculator-buttons">
                <button class="calc-btn function" data-action="clear">AC</button>
                <button class="calc-btn function" data-action="sign">+/-</button>
                <button class="calc-btn function" data-action="percent">%</button>
                <button class="calc-btn operator" data-action="divide">÷</button>
                
                <button class="calc-btn" data-value="7">7</button>
                <button class="calc-btn" data-value="8">8</button>
                <button class="calc-btn" data-value="9">9</button>
                <button class="calc-btn operator" data-action="multiply">×</button>
                
                <button class="calc-btn" data-value="4">4</button>
                <button class="calc-btn" data-value="5">5</button>
                <button class="calc-btn" data-value="6">6</button>
                <button class="calc-btn operator" data-action="subtract">−</button>
                
                <button class="calc-btn" data-value="1">1</button>
                <button class="calc-btn" data-value="2">2</button>
                <button class="calc-btn" data-value="3">3</button>
                <button class="calc-btn operator" data-action="add">+</button>
                
                <button class="calc-btn zero" data-value="0">0</button>
                <button class="calc-btn" data-action="decimal">.</button>
                <button class="calc-btn operator" data-action="equals">=</button>
            </div>
        </div>
        <script>
            (function() {
                const display = document.getElementById('calc-display');
                const buttons = document.querySelectorAll('.calc-btn');
                
                buttons.forEach(btn => {
                    btn.addEventListener('click', () => {
                        const value = btn.dataset.value;
                        const action = btn.dataset.action;
                        
                        if (value !== undefined) {
                            if (State.calculator.waitingForNewValue) {
                                State.calculator.display = value;
                                State.calculator.waitingForNewValue = false;
                            } else {
                                State.calculator.display = State.calculator.display === '0' ? value : State.calculator.display + value;
                            }
                            display.textContent = State.calculator.display;
                        } else if (action) {
                            handleCalculatorAction(action);
                            display.textContent = State.calculator.display;
                        }
                    });
                });
                
                function handleCalculatorAction(action) {
                    const current = parseFloat(State.calculator.display);
                    
                    switch (action) {
                        case 'clear':
                            State.calculator.display = '0';
                            State.calculator.previousValue = null;
                            State.calculator.operation = null;
                            State.calculator.waitingForNewValue = false;
                            break;
                        case 'sign':
                            State.calculator.display = String(-current);
                            break;
                        case 'percent':
                            State.calculator.display = String(current / 100);
                            break;
                        case 'decimal':
                            if (!State.calculator.display.includes('.')) {
                                State.calculator.display += '.';
                            }
                            break;
                        case 'add':
                        case 'subtract':
                        case 'multiply':
                        case 'divide':
                            if (State.calculator.previousValue !== null && State.calculator.operation) {
                                calculate();
                            }
                            State.calculator.previousValue = current;
                            State.calculator.operation = action;
                            State.calculator.waitingForNewValue = true;
                            break;
                        case 'equals':
                            if (State.calculator.operation) {
                                calculate();
                                State.calculator.operation = null;
                                State.calculator.previousValue = null;
                            }
                            break;
                    }
                }
                
                function calculate() {
                    const prev = State.calculator.previousValue;
                    const current = parseFloat(State.calculator.display);
                    let result;
                    
                    switch (State.calculator.operation) {
                        case 'add':
                            result = prev + current;
                            break;
                        case 'subtract':
                            result = prev - current;
                            break;
                        case 'multiply':
                            result = prev * current;
                            break;
                        case 'divide':
                            result = prev / current;
                            break;
                        default:
                            return;
                    }
                    
                    State.calculator.display = String(result);
                    State.calculator.waitingForNewValue = true;
                }
            })();
        </script>
    `;
}

function getSettingsContent() {
    const isDarkMode = State.theme === 'dark';
    
    return `
        <div style="display: flex; height: 100%;">
            <div class="settings-sidebar">
                <div class="settings-item active">General</div>
                <div class="settings-item">Desktop & Dock</div>
                <div class="settings-item">Security</div>
                <div class="settings-item">Privacy</div>
                <div class="settings-item">Accessibility</div>
            </div>
            <div class="settings-content">
                <div class="settings-section">
                    <h3>Appearance</h3>
                    <div class="setting-row">
                        <div class="setting-label">Dark Mode</div>
                        <div class="toggle-switch ${isDarkMode ? 'active' : ''}" id="settings-dark-mode-toggle"></div>
                    </div>
                    <div class="setting-row">
                        <div class="setting-label">Accent Color</div>
                        <div style="color: var(--text-secondary); font-size: 14px;">Blue</div>
                    </div>
                </div>
                <div class="settings-section">
                    <h3>Desktop</h3>
                    <div class="setting-row">
                        <div class="setting-label">Show Desktop Icons</div>
                        <div class="toggle-switch active"></div>
                    </div>
                </div>
            </div>
        </div>
        <script>
            (function() {
                const toggle = document.getElementById('settings-dark-mode-toggle');
                if (toggle) {
                    toggle.addEventListener('click', () => {
                        toggle.classList.toggle('active');
                        toggleDarkMode();
                    });
                }
            })();
        </script>
    `;
}

function getTerminalContent() {
    const historyHtml = State.terminalHistory.map(line => 
        `<div class="terminal-line">${line}</div>`
    ).join('');
    
    return `
        <div style="display: flex; flex-direction: column; height: 100%; background: #000; color: #00ff00;">
            <div class="terminal-header">
                <div class="terminal-button" style="background: #ff5f57;"></div>
                <div class="terminal-button" style="background: #ffbd2e;"></div>
                <div class="terminal-button" style="background: #28ca42;"></div>
            </div>
            <div class="terminal-content" id="terminal-content">
                ${historyHtml}
                <div class="terminal-line">
                    <span>user@macos $ </span>
                    <input type="text" class="terminal-input" id="terminal-input" autocomplete="off">
                </div>
            </div>
        </div>
        <script>
            (function() {
                const input = document.getElementById('terminal-input');
                const content = document.getElementById('terminal-content');
                
                if (input) {
                    input.focus();
                    
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            const command = input.value.trim();
                            if (command) {
                                executeTerminalCommand(command);
                                input.value = '';
                            }
                        }
                    });
                }
                
                function executeTerminalCommand(cmd) {
                    const line = \`user@macos $ \${cmd}\`;
                    State.terminalHistory.push(line);
                    
                    let output = '';
                    const cmdLower = cmd.toLowerCase();
                    
                    if (cmdLower === 'help') {
                        output = 'Available commands: help, clear, ls, pwd, date, echo, whoami';
                    } else if (cmdLower === 'clear') {
                        State.terminalHistory = [];
                        content.innerHTML = '<div class="terminal-line"><span>user@macos $ </span><input type="text" class="terminal-input" id="terminal-input" autocomplete="off"></div>';
                        document.getElementById('terminal-input')?.focus();
                        return;
                    } else if (cmdLower === 'ls') {
                        output = 'Documents  Downloads  Desktop  Applications';
                    } else if (cmdLower === 'pwd') {
                        output = '/Users/user';
                    } else if (cmdLower === 'date') {
                        output = new Date().toString();
                    } else if (cmdLower.startsWith('echo ')) {
                        output = cmd.substring(5);
                    } else if (cmdLower === 'whoami') {
                        output = 'user';
                    } else {
                        output = \`Command not found: \${cmd}\`;
                    }
                    
                    if (output) {
                        State.terminalHistory.push(output);
                    }
                    State.terminalHistory.push('user@macos $ ');
                    
                    const newHtml = State.terminalHistory.map((line, index) => {
                        if (index === State.terminalHistory.length - 1) {
                            return \`<div class="terminal-line"><span>\${line}</span><input type="text" class="terminal-input" id="terminal-input" autocomplete="off"></div>\`;
                        }
                        return \`<div class="terminal-line">\${line}</div>\`;
                    }).join('');
                    
                    content.innerHTML = newHtml;
                    document.getElementById('terminal-input')?.focus();
                }
            })();
        </script>
    `;
}

function getAppStoreContent() {
    const apps = [
        { name: 'Pages', icon: '📄', category: 'Productivity' },
        { name: 'Numbers', icon: '📊', category: 'Productivity' },
        { name: 'Keynote', icon: '📽️', category: 'Productivity' },
        { name: 'GarageBand', icon: '🎵', category: 'Music' },
        { name: 'iMovie', icon: '🎬', category: 'Video' },
        { name: 'Photos', icon: '📷', category: 'Photo' },
        { name: 'Mail', icon: '✉️', category: 'Productivity' },
        { name: 'Calendar', icon: '📅', category: 'Productivity' }
    ];
    
    const appsHtml = apps.map(app => `
        <div class="app-card">
            <div class="app-card-icon">${app.icon}</div>
            <div class="app-card-name">${app.name}</div>
            <div class="app-card-category">${app.category}</div>
        </div>
    `).join('');
    
    return `
        <div class="appstore-grid">
            ${appsHtml}
        </div>
    `;
}

function setupDesktopIcons() {
    const icons = document.querySelectorAll('.desktop-icon');
    icons.forEach(icon => {
        let clickTimer = null;
        const appName = icon.dataset.app;
        
        // Single click for selection
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Clear any existing selection
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            
            // Select this icon
            icon.classList.add('selected');
            
            // Clear selection after delay if not double-clicked
            clickTimer = setTimeout(() => {
                // Keep selection visible for a moment
            }, 200);
        });
        
        // Double click to launch
        icon.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (clickTimer) clearTimeout(clickTimer);
            icon.classList.remove('selected');
            launchApp(appName);
        });
        
        // Context menu
        icon.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Clear other selections
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
            showContextMenu(e.clientX, e.clientY, appName);
        });
    });
    
    // Click on desktop to deselect
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.desktop-icon') && !e.target.closest('.window')) {
            document.querySelectorAll('.desktop-icon').forEach(icon => {
                icon.classList.remove('selected');
            });
        }
    });
}

function launchApp(appName) {
    // Check if app is already open
    const existingWindow = State.windows.find(w => w.appName === appName);
    if (existingWindow) {
        focusWindow(existingWindow.id);
        return;
    }
    
    const content = getAppContent(appName);
    let width = 800, height = 600;
    
    if (appName === 'calculator') {
        width = 300;
        height = 450;
    }
    
    createWindow(appName, content, width, height);
    
    // Re-initialize app-specific scripts
    setTimeout(() => {
        const scripts = document.querySelectorAll('.window-content script');
        scripts.forEach(script => {
            const newScript = document.createElement('script');
            newScript.textContent = script.textContent;
            document.body.appendChild(newScript);
            script.remove();
        });
    }, 100);
}

function setupDock() {
    const dockItems = document.querySelectorAll('.dock-item');
    dockItems.forEach(item => {
        item.addEventListener('click', () => {
            const appName = item.dataset.app;
            if (appName === 'trash') {
                // Trash functionality
                return;
            }
            
            // Check if app has minimized windows
            const appWindows = State.windows.filter(w => w.appName === appName);
            const minimizedWindows = appWindows.filter(w => w.isMinimized);
            
            if (minimizedWindows.length > 0) {
                // Restore the most recent minimized window
                restoreWindow(minimizedWindows[minimizedWindows.length - 1].id);
            } else {
                // Check if app is already open
                const openWindow = appWindows.find(w => !w.isMinimized);
                if (openWindow) {
                    focusWindow(openWindow.id);
                } else {
                    launchApp(appName);
                }
            }
        });
    });
}

function updateDockIndicators() {
    const dockItems = document.querySelectorAll('.dock-item');
    dockItems.forEach(item => {
        const appName = item.dataset.app;
        if (State.openApps.has(appName)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

function bounceDockIcon(appName) {
    const dockItem = document.querySelector(`.dock-item[data-app="${appName}"]`);
    if (dockItem) {
        dockItem.classList.add('active');
        setTimeout(() => {
            // Animation handled by CSS
        }, 500);
    }
}

function setupMenuBar() {
    // Spotlight icon
    document.getElementById('spotlight-icon')?.addEventListener('click', toggleSpotlight);
    
    // Control Center icon
    document.getElementById('control-center-icon')?.addEventListener('click', toggleControlCenter);
    
    // Apple menu
    const appleMenu = document.querySelector('.apple-menu');
    appleMenu?.addEventListener('click', (e) => {
        e.stopPropagation();
        showAppleMenu();
    });
    
    // Menu items - show dropdowns on hover/click
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            // Menu dropdown functionality
        });
        
        item.addEventListener('mouseenter', () => {
            item.style.backgroundColor = 'rgba(0, 0, 0, 0.08)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.backgroundColor = '';
        });
    });
    
    // Close menus when clicking elsewhere
    document.addEventListener('click', () => {
        hideAppleMenu();
    });
}

function showAppleMenu() {
   
}

function hideAppleMenu() {
    // Hide Apple menu dropdown
}

function setupContextMenu() {
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.window') || e.target.closest('.dock') || e.target.closest('.menu-bar')) {
            return;
        }
        e.preventDefault();
        showContextMenu(e.clientX, e.clientY);
    });
    
    document.addEventListener('click', () => {
        hideContextMenu();
    });
}

function showContextMenu(x, y, appName = null) {
    const menu = document.getElementById('context-menu');
    menu.classList.remove('hidden');
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    
    let menuItems = [
        '<div class="context-menu-item">New Folder</div>',
        '<div class="context-menu-item">Get Info</div>',
        '<div class="context-menu-divider"></div>',
        '<div class="context-menu-item">Change Desktop Background</div>',
        '<div class="context-menu-item">Use Stacks</div>'
    ];
    
    if (appName) {
        menuItems = [
            `<div class="context-menu-item">Open "${appName}"</div>`,
            '<div class="context-menu-divider"></div>',
            '<div class="context-menu-item">Get Info</div>'
        ];
    }
    
    menu.innerHTML = menuItems.join('');
    
    menu.querySelectorAll('.context-menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            if (appName && item.textContent.includes('Open')) {
                launchApp(appName);
            }
            hideContextMenu();
        });
    });
}

function hideContextMenu() {
    document.getElementById('context-menu')?.classList.add('hidden');
}

function setupSpotlight() {
    const spotlight = document.getElementById('spotlight');
    const input = document.getElementById('spotlight-input');
    const results = document.getElementById('spotlight-results');
    
    if (input) {
        input.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query) {
                searchSpotlight(query, results);
            } else {
                results.innerHTML = '';
            }
        });
        
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                toggleSpotlight();
            }
        });
    }
    
    spotlight?.addEventListener('click', (e) => {
        if (e.target === spotlight) {
            toggleSpotlight();
        }
    });
}

function toggleSpotlight() {
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        spotlight.classList.toggle('hidden');
        if (!spotlight.classList.contains('hidden')) {
            document.getElementById('spotlight-input')?.focus();
        }
    }
}

function searchSpotlight(query, resultsEl) {
    const apps = [
        { name: 'Finder', icon: '📁', category: 'Application' },
        { name: 'Safari', icon: '🌐', category: 'Application' },
        { name: 'Notes', icon: '📝', category: 'Application' },
        { name: 'Calculator', icon: '🔢', category: 'Application' },
        { name: 'Settings', icon: '⚙️', category: 'Application' },
        { name: 'Terminal', icon: '💻', category: 'Application' },
        { name: 'App Store', icon: '🛒', category: 'Application' }
    ];
    
    const matches = apps.filter(app => 
        app.name.toLowerCase().includes(query) || 
        app.category.toLowerCase().includes(query)
    );
    
    if (matches.length > 0) {
        resultsEl.innerHTML = matches.map(app => `
            <div class="spotlight-result-item" data-app="${app.name.toLowerCase().replace(' ', '')}">
                <div class="spotlight-result-icon">${app.icon}</div>
                <div class="spotlight-result-text">
                    <div class="spotlight-result-name">${app.name}</div>
                    <div class="spotlight-result-category">${app.category}</div>
                </div>
            </div>
        `).join('');
        
        resultsEl.querySelectorAll('.spotlight-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const appName = item.dataset.app;
                toggleSpotlight();
                launchApp(appName);
            });
        });
    } else {
        resultsEl.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-secondary);">No results found</div>';
    }
}


function setupControlCenter() {
    const controlCenter = document.getElementById('control-center');
    controlCenter?.addEventListener('click', (e) => {
        if (e.target === controlCenter) {
            toggleControlCenter();
        }
    });
}

function toggleControlCenter() {
    const controlCenter = document.getElementById('control-center');
    if (controlCenter) {
        controlCenter.classList.toggle('hidden');
    }
}

function setupDarkModeToggle() {
    const toggle = document.getElementById('dark-mode-toggle');
    if (toggle) {
        const toggleSwitch = toggle.querySelector('.toggle-switch');
        if (State.theme === 'dark') {
            toggleSwitch?.classList.add('active');
        }
        
        toggle.addEventListener('click', () => {
            toggleDarkMode();
        });
    }
}

function toggleDarkMode() {
    State.theme = State.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', State.theme);
    localStorage.setItem('theme', State.theme);

    // Update toggle switches
    document.querySelectorAll('.toggle-switch').forEach(toggle => {
        if (State.theme === 'dark') {
            toggle.classList.add('active');
        } else {
            toggle.classList.remove('active');
        }
    });
}

function changeBackground() {
    const desktop = document.getElementById('desktop');
    if (!desktop) return;

    State.backgroundIndex = (State.backgroundIndex + 1) % State.backgroundGradients.length;
    const newGradient = State.backgroundGradients[State.backgroundIndex];

    desktop.style.transition = 'background 1s ease-in-out';
    desktop.style.background = newGradient;

    localStorage.setItem('backgroundIndex', State.backgroundIndex.toString());

    // Add a subtle animation effect
    desktop.style.transform = 'scale(1.02)';
    setTimeout(() => {
        desktop.style.transform = 'scale(1)';
    }, 500);
}

// macOS Big Sur Simulation - Main JavaScript
// This file contains all the logic for the macOS simulation

// State Management
let state = {
    // System state
    isBooted: false,
    isLocked: true,
    isDesktopVisible: false,

    // App state
    apps: {},
    openApps: [],
    activeApp: null,
    appCounter: 0,

    // Dock state
    dockIcons: [],

    // Settings
    darkMode: false,
    wallpaper: 'default',

    // Notes
    notes: JSON.parse(localStorage.getItem('macos-notes')) || [],

    // Calculator
    calculatorValue: '0',
    calculatorMemory: 0,
    calculatorOperation: null,

    // Terminal history
    terminalHistory: [],
    terminalHistoryIndex: 0,

    // Music
    isPlaying: false,
    currentSong: 0,
    songs: [
        { title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:22' },
        { title: 'Save Your Tears', artist: 'The Weeknd', duration: '3:36' },
        { title: 'Levitating', artist: 'Dua Lipa', duration: '3:24' },
        { title: 'Stay', artist: 'The Kid LAROI, Justin Bieber', duration: '2:23' },
        { title: 'Good 4 U', artist: 'Olivia Rodrigo', duration: '2:58' }
    ],

    // Photos
    photos: Array.from({ length: 12 }, (_, i) => i + 1),

    // Trash
    trashItems: []
};

// DOM Elements
const bootScreen = document.getElementById('boot-screen');
const lockScreen = document.getElementById('lock-screen');
const desktop = document.getElementById('desktop');
const lockTime = document.querySelector('.lock-time');
const lockDate = document.querySelector('.lock-date');
const passwordInput = document.getElementById('password-input');
const loginBtn = document.getElementById('login-btn');
const menuTime = document.getElementById('menu-time');
const appleMenu = document.getElementById('apple-menu');
const appleDropdown = document.getElementById('apple-dropdown');
const controlCenterBtn = document.getElementById('control-center-btn');
const controlCenter = document.getElementById('control-center');
const spotlightBtn = document.getElementById('spotlight-btn');
const spotlight = document.getElementById('spotlight');
const spotlightInput = document.getElementById('spotlight-input');
const windowsContainer = document.getElementById('windows-container');
const dock = document.getElementById('dock');
const desktopIcons = document.querySelector('.desktop-icons');
const selectionBox = document.getElementById('selection-box');
const contextMenu = document.getElementById('context-menu');
const appSwitcher = document.getElementById('app-switcher');

// App templates
const windowTemplate = document.getElementById('window-template');

// Initialize the system
function init() {
    console.log('Initializing macOS Simulation...');

    // Set up event listeners
    setupEventListeners();

    // Initialize clock
    updateClock();
    setInterval(updateClock, 1000);

    // Start boot sequence
    setTimeout(startBootSequence, 1000);

    // Load saved notes
    loadNotes();

    // Initialize apps
    initApps();
}

// Setup all event listeners
function setupEventListeners() {
    // Login
    loginBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    // Menu bar
    appleMenu.addEventListener('click', toggleAppleDropdown);
    document.addEventListener('click', (e) => {
        if (!appleMenu.contains(e.target)) {
            appleDropdown.style.display = 'none';
        }
    });

    // Apple dropdown menu items
    const dropdownItems = appleDropdown.querySelectorAll('.dropdown-item');
    dropdownItems.forEach(item => {
        item.addEventListener('click', handleAppleMenuItem);
    });

    // Control center
    controlCenterBtn.addEventListener('click', toggleControlCenter);
    controlCenter.querySelector('.control-close').addEventListener('click', toggleControlCenter);

    // Spotlight
    spotlightBtn.addEventListener('click', toggleSpotlight);
    spotlight.querySelector('.spotlight-close').addEventListener('click', toggleSpotlight);
    spotlightInput.addEventListener('input', handleSpotlightSearch);
    spotlightInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') toggleSpotlight();
        if (e.key === 'Enter') openFirstSearchResult();
    });

    // Desktop icons
    desktopIcons.addEventListener('click', handleDesktopIconClick);
    desktopIcons.addEventListener('contextmenu', handleDesktopRightClick);

    // Desktop selection
    desktop.addEventListener('mousedown', startSelection);
    desktop.addEventListener('contextmenu', handleDesktopRightClick);

    // Context menu
    document.addEventListener('click', () => {
        contextMenu.classList.add('hidden');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcut);

    // Dock icon clicks
    dock.addEventListener('click', handleDockClick);

    // Window event delegation
    windowsContainer.addEventListener('click', handleWindowEvent);
    windowsContainer.addEventListener('mousedown', startWindowDrag);

    // App switcher
    document.addEventListener('keyup', (e) => {
        if (e.key === 'Meta' && state.cmdKeyPressed) {
            state.cmdKeyPressed = false;
            appSwitcher.classList.remove('visible');
        }
    });
}

// Boot sequence
function startBootSequence() {
    console.log('Booting macOS...');

    // Simulate boot progress
    setTimeout(() => {
        bootScreen.classList.add('hidden');
        lockScreen.classList.remove('hidden');

        // Animate lock screen elements
        setTimeout(() => {
            state.isBooted = true;
            console.log('Boot complete. Lock screen active.');
        }, 500);
    }, 3000); // Boot animation duration
}

// Update clock
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateString = now.toLocaleDateString([], {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    if (lockTime) lockTime.textContent = timeString;
    if (lockDate) lockDate.textContent = dateString;
    if (menuTime) menuTime.textContent = timeString;
}

// Handle login
function handleLogin() {
    const password = passwordInput.value;

    // Fake authentication - any password works
    if (password.trim() !== '') {
        console.log('Login successful');

        // Animate login
        lockScreen.classList.add('hidden');
        desktop.classList.remove('hidden');
        state.isLocked = false;
        state.isDesktopVisible = true;

        // Clear password
        passwordInput.value = '';

        // Add some default apps to dock
        updateDockIndicators();
    }
}

// Toggle Apple dropdown menu
function toggleAppleDropdown() {
    appleDropdown.style.display = appleDropdown.style.display === 'block' ? 'none' : 'block';
}

// Handle Apple menu item clicks
function handleAppleMenuItem(e) {
    const itemText = e.target.textContent;
    console.log(`Apple menu item clicked: ${itemText}`);

    switch (itemText) {
        case 'About This Mac':
            alert('macOS Big Sur Simulation\nVersion 11.0.1\n© 2023 macOS Simulator');
            break;
        case 'Restart...':
            if (confirm('Are you sure you want to restart your computer?')) {
                restartSystem();
            }
            break;
        case 'Shut Down...':
            if (confirm('Are you sure you want to shut down your computer?')) {
                shutDownSystem();
            }
            break;
        case 'Lock Screen':
            lockSystem();
            break;
        case 'Log Out macOS User...':
            if (confirm('Are you sure you want to log out?')) {
                logOut();
            }
            break;
        default:
            console.log(`Action for "${itemText}" not implemented`);
    }

    appleDropdown.style.display = 'none';
}

// Toggle control center
function toggleControlCenter() {
    controlCenter.classList.toggle('visible');
    controlCenter.classList.toggle('hidden');
}

// Toggle spotlight
function toggleSpotlight() {
    spotlight.classList.toggle('visible');
    spotlight.classList.toggle('hidden');

    if (spotlight.classList.contains('visible')) {
        spotlightInput.focus();
        spotlightInput.value = '';
    }
}

// Handle spotlight search
function handleSpotlightSearch() {
    const query = spotlightInput.value.toLowerCase();
    const results = document.querySelectorAll('.spotlight-result');

    results.forEach(result => {
        const title = result.querySelector('.result-title').textContent.toLowerCase();
        const subtitle = result.querySelector('.result-subtitle').textContent.toLowerCase();

        if (title.includes(query) || subtitle.includes(query)) {
            result.style.display = 'flex';
        } else {
            result.style.display = 'none';
        }
    });
}

// Open first search result
function openFirstSearchResult() {
    const visibleResults = document.querySelectorAll('.spotlight-result[style="display: flex;"]');
    if (visibleResults.length > 0) {
        const appName = visibleResults[0].getAttribute('data-app');
        openApp(appName);
        toggleSpotlight();
    }
}

// Handle desktop icon clicks
function handleDesktopIconClick(e) {
    const icon = e.target.closest('.desktop-icon');
    if (!icon) return;

    const appName = icon.getAttribute('data-app');

    // Double click detection
    if (e.detail === 2) {
        openApp(appName);
    } else {
        // Single click - select icon
        document.querySelectorAll('.desktop-icon').forEach(i => {
            i.classList.remove('selected');
        });
        icon.classList.add('selected');
    }
}

// Handle desktop right click
function handleDesktopRightClick(e) {
    e.preventDefault();

    // Clear any existing selection
    document.querySelectorAll('.desktop-icon').forEach(i => {
        i.classList.remove('selected');
    });

    // Show context menu at cursor position
    contextMenu.classList.remove('hidden');
    contextMenu.style.left = `${e.clientX}px`;
    contextMenu.style.top = `${e.clientY}px`;
}

// Start selection box
function startSelection(e) {
    // Only start selection on desktop (not on icons or other elements)
    if (e.target !== desktop && !e.target.classList.contains('wallpaper')) return;
    if (e.button !== 0) return; // Only left click

    const startX = e.clientX;
    const startY = e.clientY;

    // Clear previous selections
    document.querySelectorAll('.desktop-icon').forEach(i => {
        i.classList.remove('selected');
    });

    selectionBox.style.left = `${startX}px`;
    selectionBox.style.top = `${startY}px`;
    selectionBox.style.width = '0';
    selectionBox.style.height = '0';
    selectionBox.style.display = 'block';

    function doSelection(e) {
        const currentX = e.clientX;
        const currentY = e.clientY;

        const width = Math.abs(currentX - startX);
        const height = Math.abs(currentY - startY);
        const left = Math.min(currentX, startX);
        const top = Math.min(currentY, startY);

        selectionBox.style.left = `${left}px`;
        selectionBox.style.top = `${top}px`;
        selectionBox.style.width = `${width}px`;
        selectionBox.style.height = `${height}px`;

        // Select icons inside selection box
        document.querySelectorAll('.desktop-icon').forEach(icon => {
            const rect = icon.getBoundingClientRect();
            const iconCenterX = rect.left + rect.width / 2;
            const iconCenterY = rect.top + rect.height / 2;

            if (iconCenterX > left && iconCenterX < left + width &&
                iconCenterY > top && iconCenterY < top + height) {
                icon.classList.add('selected');
            } else {
                icon.classList.remove('selected');
            }
        });
    }

    function stopSelection() {
        document.removeEventListener('mousemove', doSelection);
        document.removeEventListener('mouseup', stopSelection);

        setTimeout(() => {
            selectionBox.style.display = 'none';
        }, 100);
    }

    document.addEventListener('mousemove', doSelection);
    document.addEventListener('mouseup', stopSelection);
}

// Handle keyboard shortcuts
function handleKeyboardShortcut(e) {
    // Meta key (Cmd) detection
    if (e.key === 'Meta') {
        state.cmdKeyPressed = true;
    }

    // Cmd + Q - Close active app
    if ((e.key === 'q' || e.key === 'Q') && e.metaKey) {
        e.preventDefault();
        if (state.activeApp) {
            closeApp(state.activeApp);
        }
    }

    // Cmd + Tab - App switcher
    if (e.key === 'Tab' && e.metaKey && !e.shiftKey) {
        e.preventDefault();
        showAppSwitcher();
    }

    // Cmd + Space - Spotlight
    if (e.key === ' ' && e.metaKey) {
        e.preventDefault();
        toggleSpotlight();
    }

    // Escape - Close spotlight or context menu
    if (e.key === 'Escape') {
        if (spotlight.classList.contains('visible')) {
            toggleSpotlight();
        }
        if (!contextMenu.classList.contains('hidden')) {
            contextMenu.classList.add('hidden');
        }
        if (controlCenter.classList.contains('visible')) {
            toggleControlCenter();
        }
    }
}

// Show app switcher
function showAppSwitcher() {
    const switcherItems = appSwitcher.querySelector('.app-switcher-items');
    switcherItems.innerHTML = '';

    state.openApps.forEach(appId => {
        const app = state.apps[appId];
        if (!app) return;

        const item = document.createElement('div');
        item.className = `app-switcher-item ${appId === state.activeApp ? 'active' : ''}`;
        item.setAttribute('data-app-id', appId);

        item.innerHTML = `
            <i class="${app.icon}"></i>
            <div>${app.name}</div>
        `;

        item.addEventListener('click', () => {
            switchToApp(appId);
            appSwitcher.classList.remove('visible');
        });

        switcherItems.appendChild(item);
    });

    appSwitcher.classList.add('visible');
}

// Switch to app
function switchToApp(appId) {
    const app = state.apps[appId];
    if (!app) return;

    // Bring window to front
    const windowEl = document.querySelector(`.window[data-app-id="${appId}"]`);
    if (windowEl) {
        windowEl.classList.add('active');
        windowEl.style.zIndex = getHighestZIndex() + 1;
    }

    // Update active app
    state.activeApp = appId;
    updateDockIndicators();
}

// Initialize apps
function initApps() {
    // Define all apps
    state.apps = {
        finder: {
            name: 'Finder',
            icon: 'fas fa-folder',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        safari: {
            name: 'Safari',
            icon: 'fas fa-compass',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        notes: {
            name: 'Notes',
            icon: 'fas fa-sticky-note',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        terminal: {
            name: 'Terminal',
            icon: 'fas fa-terminal',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        calculator: {
            name: 'Calculator',
            icon: 'fas fa-calculator',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        settings: {
            name: 'Settings',
            icon: 'fas fa-cog',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        music: {
            name: 'Music',
            icon: 'fas fa-music',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        photos: {
            name: 'Photos',
            icon: 'fas fa-images',
            windowId: null,
            isOpen: false,
            isMinimized: false
        },
        trash: {
            name: 'Trash',
            icon: 'fas fa-trash',
            windowId: null,
            isOpen: false,
            isMinimized: false
        }
    };
}

// Open app
function openApp(appName) {
    console.log(`Opening app: ${appName}`);

    // Check if app is already open
    if (state.apps[appName].isOpen) {
        // Bring to front
        const windowEl = document.querySelector(`.window[data-app="${appName}"]`);
        if (windowEl) {
            windowEl.classList.remove('minimized');
            windowEl.style.zIndex = getHighestZIndex() + 1;
            state.apps[appName].isMinimized = false;
            state.activeApp = appName;
            updateDockIndicators();
        }
        return;
    }

    // Create window
    const windowId = `app-${appName}-${state.appCounter++}`;
    state.apps[appName].windowId = windowId;
    state.apps[appName].isOpen = true;
    state.openApps.push(appName);
    state.activeApp = appName;

    // Create window element
    const windowEl = windowTemplate.content.cloneNode(true).querySelector('.window');
    windowEl.setAttribute('data-app', appName);
    windowEl.setAttribute('data-app-id', windowId);
    windowEl.style.zIndex = getHighestZIndex() + 1;

    // Set window position (staggered)
    const openCount = state.openApps.length;
    windowEl.style.left = `${50 + (openCount * 30)}px`;
    windowEl.style.top = `${50 + (openCount * 30)}px`;

    // Set window title
    windowEl.querySelector('.window-title').textContent = state.apps[appName].name;

    // Add app-specific content
    const contentEl = windowEl.querySelector('.window-content');
    contentEl.className = 'window-content';
    contentEl.classList.add(`${appName}-content`);

    // Generate app content
    generateAppContent(appName, contentEl);

    // Add window to container
    windowsContainer.appendChild(windowEl);

    // Animate window opening
    setTimeout(() => {
        windowEl.classList.add('active');
    }, 10);

    // Update dock indicators
    updateDockIndicators();

    // Bounce dock icon
    bounceDockIcon(appName);
}

// Generate app-specific content
function generateAppContent(appName, container) {
    switch (appName) {
        case 'finder':
            generateFinderContent(container);
            break;
        case 'safari':
            generateSafariContent(container);
            break;
        case 'notes':
            generateNotesContent(container);
            break;
        case 'terminal':
            generateTerminalContent(container);
            break;
        case 'calculator':
            generateCalculatorContent(container);
            break;
        case 'settings':
            generateSettingsContent(container);
            break;
        case 'music':
            generateMusicContent(container);
            break;
        case 'photos':
            generatePhotosContent(container);
            break;
        case 'trash':
            generateTrashContent(container);
            break;
    }
}

// Generate Finder content
function generateFinderContent(container) {
    container.innerHTML = `
        <div class="finder-sidebar">
            <div class="finder-sidebar-left">
                <div class="finder-section">
                    <div class="finder-section-title">Favorites</div>
                    <div class="finder-item">
                        <i class="fas fa-air-freshener"></i>
                        <span>AirDrop</span>
                    </div>
                    <div class="finder-item">
                        <i class="fas fa-clock"></i>
                        <span>Recents</span>
                    </div>
                    <div class="finder-item">
                        <i class="fas fa-desktop"></i>
                        <span>Desktop</span>
                    </div>
                    <div class="finder-item">
                        <i class="fas fa-file"></i>
                        <span>Documents</span>
                    </div>
                    <div class="finder-item">
                        <i class="fas fa-download"></i>
                        <span>Downloads</span>
                    </div>
                </div>
                <div class="finder-section">
                    <div class="finder-section-title">iCloud</div>
                    <div class="finder-item">
                        <i class="fas fa-cloud"></i>
                        <span>iCloud Drive</span>
                    </div>
                    <div class="finder-item">
                        <i class="fas fa-share-alt"></i>
                        <span>Shared</span>
                    </div>
                </div>
            </div>
            <div class="finder-content-area">
                <div class="finder-toolbar">
                    <div class="finder-btn">Back</div>
                    <div class="finder-btn">Forward</div>
                    <div class="finder-btn">View</div>
                    <div class="finder-btn">Sort By</div>
                </div>
                <div class="finder-files">
                    ${Array.from({length: 12}, (_, i) => ` <
        div class = "finder-file" >
        <
        i class = "fas fa-file${i % 3 === 0 ? '-pdf' : i % 3 === 1 ? '-image' : ''}" > < /i> <
        div > File $ { i + 1 } < /div> <
        /div>
    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Generate Safari content
function generateSafariContent(container) {
    container.innerHTML = `
        <div class="safari-url-bar">
            <div class="finder-btn"><i class="fas fa-chevron-left"></i></div>
            <div class="finder-btn"><i class="fas fa-chevron-right"></i></div>
            <div class="finder-btn"><i class="fas fa-redo"></i></div>
            <input type="text" class="safari-url-input" value="https://www.apple.com" placeholder="Search or enter website name">
            <button class="safari-go-btn">Go</button>
        </div>
        <div class="safari-content-frame">
            <div style="padding: 40px; text-align: center;">
                <i class="fas fa-compass" style="font-size: 60px; color: #007AFF; margin-bottom: 20px;"></i>
                <h2>Safari Browser</h2>
                <p>This is a simulated browser. Enter a URL above to navigate.</p>
                <p>Try: apple.com, google.com, github.com</p>
            </div>
        </div>
    `;

    // Add event listener for go button
    container.querySelector('.safari-go-btn').addEventListener('click', () => {
        const urlInput = container.querySelector('.safari-url-input');
        alert(`Navigating to: ${urlInput.value}\n\nNote: This is a simulation. Real navigation is not implemented.`);
    });

    container.querySelector('.safari-url-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const urlInput = container.querySelector('.safari-url-input');
            alert(`Navigating to: ${urlInput.value}\n\nNote: This is a simulation. Real navigation is not implemented.`);
        }
    });
}

// Generate Notes content
function generateNotesContent(container) {
    container.innerHTML = `
        <div class="notes-toolbar">
            <div style="display: flex; gap: 10px;">
                <div class="finder-btn">New Note</div>
                <div class="finder-btn">Delete</div>
            </div>
            <div style="display: flex; gap: 10px;">
                <div class="finder-btn"><i class="fas fa-th-large"></i></div>
                <div class="finder-btn"><i class="fas fa-list"></i></div>
            </div>
        </div>
        <div class="notes-container">
            <div class="notes-list">
                ${state.notes.length > 0 ? 
                    state.notes.map((note, i) => `
                        <div class="note-item ${i === 0 ? 'active' : ''}" data-note-index="${i}">
                            <div class="note-title">${note.title || 'Untitled'}</div>
                            <div class="note-preview">${note.content ? note.content.substring(0, 50) + '...' : 'Empty note'}</div>
                        </div>
                    `).join('') : 
                    '<div style="padding: 20px; text-align: center; color: rgba(0,0,0,0.5);">No notes yet</div>'
                }
            </div>
            <div class="notes-editor">
                <input type="text" id="note-title-input" placeholder="Note Title" value="${state.notes[0] ? state.notes[0].title : ''}">
                <textarea id="note-content-textarea" placeholder="Start typing...">${state.notes[0] ? state.notes[0].content : ''}</textarea>
            </div>
        </div>
    `;
    
    // Add event listeners for notes
    const noteItems = container.querySelectorAll('.note-item');
    noteItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all notes
            noteItems.forEach(note => note.classList.remove('active'));
            // Add active class to clicked note
            item.classList.add('active');
            
            // Load note content
            const noteIndex = parseInt(item.getAttribute('data-note-index'));
            const note = state.notes[noteIndex];
            if (note) {
                container.querySelector('#note-title-input').value = note.title || '';
                container.querySelector('#note-content-textarea').value = note.content || '';
            }
        });
    });
    
    // Save note on input
    const titleInput = container.querySelector('#note-title-input');
    const contentTextarea = container.querySelector('#note-content-textarea');
    
    let saveTimeout;
    function saveNote() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            const activeNoteItem = container.querySelector('.note-item.active');
            if (!activeNoteItem) return;
            
            const noteIndex = parseInt(activeNoteItem.getAttribute('data-note-index'));
            const note = state.notes[noteIndex];
            
            if (note) {
                note.title = titleInput.value;
                note.content = contentTextarea.value;
                
                // Update note preview
                const notePreview = activeNoteItem.querySelector('.note-preview');
                notePreview.textContent = note.content ? note.content.substring(0, 50) + '...' : 'Empty note';
                
                activeNoteItem.querySelector('.note-title').textContent = note.title || 'Untitled';
                
                // Save to localStorage
                localStorage.setItem('macos-notes', JSON.stringify(state.notes));
            }
        }, 500);
    }
    
    titleInput.addEventListener('input', saveNote);
    contentTextarea.addEventListener('input', saveNote);
    
    // New note button
    container.querySelector('.finder-btn').addEventListener('click', () => {
        const newNote = {
            title: 'Untitled Note',
            content: '',
            date: new Date().toLocaleDateString()
        };
        
        state.notes.unshift(newNote);
        generateNotesContent(container);
        localStorage.setItem('macos-notes', JSON.stringify(state.notes));
    });
}

// Generate Terminal content
function generateTerminalContent(container) {
    container.innerHTML = `
        <div class="terminal-output" id="terminal-output">
            <div class="terminal-line">Last login: ${new Date().toLocaleString()} on ttys001</div>
            <div class="terminal-line">macOS Big Sur Simulation Terminal v1.0</div>
            <div class="terminal-line">Type 'help' for available commands</div>
        </div>
        <div class="terminal-input-line">
            <div class="terminal-prompt">$</div>
            <input type="text" id="terminal-input" autocomplete="off">
        </div>
    `;
    
    const outputEl = container.querySelector('#terminal-output');
    const inputEl = container.querySelector('#terminal-input');
    
    // Add initial command to history
    state.terminalHistory.push('');
    state.terminalHistoryIndex = state.terminalHistory.length - 1;
    
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const command = inputEl.value.trim();
            
            // Add to history
            if (command) {
                state.terminalHistory[state.terminalHistory.length - 1] = command;
                state.terminalHistory.push('');
                state.terminalHistoryIndex = state.terminalHistory.length - 1;
            }
            
            // Execute command
            executeCommand(command, outputEl);
            
            // Clear input
            inputEl.value = '';
        } else if (e.key === 'ArrowUp') {
            // Navigate history up
            e.preventDefault();
            if (state.terminalHistoryIndex > 0) {
                state.terminalHistoryIndex--;
                inputEl.value = state.terminalHistory[state.terminalHistoryIndex];
            }
        } else if (e.key === 'ArrowDown') {
            // Navigate history down
            e.preventDefault();
            if (state.terminalHistoryIndex < state.terminalHistory.length - 1) {
                state.terminalHistoryIndex++;
                inputEl.value = state.terminalHistory[state.terminalHistoryIndex];
            }
        }
    });
    
    // Focus input
    setTimeout(() => inputEl.focus(), 100);
}

// Execute terminal command
function executeCommand(command, outputEl) {
    // Add command to output
    const commandLine = document.createElement('div');
    commandLine.className = 'terminal-line';
    commandLine.innerHTML = `<span class="terminal-prompt">$</span> ${command}`;
    outputEl.appendChild(commandLine);
    
    // Process command
    const response = document.createElement('div');
    response.className = 'terminal-line';
    
    const cmd = command.toLowerCase().split(' ')[0];
    const args = command.split(' ').slice(1);
    
    switch(cmd) {
        case 'help':
            response.innerHTML = `
                Available commands:<br>
                - help: Show this help message<br>
                - ls: List files<br>
                - date: Show current date and time<br>
                - echo [text]: Print text<br>
                - clear: Clear terminal<br>
                - pwd: Print working directory<br>
                - whoami: Show current user<br>
            `;
            break;
        case 'ls':
            response.textContent = 'Applications Desktop Documents Downloads';
            break;
        case 'date':
            response.textContent = new Date().toString();
            break;
        case 'echo':
            response.textContent = args.join(' ');
            break;
        case 'clear':
            outputEl.innerHTML = '';
            return;
        case 'pwd':
            response.textContent = '/Users/macos-user';
            break;
        case 'whoami':
            response.textContent = 'macos-user';
            break;
        case '':
            response.textContent = '';
            break;
        default:
            response.textContent = `Command not found: ${cmd}. Type 'help' for available commands.`;
    }
    
    outputEl.appendChild(response);
    outputEl.scrollTop = outputEl.scrollHeight;
}

// Generate Calculator content
function generateCalculatorContent(container) {
    container.innerHTML = `
        <div class="calculator-display" id="calc-display">0</div>
        <div class="calculator-buttons">
            <button class="calc-btn function">AC</button>
            <button class="calc-btn function">+/-</button>
            <button class="calc-btn function">%</button>
            <button class="calc-btn operator">÷</button>
            
            <button class="calc-btn number">7</button>
            <button class="calc-btn number">8</button>
            <button class="calc-btn number">9</button>
            <button class="calc-btn operator">×</button>
            
            <button class="calc-btn number">4</button>
            <button class="calc-btn number">5</button>
            <button class="calc-btn number">6</button>
            <button class="calc-btn operator">-</button>
            
            <button class="calc-btn number">1</button>
            <button class="calc-btn number">2</button>
            <button class="calc-btn number">3</button>
            <button class="calc-btn operator">+</button>
            
            <button class="calc-btn number zero">0</button>
            <button class="calc-btn dot">.</button>
            <button class="calc-btn operator">=</button>
        </div>
    `;
    
    const display = container.querySelector('#calc-display');
    display.textContent = state.calculatorValue;
    
    // Calculator logic
    let currentValue = '0';
    let previousValue = null;
    let operation = null;
    let resetDisplay = false;
    
    function updateDisplay() {
        display.textContent = currentValue;
    }
    
    function inputDigit(digit) {
        if (resetDisplay) {
            currentValue = digit;
            resetDisplay = false;
        } else {
            currentValue = currentValue === '0' ? digit : currentValue + digit;
        }
        updateDisplay();
    }
    
    function inputDecimal() {
        if (resetDisplay) {
            currentValue = '0.';
            resetDisplay = false;
        } else if (!currentValue.includes('.')) {
            currentValue += '.';
        }
        updateDisplay();
    }
    
    function handleOperator(nextOperation) {
        const inputValue = parseFloat(currentValue);
        
        if (previousValue === null) {
            previousValue = inputValue;
        } else if (operation) {
            const result = calculate(previousValue, inputValue, operation);
            currentValue = `${parseFloat(result.toFixed(7))}`;
            previousValue = result;
            updateDisplay();
        }
        
        resetDisplay = true;
        operation = nextOperation;
    }
    
    function calculate(first, second, op) {
        switch(op) {
            case '+': return first + second;
            case '-': return first - second;
            case '×': return first * second;
            case '÷': return first / second;
            case '%': return first % second;
            default: return second;
        }
    }
    
    function resetCalculator() {
        currentValue = '0';
        previousValue = null;
        operation = null;
        resetDisplay = false;
        updateDisplay();
    }
    
    function toggleSign() {
        currentValue = (parseFloat(currentValue) * -1).toString();
        updateDisplay();
    }
    
    // Add event listeners to buttons
    container.querySelectorAll('.calc-btn').forEach(button => {
        button.addEventListener('click', () => {
            const text = button.textContent;
            
            if (button.classList.contains('number')) {
                inputDigit(text);
            } else if (button.classList.contains('dot')) {
                inputDecimal();
            } else if (button.classList.contains('operator')) {
                if (text === '=') {
                    if (operation && previousValue !== null) {
                        handleOperator(null);
                        previousValue = null;
                        operation = null;
                    }
                } else {
                    handleOperator(text);
                }
            } else if (button.classList.contains('function')) {
                if (text === 'AC') {
                    resetCalculator();
                } else if (text === '+/-') {
                    toggleSign();
                } else if (text === '%') {
                    currentValue = (parseFloat(currentValue) / 100).toString();
                    updateDisplay();
                }
            }
        });
    });
}

// Generate Settings content
function generateSettingsContent(container) {
    container.innerHTML = `
        <div class="settings-content">
            <div class="settings-sidebar">
                <div class="settings-category active">Desktop & Screensaver</div>
                <div class="settings-category">Appearance</div>
                <div class="settings-category">Dock & Menu Bar</div>
                <div class="settings-category">Security & Privacy</div>
                <div class="settings-category">Notifications</div>
                <div class="settings-category">Users & Groups</div>
            </div>
            <div class="settings-detail">
                <div class="settings-section">
                    <div class="settings-section-title">Desktop & Screensaver</div>
                    <div class="settings-option">
                        <div>Change Wallpaper</div>
                        <button class="finder-btn" id="change-wallpaper-btn">Change</button>
                    </div>
                    <div class="settings-option">
                        <div>Dark Mode</div>
                        <label class="toggle-switch">
                            <input type="checkbox" class="toggle-checkbox" ${state.darkMode ? 'checked' : ''}>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                </div>
                <div class="settings-section">
                    <div class="settings-section-title">Dock Settings</div>
                    <div class="settings-option">
                        <div>Dock Size</div>
                        <input type="range" min="30" max="80" value="50" class="slider" id="dock-size-slider">
                    </div>
                    <div class="settings-option">
                        <div>Magnification</div>
                        <label class="toggle-switch">
                            <input type="checkbox" class="toggle-checkbox" checked>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for settings
    container.querySelector('#change-wallpaper-btn').addEventListener('click', () => {
        alert('Wallpaper change simulation. In a real app, this would open a file picker.');
    });
    
    container.querySelector('.toggle-checkbox').addEventListener('change', (e) => {
        state.darkMode = e.target.checked;
        alert(`Dark mode ${state.darkMode ? 'enabled' : 'disabled'}.`);
    });
    
    container.querySelector('#dock-size-slider').addEventListener('input', (e) => {
        const size = e.target.value;
        const dockItems = dock.querySelector('.dock-items');
        dockItems.style.padding = `${size/10}px`;
    });
    
    // Settings category switching
    container.querySelectorAll('.settings-category').forEach(category => {
        category.addEventListener('click', () => {
            container.querySelectorAll('.settings-category').forEach(c => {
                c.classList.remove('active');
            });
            category.classList.add('active');
        });
    });
}

// Generate Music content
function generateMusicContent(container) {
    container.innerHTML = `
        <div class="music-player">
            <div class="music-sidebar">
                <div class="music-playlist">
                    <i class="fas fa-music"></i>
                    <span>Recently Added</span>
                </div>
                <div class="music-playlist">
                    <i class="fas fa-heart"></i>
                    <span>Favorites</span>
                </div>
                <div class="music-playlist">
                    <i class="fas fa-clock"></i>
                    <span>Recently Played</span>
                </div>
                <div class="music-playlist">
                    <i class="fas fa-list"></i>
                    <span>Playlists</span>
                </div>
            </div>
            <div class="music-main">
                <div class="music-now-playing">
                    <div class="music-album-art">
                        <i class="fas fa-music"></i>
                    </div>
                    <div class="music-info">
                        <div class="music-title">${state.songs[state.currentSong].title}</div>
                        <div class="music-artist">${state.songs[state.currentSong].artist}</div>
                        <div class="music-controls">
                            <div class="music-control-btn">
                                <i class="fas fa-step-backward"></i>
                            </div>
                            <div class="music-control-btn play" id="play-pause-btn">
                                <i class="fas fa-${state.isPlaying ? 'pause' : 'play'}"></i>
                            </div>
                            <div class="music-control-btn">
                                <i class="fas fa-step-forward"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="music-playlist-songs">
                    ${state.songs.map((song, i) => `
                        <div class="music-song ${i === state.currentSong ? 'active' : ''}" data-song-index="${i}">
                            <div class="music-song-number">${i + 1}</div>
                            <i class="fas fa-music"></i>
                            <div class="music-song-title">${song.title}</div>
                            <div class="music-song-duration">${song.duration}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    // Music player controls
    const playPauseBtn = container.querySelector('#play-pause-btn');
    
    playPauseBtn.addEventListener('click', () => {
        state.isPlaying = !state.isPlaying;
        playPauseBtn.innerHTML = `<i class="fas fa-${state.isPlaying ? 'pause' : 'play'}"></i>`;
    });
    
    // Song selection
    container.querySelectorAll('.music-song').forEach(song => {
        song.addEventListener('click', () => {
            const index = parseInt(song.getAttribute('data-song-index'));
            state.currentSong = index;
            
            // Update UI
            container.querySelectorAll('.music-song').forEach(s => {
                s.classList.remove('active');
            });
            song.classList.add('active');
            
            // Update now playing
            container.querySelector('.music-title').textContent = state.songs[index].title;
            container.querySelector('.music-artist').textContent = state.songs[index].artist;
            
            // Auto-play
            state.isPlaying = true;
            playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        });
    });
    
    // Previous/next buttons
    container.querySelectorAll('.music-control-btn').forEach(btn => {
        if (btn.querySelector('.fa-step-backward')) {
            btn.addEventListener('click', () => {
                state.currentSong = (state.currentSong - 1 + state.songs.length) % state.songs.length;
                generateMusicContent(container);
            });
        } else if (btn.querySelector('.fa-step-forward')) {
            btn.addEventListener('click', () => {
                state.currentSong = (state.currentSong + 1) % state.songs.length;
                generateMusicContent(container);
            });
        }
    });
}

// Generate Photos content
function generatePhotosContent(container) {
    container.innerHTML = `
        <div class="photos-grid">
            ${state.photos.map(photo => `
                <div class="photo-item">
                    <div class="photo-img">
                        <i class="fas fa-image"></i>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Generate Trash content
function generateTrashContent(container) {
    container.innerHTML = `
        <div class="trash-empty">
            <i class="fas fa-trash"></i>
            <div class="trash-empty-text">Trash is empty</div>
            <button class="empty-trash-btn">Empty Trash</button>
        </div>
    `;
    
    container.querySelector('.empty-trash-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to permanently erase all items in the Trash?')) {
            alert('Trash emptied (simulated).');
        }
    });
}

// Handle dock click
function handleDockClick(e) {
    const dockItem = e.target.closest('.dock-item');
    if (!dockItem || dockItem.classList.contains('separator')) return;
    
    const appName = dockItem.getAttribute('data-app');
    
    if (appName) {
        // Check if app is already open
        if (state.apps[appName].isOpen) {
            const windowEl = document.querySelector(`.window[data-app="${appName}"]`);
            if (windowEl) {
                if (state.apps[appName].isMinimized) {
                    // Restore window
                    windowEl.classList.remove('minimized');
                    state.apps[appName].isMinimized = false;
                    windowEl.style.zIndex = getHighestZIndex() + 1;
                } else {
                    // Minimize window
                    windowEl.classList.add('minimized');
                    state.apps[appName].isMinimized = true;
                }
                state.activeApp = appName;
                updateDockIndicators();
            }
        } else {
            // Open app
            openApp(appName);
        }
    }
}

// Handle window events (close, minimize, maximize)
function handleWindowEvent(e) {
    const windowEl = e.target.closest('.window');
    if (!windowEl) return;
    
    const appName = windowEl.getAttribute('data-app');
    
    // Handle close button
    if (e.target.classList.contains('close')) {
        closeApp(appName);
        return;
    }
    
    // Handle minimize button
    if (e.target.classList.contains('minimize')) {
        windowEl.classList.add('minimized');
        state.apps[appName].isMinimized = true;
        updateDockIndicators();
        return;
    }
    
    // Handle maximize button
    if (e.target.classList.contains('maximize')) {
        toggleMaximizeWindow(windowEl);
        return;
    }
    
    // Window click - bring to front
    if (e.target.closest('.window-header') || e.target.closest('.window-content')) {
        bringWindowToFront(windowEl);
        state.activeApp = appName;
        updateDockIndicators();
    }
}

// Start window drag
function startWindowDrag(e) {
    const windowEl = e.target.closest('.window');
    if (!windowEl || !e.target.closest('.window-header')) return;
    
    e.preventDefault();
    
    const appName = windowEl.getAttribute('data-app');
    state.activeApp = appName;
    updateDockIndicators();
    
    // Bring window to front
    bringWindowToFront(windowEl);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = parseInt(windowEl.style.left) || 50;
    const startTop = parseInt(windowEl.style.top) || 50;
    
    function doDrag(e) {
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        windowEl.style.left = `${startLeft + deltaX}px`;
        windowEl.style.top = `${startTop + deltaY}px`;
    }
    
    function stopDrag() {
        document.removeEventListener('mousemove', doDrag);
        document.removeEventListener('mouseup', stopDrag);
    }
    
    document.addEventListener('mousemove', doDrag);
    document.addEventListener('mouseup', stopDrag);
}

// Bring window to front
function bringWindowToFront(windowEl) {
    // Set z-index higher than all other windows
    const currentZIndex = parseInt(windowEl.style.zIndex) || 100;
    const highestZIndex = getHighestZIndex();
    
    if (currentZIndex <= highestZIndex) {
        windowEl.style.zIndex = highestZIndex + 1;
    }
    
    // Update active app
    const appName = windowEl.getAttribute('data-app');
    state.activeApp = appName;
}

// Get highest z-index among windows
function getHighestZIndex() {
    const windows = document.querySelectorAll('.window');
    let maxZ = 100;
    
    windows.forEach(window => {
        const zIndex = parseInt(window.style.zIndex) || 100;
        if (zIndex > maxZ) maxZ = zIndex;
    });
    
    return maxZ;
}

// Close app
function closeApp(appName) {
    const app = state.apps[appName];
    if (!app || !app.isOpen) return;
    
    const windowEl = document.querySelector(`.window[data-app="${appName}"]`);
    if (windowEl) {
        // Animate window closing
        windowEl.classList.remove('active');
        
        setTimeout(() => {
            windowEl.remove();
            
            // Update app state
            app.isOpen = false;
            app.isMinimized = false;
            app.windowId = null;
            
            // Remove from open apps
            const index = state.openApps.indexOf(appName);
            if (index > -1) state.openApps.splice(index, 1);
            
            // Update active app
            if (state.activeApp === appName) {
                state.activeApp = state.openApps.length > 0 ? state.openApps[state.openApps.length - 1] : null;
            }
            
            // Update dock indicators
            updateDockIndicators();
        }, 300);
    }
}

// Toggle window maximize
function toggleMaximizeWindow(windowEl) {
    if (windowEl.classList.contains('maximized')) {
        // Restore
        windowEl.classList.remove('maximized');
        windowEl.style.width = '';
        windowEl.style.height = '';
        windowEl.style.left = '';
        windowEl.style.top = '';
    } else {
        // Maximize
        windowEl.classList.add('maximized');
        windowEl.style.width = 'calc(100% - 40px)';
        windowEl.style.height = 'calc(100% - 80px)';
        windowEl.style.left = '20px';
        windowEl.style.top = '40px';
        windowEl.style.zIndex = getHighestZIndex() + 1;
    }
}

// Update dock indicators
function updateDockIndicators() {
    document.querySelectorAll('.dock-item').forEach(item => {
        const appName = item.getAttribute('data-app');
        if (!appName) return;
        
        const app = state.apps[appName];
        if (app && app.isOpen) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Bounce dock icon
function bounceDockIcon(appName) {
    const dockItem = document.querySelector(`.dock-item[data-app="${appName}"]`);
    if (dockItem) {
        dockItem.style.animation = 'none';
        setTimeout(() => {
            dockItem.style.animation = 'bounce 0.5s ease 2';
        }, 10);
    }
}

// Load notes from localStorage
function loadNotes() {
    if (state.notes.length === 0) {
        // Create some sample notes
        state.notes = [
            {
                title: 'Welcome to Notes',
                content: 'This is a sample note. Your notes are saved in your browser\'s localStorage.',
                date: new Date().toLocaleDateString()
            },
            {
                title: 'Shopping List',
                content: '1. Milk\n2. Eggs\n3. Bread\n4. Coffee',
                date: new Date().toLocaleDateString()
            }
        ];
        localStorage.setItem('macos-notes', JSON.stringify(state.notes));
    }
}

// System functions
function restartSystem() {
    if (confirm('Are you sure you want to restart? All unsaved work will be lost.')) {
        // Show boot screen
        desktop.classList.add('hidden');
        lockScreen.classList.add('hidden');
        bootScreen.classList.remove('hidden');
        
        // Reset state
        state.isBooted = false;
        state.isLocked = true;
        state.isDesktopVisible = false;
        
        // Close all apps
        state.openApps.forEach(appName => {
            closeApp(appName);
        });
        
        // Restart boot sequence
        setTimeout(startBootSequence, 1000);
    }
}

function shutDownSystem() {
    if (confirm('Are you sure you want to shut down?')) {
        // Show shutdown screen (simulated)
        desktop.classList.add('hidden');
        lockScreen.classList.add('hidden');
        bootScreen.classList.remove('hidden');
        
        // Change boot screen to shutdown
        const logo = document.querySelector('.logo-icon');
        const loadingBar = document.querySelector('.loading-bar');
        
        if (logo && loadingBar) {
            loadingBar.style.display = 'none';
            
            // Simulate shutdown
            setTimeout(() => {
                logo.style.opacity = '0.5';
                setTimeout(() => {
                    logo.style.opacity = '0.2';
                    setTimeout(() => {
                        logo.style.opacity = '0';
                        setTimeout(() => {
                            alert('System shut down. Refresh the page to restart.');
                        }, 1000);
                    }, 500);
                }, 500);
            }, 1000);
        }
    }
}

function lockSystem() {
    desktop.classList.add('hidden');
    lockScreen.classList.remove('hidden');
    state.isLocked = true;
    state.isDesktopVisible = false;
}

function logOut() {
    if (confirm('Are you sure you want to log out?')) {
        // Close all apps
        state.openApps.forEach(appName => {
            closeApp(appName);
        });
        
        // Reset to lock screen
        desktop.classList.add('hidden');
        lockScreen.classList.remove('hidden');
        state.isLocked = true;
        state.isDesktopVisible = false;
        state.activeApp = null;
        
        // Clear password field
        passwordInput.value = '';
        
        // Update dock indicators
        updateDockIndicators();
    }
}

// Initialize the system when page loads
document.addEventListener('DOMContentLoaded', init);

// Add bounce animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes bounce {
        0%, 100% { transform: scale(1) translateY(0); }
        50% { transform: scale(1.1) translateY(-10px); }
    }
`;
document.head.appendChild(style);
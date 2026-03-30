document.addEventListener('DOMContentLoaded', () => {
    // Timer Variables
    let timer;
    let minutes = 25;
    let seconds = 0;
    let isRunning = false;
    let currentMode = 'pomodoro'; // pomodoro, shortBreak, longBreak
    let completedCycles = 0;

    // DOM Elements
    const timeDisplay = document.getElementById('time');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const modeButtons = document.querySelectorAll('.mode-btn');
    const cyclesDisplay = document.getElementById('cycles');

    // Task Elements
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');

    // Mode Durations (in minutes)
    const modes = {
        pomodoro: 25,
        shortBreak: 5,
        longBreak: 15
    };

    // Update Display Output
    function updateDisplay() {
        // Format to fixed 2 digits (e.g. 05 instead of 5)
        const minsFormatted = minutes.toString().padStart(2, '0');
        const secsFormatted = seconds.toString().padStart(2, '0');
        const text = `${minsFormatted}:${secsFormatted}`;
        
        timeDisplay.textContent = text;
        document.title = `${text} - ZenTimer`;
    }

    // Changing Timer Mode
    function switchMode(mode) {
        clearInterval(timer);
        isRunning = false;
        currentMode = mode;
        
        minutes = modes[mode];
        seconds = 0;
        
        updateDisplay();
        toggleControlButtons(false);
        updateActiveButtonStyle(mode);
        changeTheme(mode);
    }

    // Toggle active state for mode buttons
    function updateActiveButtonStyle(mode) {
        modeButtons.forEach(btn => {
            btn.classList.remove('active');
            if(btn.dataset.mode === mode) {
                btn.classList.add('active');
            }
        });
    }

    // Modify theme based on mode (Optional extra delight)
    function changeTheme(mode) {
        const root = document.documentElement;
        if(mode === 'pomodoro') {
            root.style.setProperty('--bg-gradient', 'linear-gradient(135deg, #FFB7B2, #E2F0CB)');
            root.style.setProperty('--accent', '#FF9AA2');
            root.style.setProperty('--accent-hover', '#ff858f');
        } else if(mode === 'shortBreak') {
            root.style.setProperty('--bg-gradient', 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)');
            root.style.setProperty('--accent', '#74ebd5');
            root.style.setProperty('--accent-hover', '#5ccfc2');
        } else if(mode === 'longBreak') {
            root.style.setProperty('--bg-gradient', 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)');
            root.style.setProperty('--accent', '#b5a1e5');
            root.style.setProperty('--accent-hover', '#9a81db');
        }
    }

    // Control Visibility of Play/Pause
    function toggleControlButtons(playing) {
        if(playing) {
            startBtn.classList.add('hidden');
            pauseBtn.classList.remove('hidden');
        } else {
            startBtn.classList.remove('hidden');
            pauseBtn.classList.add('hidden');
        }
    }

    // Run the countdown
    function startTimer() {
        if(isRunning) return;
        isRunning = true;
        toggleControlButtons(true);

        timer = setInterval(() => {
            if(seconds === 0) {
                if(minutes === 0) {
                    clearInterval(timer);
                    isRunning = false;
                    handleTimerCompletion();
                    return;
                }
                minutes--;
                seconds = 59;
            } else {
                seconds--;
            }
            updateDisplay();
        }, 1000);
    }

    // Pause timer
    function pauseTimer() {
        clearInterval(timer);
        isRunning = false;
        toggleControlButtons(false);
    }

    // Reset timer
    function resetTimer() {
        switchMode(currentMode); // Re-initializes current mode
    }

    // Logic when time hits 00:00
    function handleTimerCompletion() {
        toggleControlButtons(false);
        
        // Add a nice visual indication 
        // e.g., Notification or a subtle wobble
        timeDisplay.style.transform = "scale(1.1)";
        setTimeout(() => timeDisplay.style.transform = "scale(1)", 400);

        if(currentMode === 'pomodoro') {
            completedCycles++;
            cyclesDisplay.textContent = completedCycles;
            
            // Auto decide to go to short break or long break
            if(completedCycles % 4 === 0) {
                switchMode('longBreak');
            } else {
                switchMode('shortBreak');
            }
        } else {
            // After break, back to pomodoro
            switchMode('pomodoro');
        }
    }

    // UI Event Listeners : Timer Control
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    // UI Event Listeners : Mode Switches
    modeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.target.dataset.mode;
            switchMode(mode);
        });
    });

    // -------- TASKS LOGIC --------- //

    function addTask() {
        const text = taskInput.value.trim();
        if(text === '') return;

        const li = document.createElement('li');
        li.className = 'task-item';
        
        li.innerHTML = `
            <span class="task-text">${text}</span>
            <div class="task-actions">
                <button class="check-btn" title="Complete task"><i class="fa-solid fa-check"></i></button>
                <button class="del-btn" title="Delete task"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;

        taskList.appendChild(li);
        taskInput.value = '';

        // Add event listeners to new buttons
        const checkBtn = li.querySelector('.check-btn');
        const delBtn = li.querySelector('.del-btn');

        checkBtn.addEventListener('click', () => {
            li.classList.toggle('completed');
        });

        delBtn.addEventListener('click', () => {
             // Animate out
             li.style.animation = 'slideIn 0.3s ease reverse forwards';
             setTimeout(() => li.remove(), 300);
        });
    }

    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
            addTask();
        }
    });

    // Initialize display on load
    updateDisplay();
});

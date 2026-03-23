// FR HUB UI Controller - WebLLM Local Edition

document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const newChat = document.getElementById('newChat');
    const exampleBtns = document.querySelectorAll('.example-btn');

    // Auto-resize
    userInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 200) + 'px';
    });

    // Send message
    function sendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        if (!window.frHubEngine) {
            alert('Please wait for the AI model to finish loading.');
            return;
        }

        frHubAPI.generateScript(text);
        userInput.value = '';
        userInput.style.height = 'auto';
    }

    sendBtn.addEventListener('click', sendMessage);

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // New Chat
    newChat.addEventListener('click', () => {
        frHub.clearHistory();
        document.getElementById('chatOutput').innerHTML = `
            <div class="welcome-message">
                <h2 style="color: #00ff88;">FR HUB v3.0 - LOCAL</h2>
                <p style="color: #00ff88;">⚡ 100% Client-Side AI</p>
                <p>Runs in your browser. No data leaves your device.</p>
                <p style="color: #888; font-size: 0.9rem; margin-top: 10px;">
                    Model: <span id="currentModel">Loaded</span>
                </p>
                <div class="examples">
                    <button class="example-btn" style="border-color: #00ff88; color: #00ff88;">"Fly hack for Roblox"</button>
                    <button class="example-btn" style="border-color: #00ff88; color: #00ff88;">"Speed exploit script"</button>
                    <button class="example-btn" style="border-color: #00ff88; color: #00ff88;">"ESP aimbot"</button>
                    <button class="example-btn" style="border-color: #00ff88; color: #00ff88;">"Admin commands"</button>
                </div>
            </div>
        `;
        document.getElementById('chatHistory').innerHTML = '';

        // Re-attach listeners
        document.querySelectorAll('.example-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                userInput.value = btn.textContent.replace(/"/g, '');
                userInput.focus();
            });
        });
    });

    // Examples
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            userInput.value = btn.textContent.replace(/"/g, '');
            userInput.focus();
        });
    });

    console.log('%cFR HUB UI Loaded - WebLLM Edition', 'color: #00ff88;');
});

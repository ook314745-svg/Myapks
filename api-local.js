// FR HUB API Interface - WebLLM Local Edition
// No server. No API keys. Runs entirely in browser.

class FRHubAPI {
    constructor() {
        this.isProcessing = false;
        this.engine = null;
    }

    async generateScript(userInput) {
        if (this.isProcessing) return;

        // Check if engine is loaded
        if (!window.frHubEngine) {
            alert('Model not loaded yet. Please wait for download to complete.');
            return;
        }

        this.isProcessing = true;
        this.showLoading(true);

        try {
            // Prepare messages with system prompt
            const messages = [
                { role: 'system', content: frHub.systemPrompt },
                ...frHub.conversationHistory,
                { role: 'user', content: userInput }
            ];

            // Generate response using local model
            const response = await window.frHubEngine.chat.completions.create({
                messages: messages,
                temperature: 0.8,
                max_tokens: 2048,
                stream: true
            });

            // Handle streaming response
            let fullResponse = '';

            for await (const chunk of response) {
                const content = chunk.choices[0]?.delta?.content || '';
                fullResponse += content;

                // Update UI in real-time (optional, can optimize)
                if (chunk.choices[0]?.finish_reason === null) {
                    // Still streaming
                }
            }

            // Update history
            frHub.addToHistory('user', userInput);
            frHub.addToHistory('assistant', fullResponse);

            // Display messages
            this.addMessageToUI('user', userInput);
            this.addMessageToUI('assistant', fullResponse);

            // Update token count (approximate)
            document.getElementById('tokenCount').textContent = 'Local Processing';

        } catch (error) {
            console.error('FR HUB Error:', error);
            this.addMessageToUI('assistant', `**Error:** ${error.message}\n\nTry reloading the model.`);
        } finally {
            this.isProcessing = false;
            this.showLoading(false);
        }
    }

    addMessageToUI(role, content) {
        const chatOutput = document.getElementById('chatOutput');

        // Remove welcome if exists
        const welcome = chatOutput.querySelector('.welcome-message');
        if (welcome) welcome.remove();

        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${role}`;

        const header = document.createElement('div');
        header.className = 'message-header';
        header.innerHTML = role === 'user' ? 
            '<span>➤</span> <span>You</span>' : 
            '<span>◈</span> <span>FR HUB (Local)</span>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = this.processContent(content);

        messageDiv.appendChild(header);
        messageDiv.appendChild(contentDiv);
        chatOutput.appendChild(messageDiv);

        // Auto scroll
        chatOutput.scrollTop = chatOutput.scrollHeight;

        // Add to sidebar
        if (role === 'user') {
            this.addToSidebar(content);
        }
    }

    processContent(content) {
        let processed = content.replace(/</g, '&lt;').replace(/>/g, '&gt;');

        // Code blocks
        processed = processed.replace(
            /```(\w+)?\n([\s\S]*?)```/g,
            (match, lang, code) => {
                const language = lang || 'lua';
                return `<div class="code-block">
                    <div class="code-header">
                        <span>${language.toUpperCase()}</span>
                        <button class="copy-btn" onclick="copyCode(this)">Copy</button>
                    </div>
                    <code>${code.trim()}</code>
                </div>`;
            }
        );

        // Inline code
        processed = processed.replace(
            /`([^`]+)`/g,
            '<code style="background: #2d2d2d; padding: 2px 6px; border-radius: 3px; font-size: 0.9em;">$1</code>'
        );

        // Bold
        processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

        // Newlines
        processed = processed.replace(/\n/g, '<br>');

        return processed;
    }

    addToSidebar(text) {
        const history = document.getElementById('chatHistory');
        const item = document.createElement('div');
        item.className = 'history-item';
        item.textContent = text.length > 30 ? text.substring(0, 30) + '...' : text;
        item.onclick = () => {
            document.getElementById('userInput').value = text;
        };
        history.insertBefore(item, history.firstChild);
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }
}

// Copy function
function copyCode(btn) {
    const code = btn.parentElement.nextElementSibling.textContent;
    navigator.clipboard.writeText(code).then(() => {
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = 'Copy', 2000);
    });
}

// Initialize
const frHubAPI = new FRHubAPI();

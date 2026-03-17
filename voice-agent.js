// Voice Agent for Job Application Form
class VoiceAgent {
    constructor() {
        this.isListening = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.conversationHistory = [];
        this.recognition = null;
        this.setupSpeechRecognition();
        this.micButton = document.getElementById('micButton');
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.transcriptBox = document.getElementById('transcriptBox');
        this.currentAudio = null;
        
        // Form field mapping for natural language
        this.fieldMap = {
            'firstName': ['first name', 'first', 'name'],
            'lastName': ['last name', 'surname', 'family name'],
            'email': ['email', 'email address', 'email account'],
            'phone': ['phone', 'phone number', 'contact number', 'mobile'],
            'position': ['position', 'job', 'role', 'applying for'],
            'experience': ['experience', 'years of experience', 'how many years'],
            'education': ['education', 'degree', 'education level'],
            'summary': ['summary', 'about yourself', 'professional summary', 'biography'],
            'availability': ['available', 'when can you start', 'start date', 'availability']
        };

        this.setupEventListeners();
        this.initializeConversation();
    }

    setupSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            alert('Speech Recognition not supported in this browser. Please use Chrome, Edge, or Safari.');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.language = 'en-US';

        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateStatus('listening');
        };

        this.recognition.onresult = (event) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            
            if (event.isFinal) {
                this.handleUserInput(transcript);
            }
        };

        this.recognition.onerror = (event) => {
            this.updateStatus('ready');
            this.isListening = false;
            if (event.error !== 'no-speech') {
                console.error('Speech recognition error:', event.error);
            }
        };

        this.recognition.onend = () => {
            this.isListening = false;
            if (!this.isProcessing && !this.isSpeaking) {
                this.updateStatus('ready');
            }
        };
    }

    setupEventListeners() {
        this.micButton.addEventListener('click', () => {
            if (this.isListening) {
                this.stopListening();
            } else {
                this.startListening();
            }
        });
    }

    startListening() {
        if (this.isSpeaking) {
            if (this.currentAudio) {
                this.currentAudio.pause();
                this.currentAudio = null;
            }
            this.isSpeaking = false;
        }

        this.micButton.classList.add('recording');
        this.recognition.start();
    }

    stopListening() {
        this.recognition.stop();
        this.micButton.classList.remove('recording');
    }

    updateStatus(status) {
        const dot = this.statusDot;
        const text = this.statusText;
        
        dot.classList.remove('listening', 'processing', 'speaking');
        
        switch(status) {
            case 'listening':
                dot.classList.add('listening');
                text.textContent = 'Listening...';
                this.micButton.classList.add('recording');
                break;
            case 'processing':
                this.isProcessing = true;
                dot.classList.add('processing');
                text.textContent = 'Processing...';
                this.micButton.classList.remove('recording');
                break;
            case 'speaking':
                this.isSpeaking = true;
                dot.classList.add('speaking');
                text.textContent = 'Speaking...';
                break;
            case 'ready':
            default:
                this.isProcessing = false;
                this.isSpeaking = false;
                text.textContent = 'Ready';
                this.micButton.classList.remove('recording');
        }
    }

    async initializeConversation() {
        const greeting = "Hello! I'm your AI assistant for this job application form. I'll help you fill it out with a natural conversation. Let me start with some basic information. What is your first name?";
        
        this.conversationHistory.push({
            role: 'agent',
            content: greeting
        });

        this.addTranscript('Agent', greeting);
        
        // Speak the greeting after a short delay
        setTimeout(() => {
            this.speakResponse(greeting);
        }, 500);
    }

    async handleUserInput(userInput) {
        if (!userInput.trim()) {
            return;
        }

        this.addTranscript('You', userInput);
        this.conversationHistory.push({
            role: 'user',
            content: userInput
        });

        this.updateStatus('processing');

        try {
            // Get the form DOM and current state
            const formDOM = this.extractFormStructure();
            const formState = this.extractFormState();

            // Send to LLM
            const agentResponse = await this.getLLMResponse(userInput, formDOM, formState);
            
            // Extract and fill fields if mentioned in response
            this.extractAndFillFields(userInput, agentResponse);

            // Add response to history and display
            this.conversationHistory.push({
                role: 'agent',
                content: agentResponse
            });

            this.addTranscript('Agent', agentResponse);

            this.updateStatus('speaking');
            await this.speakResponse(agentResponse);
            
            this.updateStatus('ready');
        } catch (error) {
            console.error('Error:', error);
            const errorMessage = "I'm sorry, I encountered an error. Could you please repeat that?";
            this.addTranscript('Agent', errorMessage);
            await this.speakResponse(errorMessage);
            this.updateStatus('ready');
        }
    }

    extractFormStructure() {
        const form = document.getElementById('applicationForm');
        const fields = [];

        form.querySelectorAll('input, select, textarea').forEach(element => {
            const label = document.querySelector(`label[for="${element.id}"]`);
            const labelText = label ? label.textContent.replace('*', '').trim() : element.id;
            
            fields.push({
                id: element.id,
                type: element.type || element.tagName.toLowerCase(),
                label: labelText,
                name: element.name,
                required: element.hasAttribute('required'),
                options: element.tagName === 'SELECT' 
                    ? Array.from(element.options).map(o => o.value).filter(v => v)
                    : null
            });
        });

        return fields;
    }

    extractFormState() {
        const form = document.getElementById('applicationForm');
        const state = {};

        form.querySelectorAll('input, select, textarea').forEach(element => {
            if (element.value) {
                state[element.id] = element.value;
            }
        });

        return state;
    }

    async getLLMResponse(userInput, formDOM, formState) {
        // Option 1: Use OpenAI API (requires API key in environment)
        const apiKey = localStorage.getItem('openai_key');
        
        if (apiKey) {
            return await this.queryOpenAI(userInput, formDOM, formState, apiKey);
        } else {
            // Fallback: Use intelligent local processing
            return this.generateLocalResponse(userInput, formDOM, formState);
        }
    }

    async queryOpenAI(userInput, formDOM, formState, apiKey) {
        const systemPrompt = `You are a helpful AI assistant filling out a job application form. 
You have access to the form structure and current state.

Form Fields Available:
${JSON.stringify(formDOM, null, 2)}

Current Form State:
${JSON.stringify(formState, null, 2)}

Your job is to:
1. Extract information from the user's responses
2. Ask clarifying questions if needed
3. Guide the user through the application process
4. Be conversational and friendly

When you identify information that should fill a field, mention it clearly in your response.
For example: "Great! I've noted your name as John Smith."`;

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...this.conversationHistory
                    ],
                    max_tokens: 150,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('OpenAI API error:', error);
            // Fall back to local processing
            return this.generateLocalResponse(userInput, formDOM, formState);
        }
    }

    generateLocalResponse(userInput, formDOM, formState) {
        const input = userInput.toLowerCase();
        const emptyField = this.findNextEmptyField(formState);

        // Intelligent response generation based on conversation flow
        if (!formState['firstName'] && (input.includes('my name') || input.includes('i am') || input.includes("i'm"))) {
            const nextField = formDOM.find(f => f.id === 'lastName');
            return "Thank you! Now, what is your last name?";
        }
        
        if (!formState['lastName'] && formState['firstName']) {
            return "Perfect! And your last name?";
        }

        if (!formState['email'] && (formState['firstName'] || formState['lastName'])) {
            return "Great! What is your email address?";
        }

        if (!formState['phone'] && formState['email']) {
            return "Excellent! Could you please provide your phone number?";
        }

        if (!formState['position'] && formState['phone']) {
            const positions = formDOM.find(f => f.id === 'position')?.options || [];
            const positionList = positions.join(', ');
            return `What position are you applying for? We have: ${positionList}`;
        }

        if (!formState['experience'] && formState['position']) {
            return "How many years of experience do you have in this field?";
        }

        if (!formState['education'] && formState['experience']) {
            return "What is your highest level of education?";
        }

        if (!formState['summary'] && formState['education']) {
            return "Could you tell me a bit about yourself and your professional background?";
        }

        if (!formState['availability'] && formState['summary']) {
            return "When would you be available to start if selected for this position?";
        }

        if (formState['firstName'] && formState['lastName'] && formState['email'] && 
            formState['phone'] && formState['position'] && formState['experience'] && 
            formState['education'] && formState['availability']) {
            return "Excellent! Your application form is now complete. Thank you for providing all the information. You can now submit your application.";
        }

        // Generic responses
        const genericResponses = [
            "I see. Let me process that information.",
            "Thank you for that detail.",
            "Got it! Let me continue with the next field.",
            "I've noted that information."
        ];

        return genericResponses[Math.floor(Math.random() * genericResponses.length)];
    }

    findNextEmptyField(formState) {
        const fieldOrder = ['firstName', 'lastName', 'email', 'phone', 'position', 'experience', 'education', 'summary', 'availability'];
        
        for (const fieldId of fieldOrder) {
            if (!formState[fieldId]) {
                return fieldId;
            }
        }
        
        return null;
    }

    extractAndFillFields(userInput, agentResponse) {
        const text = (userInput + ' ' + agentResponse).toLowerCase();

        // Patterns for extracting values
        const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]+)/);
        if (emailMatch) {
            this.fillField('email', emailMatch[1]);
        }

        const phoneMatch = text.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\+?\d{1,3}\s?\d{1,14})/);
        if (phoneMatch) {
            this.fillField('phone', phoneMatch[1]);
        }

        const expMatch = text.match(/(\d{1,2})\s*(years?|yrs?)\s*of\s*experience/i);
        if (expMatch) {
            this.fillField('experience', expMatch[1]);
        }

        // Extract names
        this.extractNameFromInput(userInput);

        // Extract other fields
        this.extractFieldValues(userInput);
    }

    extractNameFromInput(input) {
        const words = input.split(/\s+/);
        
        // Simple heuristic: if user says "my name is X Y", extract first and last
        const nameMatch = input.match(/(?:my name is|i'm|i am)\s+([a-zA-Z]+)(?:\s+([a-zA-Z]+))?/i);
        if (nameMatch) {
            if (nameMatch[1]) {
                this.fillField('firstName', nameMatch[1]);
            }
            if (nameMatch[2]) {
                this.fillField('lastName', nameMatch[2]);
            }
        }
    }

    extractFieldValues(input) {
        const lowerInput = input.toLowerCase();

        // Check for position keywords
        const positionMap = {
            'engineer': 'software-engineer',
            'manager': 'product-manager',
            'design': 'designer',
            'data': 'data-scientist',
            'marketing': 'marketing'
        };

        for (const [keyword, value] of Object.entries(positionMap)) {
            if (lowerInput.includes(keyword)) {
                this.fillField('position', value);
                break;
            }
        }

        // Check for education keywords
        const educationMap = {
            'high school': 'high-school',
            'bachelor': 'bachelors',
            'master': 'masters',
            'phd': 'phd'
        };

        for (const [keyword, value] of Object.entries(educationMap)) {
            if (lowerInput.includes(keyword)) {
                this.fillField('education', value);
                break;
            }
        }

        // Check for availability keywords
        const availabilityMap = {
            'immediate': 'immediate',
            'two weeks': 'two-weeks',
            'one month': 'one-month',
            'flexible': 'flexible'
        };

        for (const [keyword, value] of Object.entries(availabilityMap)) {
            if (lowerInput.includes(keyword)) {
                this.fillField('availability', value);
                break;
            }
        }

        // If extended text, might be summary
        if (input.length > 50 && !document.getElementById('summary').value) {
            this.fillField('summary', input);
        }
    }

    fillField(fieldId, value) {
        const field = document.getElementById(fieldId);
        if (field && !field.value) {
            field.value = value;
            field.classList.add('filled');
            field.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    async speakResponse(text) {
        try {
            // Clean up any previous audio
            if (this.currentAudio) {
                this.currentAudio.pause();
            }

            // Use Puter AI for speech synthesis
            const audio = await puter.ai.txt2speech(text, {
                provider: "elevenlabs",
                voice: "21m00Tcm4TlvDq8ikWAM", // Professional male voice
                model: "eleven_flash_v2_5"
            });

            this.currentAudio = audio;
            
            return new Promise((resolve) => {
                audio.onended = () => {
                    this.currentAudio = null;
                    resolve();
                };
                
                audio.play().catch(err => {
                    console.error('Audio playback error:', err);
                    resolve();
                });
            });
        } catch (error) {
            console.error('Text-to-speech error:', error);
            // Continue without audio if TTS fails
            await new Promise(resolve => setTimeout(resolve, 1000));
            return;
        }
    }

    addTranscript(speaker, message) {
        const div = document.createElement('div');
        
        if (speaker === 'You') {
            div.className = 'user';
            div.innerHTML = `<strong>You:</strong> ${escapeHtml(message)}`;
        } else {
            div.className = 'agent';
            div.innerHTML = `<strong>Agent:</strong> ${escapeHtml(message)}`;
        }

        this.transcriptBox.appendChild(div);
        this.transcriptBox.scrollTop = this.transcriptBox.scrollHeight;
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize the voice agent when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const agent = new VoiceAgent();

    // Optional: Add OpenAI API key setup
    // Uncomment to enable OpenAI integration
    /*
    const apiKeyInput = prompt('Enter your OpenAI API key (optional, or press Cancel to use local mode):');
    if (apiKeyInput) {
        localStorage.setItem('openai_key', apiKeyInput);
    }
    */
});

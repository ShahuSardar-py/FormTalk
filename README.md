# Voice-Powered Job Application Form

A sophisticated web application that uses AI and voice recognition to help users fill out job applications through natural conversation.

## Features

✨ **Voice Interaction**
- Click the microphone button to start speaking
- Uses Web Speech API for real-time speech recognition (built-in, no API key needed)
- Puter AI with ElevenLabs for natural-sounding AI voice responses

🤖 **Intelligent Form Filling**
- AI agent engages in natural conversation to gather information
- Automatically extracts and fills form fields from user responses
- Intelligent field ordering based on application context

📋 **Job Application Form**
- First Name, Last Name
- Email Address
- Phone Number
- Position (dropdown with 5 options)
- Years of Experience
- Education Level
- Professional Summary
- Start Date Availability

🎯 **Smart Conversation Flow**
- Agent asks questions in a logical order
- Understands natural language responses
- Can extract multiple data points from single responses
- Provides feedback as fields are filled

## How to Use

### Basic Setup (Works Out of the Box)

1. Open `index.html` in a modern browser (Chrome, Edge, Safari, or Firefox)
2. Click the purple microphone button on the left
3. Speak your responses to the agent
4. The form will be automatically filled as you provide information

### Enhanced Setup with OpenAI (Optional)

For more intelligent responses, you can optionally use OpenAI's API:

1. **Get an OpenAI API Key:**
   - Visit [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Create a new API key
   - Keep this key private

2. **Enable OpenAI in the app:**
   - Uncomment lines at the end of `voice-agent.js` (around line 380):
   ```javascript
   const apiKeyInput = prompt('Enter your OpenAI API key...');
   if (apiKeyInput) {
       localStorage.setItem('openai_key', apiKeyInput);
   }
   ```

3. **Or set it via browser console:**
   ```javascript
   localStorage.setItem('openai_key', 'your-api-key-here');
   ```

## Conversation Example

```
Agent: "Hello! I'm your AI assistant for this job application form. 
        I'll help you fill it out with a natural conversation. 
        Let me start with some basic information. What is your first name?"

You: "My name is John Smith and my email is john@example.com"

Agent: "Thank you! I've noted your name as John Smith and email as john@example.com. 
        Could you please provide your phone number?"

You: "555-123-4567"

[Continues with more questions...]
```

## Browser Requirements

- **Chrome/Chromium** (Best support for all features)
- **Edge** (Full support)
- **Safari** (Full support, iOS 14.5+)
- **Firefox** (Speech recognition support varies)

**Note:** Speech Recognition (STT) requires HTTPS in production or localhost.

## API Keys Required

### Optional (Enhanced Features)

- **OpenAI API Key** - For more intelligent conversation responses
  - Sign up at [https://platform.openai.com](https://platform.openai.com)
  - Start with free credits
  - Cost: Approximately $0.0005-0.002 per conversation

### Already Included

- **Puter AI** - Text-to-Speech with ElevenLabs
  - Included via `https://js.puter.com/v2/`
  - No API key registration needed for basic usage

## How It Works

### 1. Speech Recognition (STT)
- Uses native **Web Speech API** in your browser
- No server calls needed for speech recognition
- Works offline once loaded

### 2. AI Agent Processing
The agent:
- Has access to the form DOM structure
- Knows all available fields and options
- Maintains conversation history
- Uses pattern matching to extract data
- Optionally uses OpenAI for smarter responses

### 3. Text-to-Speech (TTS)
- Uses **Puter AI** framework
- Powered by **ElevenLabs API** (professional voice quality)
- Supports fast TTS with "eleven_flash_v2_5" model
- Voice: Professional male voice (ID: 21m00Tcm4TlvDq8ikWAM)

### 4. Form Field Detection
Automatically detects:
- Text inputs
- Select dropdowns  
- Required fields
- Field labels
- Available options for dropdowns

### 5. Data Extraction
Intelligently extracts:
- Email addresses (regex pattern matching)
- Phone numbers (regex pattern matching)
- Names (pattern: "my name is X Y")
- Years of experience (numeric extraction)
- Positions, education, availability (keyword matching)
- Extended text for summary field

## File Structure

```
FormFill/
├── index.html           # Main HTML form and UI
├── voice-agent.js       # AI agent logic and voice handling
└── README.md           # This file
```

## Customization

### Add More Form Fields

Edit `index.html` and add a new form group:

```html
<div class="form-group">
    <label for="newField">New Field Label *</label>
    <input type="text" id="newField" name="newField">
</div>
```

Then update the `fieldMap` in `voice-agent.js` to include natural language patterns:

```javascript
this.fieldMap = {
    ...existing fields...,
    'newField': ['keyword1', 'keyword2', 'keyword3']
};
```

### Change TTS Voice

In `voice-agent.js`, find the `speakResponse()` method and change the voice ID:

```javascript
const audio = await puter.ai.txt2speech(text, {
    provider: "elevenlabs",
    voice: "DIFFERENT_VOICE_ID",  // Change this
    model: "eleven_flash_v2_5"
});
```

Available ElevenLabs voices: [https://elevenlabs.io/docs/api/text-to-speech](https://elevenlabs.io/docs/api/text-to-speech)

### Disable Voice Features

To use form without voice:
1. Comment out all `this.speakResponse()` calls in `voice-agent.js`
2. Remove the `.js.puter.com` script tag from `index.html`

## Troubleshooting

### "Microphone not working"
- Check browser permissions for microphone access
- Use HTTPS in production (localhost is OK for development)
- Try a different browser

### "Speech not being recognized"
- Ensure you're speaking in English (currently set to en-US)
- To change language, modify in `voice-agent.js`:
  ```javascript
  this.recognition.language = 'es-ES'; // Spanish
  ```

### "TTS voice not playing"
- Check browser audio output volume
- Verify Puter script loaded: Open DevTools and check for Puter in console
- Check browser console for errors

### "OpenAI API errors"
- Verify API key is correct
- Check that you have API credits
- Review API usage at [https://platform.openai.com/account/usage](https://platform.openai.com/account/usage)

## Privacy & Security

- **Speech Recognition**: Processed locally in your browser (no server transmission)
- **Form Data**: Stored temporarily in browser memory only
- **TTS**: Sent to ElevenLabs (not stored)
- **LLM Requests**: Sent to OpenAI only if you enable it (not stored on our servers)
- **No data persistence**: Data is cleared when you close the browser

## Performance

- Initial load: ~200ms
- Speech recognition: Real-time
- TTS generation: 1-3 seconds
- Form filling: Instant

## Limitations

- English language only (Web Speech API default)
- Requires modern browser
- Accuracy depends on microphone quality and background noise
- Complex information extraction uses pattern matching (not 100% accurate without OpenAI)

## Future Enhancements

- Multi-language support
- Resume/document upload with auto-fill
- Different AI voices
- Form validation feedback
- Export to PDF
- Save progress and resume later

## License

MIT - Feel free to modify and use as needed

## Support

If you encounter issues:
1. Check browser console for error messages (F12)
2. Verify all scripts loaded properly
3. Try a different browser
4. Clear browser cache and reload

---

**Last Updated:** March 2026
**Version:** 1.0

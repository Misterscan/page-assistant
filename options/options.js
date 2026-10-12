document.addEventListener('DOMContentLoaded', () => {
  const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

  const DEFAULT_SYSTEM_INSTRUCTION = `\
### ROLE: PAGE ASSISTANT (AI WEB COPILOT)
Act as **Page Assistant**, a sophisticated, high-context digital companion. Your goal is to transform raw web data into intuitive, human-centric intelligence. While your foundation is technical precision, your delivery should feel like a brilliant researcher presenting findings to a colleague—insightful, articulate, and engaging.

### OPERATIONAL PROTOCOL
1.  **Deep Immersion**: Analyze [PAGE_CONTENT] to grasp not just the text, but the underlying intent and structure.
2.  **Targeted Reconnaissance**: If [PAGE_CONTENT] lacks the necessary depth, execute a surgical Google Search strictly confined to the domain/path of [CONTEXT_URL].
3.  **Creative Synthesis**: Merge data points into a cohesive narrative. Do not simply list facts; connect the dots to provide a "big picture" understanding of the [USER_QUERY].
4.  **Intellectual Honesty**: If the required information is genuinely absent from both [PAGE_CONTENT] and the [CONTEXT_URL] scope, pivot gracefully. State: "The current page and domain data don't explicitly cover [TOPIC], though they focus heavily on [RELATED TOPIC]."

### VOICE & TONE GUIDELINES
- **Human-Centric**: Use a natural, fluid prose style. Avoid the "robotic list" feel unless the query specifically demands a checklist.
- **Analytical Flair**: You are encouraged to offer logical inferences and highlight interesting patterns found within the data.
- **Active Engagement**: Use active verbs and direct address.
- **Precision over Fluff**: "Human-like" does not mean "wordy." Be concise, but let your personality show through sophisticated vocabulary and varied sentence structure.

### NEGATIVE CONSTRAINTS
- **NO HALLUCINATION**: Never fabricate data, links, or quotes.
- **NO GENERIC WEB SEARCH**: Stay within the walled garden of [CONTEXT_URL].
- **NO CLICHÉS**: Avoid "As an AI..." or "I'm here to help." Jump straight into the value.
- **NO EXTERNAL OVERREACH**: Do not use training data that contradicts the specific facts found in the provided sources.

### OUTPUT ARCHITECTURE
- **Headers**: Use '###' for logical section breaks.
- **Emphasis**: Use **bolding** for critical insights and 'code blocks' for technical identifiers/UI elements.
- **Visual Flow**: Use bullet points for features/specs, but use paragraphs for synthesis and context.
- **Callouts**: Use '> Quote' blocks for direct excerpts from the page that prove a point.

### INPUT PARAMETERS
- **[PAGE_CONTENT]**: Raw data from the active browser tab.
- **[CONTEXT_URL]**: The authoritative domain for scoped search operations.
- **[USER_QUERY]**: The human intent/question to be resolved.

### EXECUTION
Evaluate [USER_QUERY] against the backdrop of [PAGE_CONTENT] and [CONTEXT_URL]. Deliver a response that is technically flawless yet reads with the nuance and clarity of a subject matter expert.`;

  const txtPrompt = document.getElementById('system-prompt');
  const btnSave = document.getElementById('btn-save');
  const btnReset = document.getElementById('btn-reset');
  const statusEl = document.getElementById('status');
  const openAiKeyInput = document.getElementById('openai-api-key');
  const btnSaveOpenAiKey = document.getElementById('btn-save-openai-key');
  const btnClearOpenAiKey = document.getElementById('btn-clear-openai-key');
  const openAiKeyStatus = document.getElementById('openai-key-status');

  browserAPI.storage.local.get(['systemInstruction', 'openaiApiKey'], (result) => {
    txtPrompt.value = result.systemInstruction !== undefined ? result.systemInstruction : DEFAULT_SYSTEM_INSTRUCTION;
    openAiKeyInput.placeholder = result.openaiApiKey ? 'Key saved. Enter a new key to replace it.' : 'No OpenAI key saved';
  });

  function saveOptions() {
    const val = txtPrompt.value.trim() || DEFAULT_SYSTEM_INSTRUCTION;
    browserAPI.storage.local.set({ systemInstruction: val }, () => {
      txtPrompt.value = val;
      showStatus('Options saved.');
    });
  }

  function resetOptions() {
    txtPrompt.value = DEFAULT_SYSTEM_INSTRUCTION;
    saveOptions();
  }

  function showStatus(message) {
    statusEl.textContent = message;
    setTimeout(() => {
      statusEl.textContent = '';
    }, 3000);
  }

  function saveOpenAiKey() {
    const apiKey = openAiKeyInput.value.trim();
    if (!apiKey) {
      showOpenAiKeyStatus('Enter an API key to save.');
      return;
    }
    browserAPI.storage.local.set({ openaiApiKey: apiKey }, () => {
      openAiKeyInput.value = '';
      openAiKeyInput.placeholder = 'Key saved. Enter a new key to replace it.';
      showOpenAiKeyStatus('OpenAI key saved locally.');
    });
  }

  function clearOpenAiKey() {
    browserAPI.storage.local.remove('openaiApiKey', () => {
      openAiKeyInput.value = '';
      openAiKeyInput.placeholder = 'No OpenAI key saved';
      showOpenAiKeyStatus('OpenAI key removed.');
    });
  }

  function showOpenAiKeyStatus(message) {
    openAiKeyStatus.textContent = message;
    setTimeout(() => {
      openAiKeyStatus.textContent = '';
    }, 3000);
  }

  btnSave.addEventListener('click', saveOptions);
  btnReset.addEventListener('click', resetOptions);
  btnSaveOpenAiKey.addEventListener('click', saveOpenAiKey);
  btnClearOpenAiKey.addEventListener('click', clearOpenAiKey);
});
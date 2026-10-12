# Page Assistant

An AI copilot for any web page you're viewing.
Ask questions, get summaries, extract key information, and have follow-up
conversations — powered by selectable Google Gemini and OpenAI GPT models.

---

## Features

- **Side Panel / Popup Interface** — Stays open alongside your browser while you browse different tabs
- **Summarize** — Get a concise 5-7 bullet summary of any page
- **Explain** — Plain-language explanation for non-experts
- **Key Points** — The most important takeaways, as a bullet list
- **Action Items** — Surfaces tasks, deadlines, and next steps
- **Explain Selection** — Highlight any text on the page and get an instant explanation
- **Multi-page Crawling** — Automatically follows "Next" pagination links to read up to 10 consecutive pages (ideal for forum threads and long articles)
- **Ask anything** — Type a custom question and have a multi-turn conversation
- **Model Selection** — Choose from supported Gemini and GPT models in the popup or sidebar
- **Google Search Fallback** — Can browse via Google Search if direct page scraping fails
- **Persistent History** — Your conversations are stored per session, so you never lose context
- **Markdown Rendering** — Full support for bold, lists, and code blocks using `marked.js` and `DOMPurify`
- **Conversation Export** — Download your chats as Markdown
- **Token Counter** — Shows token usage for the selected model
- **Custom System Prompt** — Tweak the assistant's persona via the extension options page
- **Fast Shortcut** — Accessible quickly via `Cmd/Ctrl+Shift+P`
- **Auto dark/light theme** — Follows your system preference

---

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later (only needed for setup)
- A [Gemini API key](https://aistudio.google.com/apikey) (free tier available)
- An OpenAI API key is optional and required only when selecting a GPT model

### Steps

**1. Clone or download this repository**

```
cd page-assistant
```

**2. Run the setup script**

```bash
node setup.js
```

The script will:
- Generate the extension icon files (`icons/icon16.png`, `icon48.png`, `icon128.png`)
- Prompt you to paste your Gemini API key
- Write `config.js` (gitignored — never committed)

> **Tip:** You can also pass your key directly:
> `node setup.js YOUR_API_KEY_HERE`

**3. Load the extension in your browser**

1. Open your browser's extension manager
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select this folder (`page-assistant`)

**4. Use it**

Click the **Page Assistant** icon in your browser toolbar while on any webpage.
To use a GPT model, open **API keys** from the popup or sidebar and save your OpenAI key in Options.

---

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────────┐
│  Browser Extension                                  │
│                                                     │
│  ┌──────────────┐      ┌──────────────────────────┐ │
│  │  popup.html  │─────▶│  service-worker.js       │ │
│  │  popup.css   │◀─────│  (background ES module)  │ │
│  │  popup.js    │      └──────────┬───────────────┘ │
│  └──────────────┘                 │                 │
│         │                         │ imports         │
│         │ browser.scripting       │                 │
│         │ .executeScript          ▼                 │
│  ┌──────▼──────────┐    ┌──────────────────────────┐│
│  │ content-script  │    │  api/gemini.js           ││
│  │ (injected on    │    │  (Gemini REST client)    ││
│  │  demand)        │    └─────────┬────────────────┘│
│  └─────────────────┘              │                 │
└───────────────────────────────────┼─────────────────┘
                                    │ HTTPS fetch
                                    ▼
                        generativelanguage.googleapis.com
```

### Message flow

1. **User opens side panel (or popup window)** (via extension icon or Keyboard Shortcut)
2. **User clicks** a quick-action button or types a request
3. **`popup.js`** sends `{ action: 'analyze', task, question, conversationHistory, tabId }` to the service worker
4. **`service-worker.js`** grabs the current tab URL and injects `content-script.js` into the active tab
5. The service worker sends `getContent` (or `getSelection`) to the content script
6. **`content-script.js`** extracts readable text from the page, strips noise elements, and returns it. If this fails due to permissions, it falls back to the URL.
7. The service worker builds a prompt and routes it to the selected Gemini or GPT model
8. `gemini.js` calls the Gemini API with Google Search grounding; `openai.js` calls the OpenAI Responses API.
9. The response and token usage flows back through the service worker to the popup
10. **`popup.js`** saves the history to `browserAPI.storage.local` and renders the answer with full markdown support (via `marked.js` and `DOMPurify`).

### Privacy design

| Concern | Behaviour |
|---|---|
| Automatic page reading | Never. Content is only extracted after a user action in the Side Panel. |
| Data storage | Conversation history and the optional OpenAI key are saved locally via `browserAPI.storage.local`. |
| What's sent to the model provider | The page text/URL and your question are sent to Google or OpenAI, depending on the selected model. |
| Long pages | Scrapes the full active page and automatically follows "next" links to read up to 10 consecutive pages. A Token Count appears when finished. |

### Permissions

| Permission | Reason |
|---|---|
| `sidePanel` / `sidebar_action` | To host the UI in browsers' side panels or sidebars when supported. |
| `scripting` | Inject `content-script.js` on demand to extract page text. |
| `storage` | Save conversation history, settings, and custom prompts. |
| `<all_urls>` | Required to read page content after you request an analysis. |

---

## File structure

```
my-personal-extension-helper/
├── manifest.json               # MV3 extension manifest
├── config.js                   # Gitignored — your Gemini API key
├── config.example.js           # Template for config.js
├── setup.js                    # One-time setup: icons + key
├── README.md
│
├── icons/
│   ├── favicon2.ico           # Extension icon 
│   ├── icon16.png              
│   ├── icon48.png
│   └── icon128.png
│
├── popup/
│   ├── popup.html              # Extension popup UI
│   ├── popup.css               # Styles (auto dark/light)
│   └── popup.js                # UI logic, conversation state
│
├── options/
│   ├── options.html            # UI to change the custom system prompt
│   ├── options.css
│   └── options.js
│
├── background/
│   └── service-worker.js       # ES module SW; owns all AI calls
│
├── lib/
│   ├── marked.min.js           # Markdown parser
│   └── purify.min.js           # HTML sanitizer (XSS protection)
│
├── content/
│   └── content-script.js       # Injected on demand; extracts page text
│
└── api/
    ├── gemini.js               # Gemini REST client (imported by SW)
    └── openai.js               # OpenAI Responses API client (imported by SW)
```

---

## Managing API keys

Delete `config.js` and re-run `node setup.js`, or edit it directly, to change the Gemini key.
Manage the optional OpenAI key from **API keys** in the Options page. Both keys are used only by the background script for requests to their respective providers.

---

## Future improvements

- **Streaming responses** — Show the answer word-by-word as it arrives using `streamGenerateContent`
- **PDF analysis support** — Send PDF content to Gemini's actual document-processing capability rather than trying to read it
- **Page screenshot context** — Capture a screenshot and include it with the prompt for visual context
- **Voice Output** — Use the Speech synthesis API to read back explanations aloud

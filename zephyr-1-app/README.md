# Zephyr-1 AI Assistant

A lightweight, fast, multimodal AI assistant chatbot with text generation and image analysis capabilities.

## Features

- ⚡ **Fast Processing** - Optimized for quick responses
- 🖼️ **Multimodal** - Can analyze both text and images
- 📝 **Markdown Support** - Full markdown rendering with Marked.js
- 🚀 **Lightweight** - Efficient architecture
- 💬 **Text Generation** - Interactive conversation
- 🎨 **Simple UI** - Clean, modern design

## Installation

```bash
cd zephyr-1-app
npm install
```

## Usage

Start the server:

```bash
npm start
```

Open your browser and navigate to:
```
http://localhost:3000
```

## Project Structure

```
zephyr-1-app/
├── server.js          # Express backend server
├── public/
│   ├── index.html     # Main HTML file
│   ├── styles.css     # Stylesheet
│   └── app.js         # Frontend JavaScript
├── uploads/           # Uploaded images directory
├── package.json       # Dependencies
└── README.md          # This file
```

## API Endpoints

- `POST /api/chat` - Send a text message
- `POST /api/analyze-image` - Upload and analyze an image
- `GET /api/model-info` - Get model information

## Technologies

- **Backend**: Node.js, Express
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Markdown**: Marked.js
- **File Upload**: Multer

## License

ISC

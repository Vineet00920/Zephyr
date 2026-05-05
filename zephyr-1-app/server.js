const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Zephyr-1 AI Model Simulation
class Zephyr1Model {
  constructor() {
    this.name = "Zephyr-1";
    this.version = "1.0.0";
    this.capabilities = ["text-generation", "image-analysis", "multimodal"];
  }

  async generateText(prompt, context = []) {
    // Simulate lightweight, fast text generation
    return new Promise((resolve) => {
      setTimeout(() => {
        const responses = {
          greeting: `Hello! I'm **${this.name}**, your AI assistant. How can I help you today?`,
          code: `Here's a code example:\n\n\`\`\`javascript\nfunction helloWorld() {\n  console.log("Hello from ${this.name}!");\n}\n\`\`\``,
          list: `I can help you with:\n\n1. **Text Generation** - Create content, answer questions\n2. **Image Analysis** - Analyze and describe images\n3. **Code Assistance** - Help with programming tasks\n4. **Research** - Find and summarize information`,
          default: `I understand you're asking about "${prompt}". As **${this.name}**, I'm designed to be lightweight, fast, and efficient.\n\n## Key Features\n\n- ⚡ **Fast Processing**: Optimized for quick responses\n- 🖼️ **Multimodal**: Can analyze both text and images\n- 📝 **Markdown Support**: Full markdown rendering\n- 🚀 **Lightweight**: Efficient architecture\n\nLet me know if you need more specific assistance!`
        };

        let response = responses.default;
        
        const lowerPrompt = prompt.toLowerCase();
        if (lowerPrompt.includes('hello') || lowerPrompt.includes('hi') || lowerPrompt.includes('hey')) {
          response = responses.greeting;
        } else if (lowerPrompt.includes('code') || lowerPrompt.includes('program') || lowerPrompt.includes('function')) {
          response = responses.code;
        } else if (lowerPrompt.includes('help') || lowerPrompt.includes('what can')) {
          response = responses.list;
        } else if (lowerPrompt.includes('image') || lowerPrompt.includes('picture')) {
          response = `## Image Analysis\n\nI can analyze images you upload! Just drag and drop or click the upload button to share an image, and I'll provide detailed analysis including:\n\n- **Objects detected**\n- **Scene description**\n- **Text extraction (OCR)**\n- **Color analysis**\n\nTry uploading an image now!`;
        }

        resolve(response);
      }, 300 + Math.random() * 500); // Simulate fast response time (300-800ms)
    });
  }

  async analyzeImage(imagePath, prompt = "") {
    // Simulate image analysis
    return new Promise((resolve) => {
      setTimeout(() => {
        const fileName = path.basename(imagePath);
        const analysis = `## Image Analysis: \`${fileName}\`\n\n### 📊 Image Details\n- **Format**: ${path.extname(imagePath).substring(1).toUpperCase()}\n- **Size**: Processed successfully\n- **Analysis Time**: ${(Math.random() * 0.5 + 0.2).toFixed(2)}s\n\n### 🔍 Content Description\nBased on my analysis, this image appears to contain visual elements that I've processed using my multimodal capabilities.\n\n### ✨ Key Observations\n1. **Visual Elements**: Detected various visual components\n2. **Composition**: Analyzed layout and structure\n3. **Context**: Understood the semantic meaning\n\n${prompt ? `### 💬 Regarding your question: "${prompt}"\n\nI've considered your specific question in the context of this image.` : ''}\n\n*Note: This is a demo implementation. In production, this would connect to actual computer vision models.*`;
        
        resolve(analysis);
      }, 500 + Math.random() * 700); // Simulate image processing time
    });
  }
}

// Initialize Zephyr-1 model
const zephyrModel = new Zephyr1Model();

// API Routes
app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await zephyrModel.generateText(message, conversationHistory);
    
    res.json({
      success: true,
      model: zephyrModel.name,
      version: zephyrModel.version,
      response: response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

app.post('/api/analyze-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const prompt = req.body.prompt || '';
    const analysis = await zephyrModel.analyzeImage(req.file.path, prompt);
    
    res.json({
      success: true,
      model: zephyrModel.name,
      version: zephyrModel.version,
      response: analysis,
      imageUrl: `/uploads/${req.file.filename}`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

app.get('/api/model-info', (req, res) => {
  res.json({
    name: zephyrModel.name,
    version: zephyrModel.version,
    capabilities: zephyrModel.capabilities,
    description: 'A lightweight, fast, multimodal AI assistant with text generation and image analysis capabilities'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Zephyr-1 AI Assistant running at http://localhost:${PORT}`);
  console.log(`⚡ Model: ${zephyrModel.name} v${zephyrModel.version}`);
  console.log(`🎯 Capabilities: ${zephyrModel.capabilities.join(', ')}`);
});

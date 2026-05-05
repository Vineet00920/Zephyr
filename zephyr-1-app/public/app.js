// Zephyr-1 AI Assistant - Frontend Application

class ZephyrChat {
  constructor() {
    this.messages = [];
    this.selectedImage = null;
    this.isProcessing = false;
    
    // DOM Elements
    this.messagesContainer = document.getElementById('messages');
    this.messageInput = document.getElementById('messageInput');
    this.sendBtn = document.getElementById('sendBtn');
    this.imageInput = document.getElementById('imageInput');
    this.imagePreview = document.getElementById('imagePreview');
    this.previewImg = document.getElementById('previewImg');
    this.removeImageBtn = document.getElementById('removeImage');
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    this.configureMarked();
    this.focusInput();
  }
  
  configureMarked() {
    // Configure marked.js for proper markdown rendering
    marked.setOptions({
      breaks: true,
      gfm: true,
      headerIds: true,
      mangle: false,
      highlight: function(code, lang) {
        return code;
      }
    });
  }
  
  bindEvents() {
    // Send message on button click
    this.sendBtn.addEventListener('click', () => this.sendMessage());
    
    // Send message on Enter (Shift+Enter for new line)
    this.messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
    
    // Auto-resize textarea
    this.messageInput.addEventListener('input', () => {
      this.messageInput.style.height = 'auto';
      this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 150) + 'px';
    });
    
    // Image upload
    this.imageInput.addEventListener('change', (e) => this.handleImageSelect(e));
    
    // Remove image
    this.removeImageBtn.addEventListener('click', () => this.removeImage());
    
    // Drag and drop
    this.setupDragAndDrop();
  }
  
  setupDragAndDrop() {
    const dropZone = document.querySelector('.input-area');
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, false);
    });
    
    ['dragenter', 'dragover'].forEach(eventName => {
      dropZone.addEventListener(eventName, () => {
        dropZone.style.background = 'rgba(99, 102, 241, 0.1)';
        dropZone.style.border = '2px dashed #6366f1';
      }, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, () => {
        dropZone.style.background = '';
        dropZone.style.border = '';
      }, false);
    });
    
    dropZone.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith('image/')) {
        this.imageInput.files = files;
        this.handleImageSelect({ target: this.imageInput });
      }
    }, false);
  }
  
  handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      this.showError('Please select an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      this.selectedImage = {
        file: file,
        dataUrl: e.target.result
      };
      this.showImagePreview();
    };
    reader.readAsDataURL(file);
  }
  
  showImagePreview() {
    if (this.selectedImage) {
      this.previewImg.src = this.selectedImage.dataUrl;
      this.imagePreview.classList.add('active');
    }
  }
  
  removeImage() {
    this.selectedImage = null;
    this.imageInput.value = '';
    this.imagePreview.classList.remove('active');
    this.previewImg.src = '';
  }
  
  focusInput() {
    this.messageInput.focus();
  }
  
  async sendMessage() {
    const message = this.messageInput.value.trim();
    
    if (!message && !this.selectedImage) return;
    if (this.isProcessing) return;
    
    this.isProcessing = true;
    this.sendBtn.disabled = true;
    
    try {
      // Add user message to chat
      this.addUserMessage(message, this.selectedImage);
      
      // Show typing indicator
      const typingIndicator = this.showTypingIndicator();
      
      // Clear input
      this.messageInput.value = '';
      this.messageInput.style.height = 'auto';
      
      let response;
      
      if (this.selectedImage) {
        // Send image for analysis
        response = await this.sendImageForAnalysis(this.selectedImage.file, message);
        this.removeImage();
      } else {
        // Send text message
        response = await this.sendTextMessage(message);
      }
      
      // Remove typing indicator
      this.removeMessage(typingIndicator);
      
      // Add assistant response
      this.addAssistantMessage(response.response);
      
    } catch (error) {
      console.error('Error:', error);
      this.showError('Failed to get response. Please try again.');
    } finally {
      this.isProcessing = false;
      this.sendBtn.disabled = false;
      this.focusInput();
    }
  }
  
  async sendTextMessage(message) {
    const conversationHistory = this.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
    
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: message,
        conversationHistory: conversationHistory
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send message');
    }
    
    const data = await response.json();
    
    // Store message in history
    this.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    });
    
    this.messages.push({
      role: 'assistant',
      content: data.response,
      timestamp: data.timestamp
    });
    
    return data;
  }
  
  async sendImageForAnalysis(imageFile, prompt = '') {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('prompt', prompt);
    
    const response = await fetch('/api/analyze-image', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Failed to analyze image');
    }
    
    const data = await response.json();
    
    // Store messages in history
    const userContent = prompt ? `${prompt} [Image attached]` : '[Image attached]';
    
    this.messages.push({
      role: 'user',
      content: userContent,
      timestamp: new Date().toISOString(),
      imageUrl: data.imageUrl
    });
    
    this.messages.push({
      role: 'assistant',
      content: data.response,
      timestamp: data.timestamp
    });
    
    return data;
  }
  
  addUserMessage(content, image = null) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    
    let contentHtml = '';
    
    if (image) {
      contentHtml += `<img src="${image.dataUrl}" alt="Uploaded image" style="max-width: 200px; border-radius: 8px; margin-bottom: 8px; display: block;">`;
    }
    
    if (content) {
      contentHtml += `<div class="markdown-body">${this.escapeHtml(content)}</div>`;
    }
    
    messageDiv.innerHTML = `
      <div class="message-header">
        <span class="avatar">👤</span>
        <span class="sender">You</span>
      </div>
      <div class="message-content">
        ${contentHtml}
      </div>
    `;
    
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }
  
  addAssistantMessage(markdownContent) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    
    // Render markdown using marked.js
    const renderedMarkdown = marked.parse(markdownContent);
    
    messageDiv.innerHTML = `
      <div class="message-header">
        <span class="avatar">🤖</span>
        <span class="sender">Zephyr-1</span>
      </div>
      <div class="message-content markdown-body">
        ${renderedMarkdown}
      </div>
    `;
    
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }
  
  showTypingIndicator() {
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'message assistant typing';
    indicatorDiv.innerHTML = `
      <div class="message-header">
        <span class="avatar">🤖</span>
        <span class="sender">Zephyr-1</span>
      </div>
      <div class="message-content">
        <div class="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    
    this.messagesContainer.appendChild(indicatorDiv);
    this.scrollToBottom();
    
    return indicatorDiv;
  }
  
  removeMessage(element) {
    element.remove();
  }
  
  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
  
  showError(message) {
    alert(message);
  }
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the chat application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.zephyrChat = new ZephyrChat();
});

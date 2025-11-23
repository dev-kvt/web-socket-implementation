const socket = io();

const clientsTotal = document.getElementById('clients-total');
const messageContainer = document.getElementById('message-container');
const nameInput = document.getElementById('name-input');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const feedbackElement = document.getElementById('feedback'); // Ek hi element use karenge

// Send message on form submit
messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage();
});

// Update total clients
socket.on('clients-total', (data) => {
  clientsTotal.innerText = `Total Clients: ${data}`;
});

function sendMessage() {
  if (messageInput.value.trim() === '') return;

  const data = {
    name: nameInput.value.trim() || 'Anonymous',
    message: messageInput.value.trim(),
    dateTime: new Date()
  };

  socket.emit('message', data);
  addMessageToUI(true, data);     // Apna message right pe
  messageInput.value = '';
  scrollToBottom();
}

// Server se message aaya (apna + dusre ka)
socket.on('chat-message', (data) => {
  addMessageToUI(false, data);    // Dusre ka left pe
});

function addMessageToUI(isOwnMessage, data) {
  clearFeedback(); // Typing indicator hatao

  const element = document.createElement('li');
  element.classList.add(isOwnMessage ? 'message-right' : 'message-left');

  const time = new Date(data.dateTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  element.innerHTML = `
    <p class="message">
      ${data.message}
      <span>${data.name} • ${time}</span>
    </p>
  `;

  messageContainer.appendChild(element);
  scrollToBottom();
}

function scrollToBottom() {
  messageContainer.scrollTop = messageContainer.scrollHeight;
}

// Correct clearFeedback – purana typing hatao
function clearFeedback() {
  if (feedbackElement) {
    feedbackElement.innerText = '';
  }
}

// Typing Indicator (Perfect Working)
messageInput.addEventListener('focus', () => {
  socket.emit('feedback', {
    feedback: `${nameInput.value.trim() || 'Anonymous'} is typing...`
  });
});

messageInput.addEventListener('keypress', () => {
  socket.emit('feedback', {
    feedback: `${nameInput.value.trim() || 'Anonymous'} is typing...`
  });
});

messageInput.addEventListener('blur', () => {
  socket.emit('feedback', { feedback: '' });
});

// Server se feedback aaya → sirf text update karo
socket.on('feedback', (data) => {
  if (feedbackElement) {
    feedbackElement.innerText = data.feedback;
  }
  scrollToBottom();
});
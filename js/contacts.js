const conversations = {
  amjad: {
    name: 'Dr. Maaz Amjad',
    messages: [
      { from: 'me',   text: 'Hi Dr. Amjad, does our video need slides on screen?', time: 'Mon 2:14 PM' },
      { from: 'them', text: 'Yes, show your slides and do a live demo of the site.', time: 'Mon 3:02 PM' }
    ]
  },
  woodard: {
    name: 'Jessica Woodard',
    messages: [
      { from: 'them', text: 'Reminder: advising appointments open next week.', time: 'Tue 9:30 AM' }
    ]
  }
};

const heading = document.getElementById('compose-heading');
const chatBox = document.getElementById('chatMessages');
const form = document.getElementById('composeForm');
const message = document.getElementById('message');
const status = document.getElementById('sendStatus');
let currentId = null;

function showConversation(id) {
  currentId = id;
  const chat = conversations[id];
  heading.textContent = chat.name;
  chatBox.innerHTML = '';
  chat.messages.forEach((msg) => {
    const bubble = document.createElement('div');
    bubble.className = 'bubble ' + msg.from;
    bubble.innerHTML = '<p></p><time></time>';
    bubble.querySelector('p').textContent = msg.text;
    bubble.querySelector('time').textContent = msg.time;
    chatBox.appendChild(bubble);
  });
  chatBox.scrollTop = chatBox.scrollHeight;
  document.querySelectorAll('.contact').forEach((li) => {
    li.classList.toggle('active', li.dataset.id === id);
  });
}

// Clicking a name opens that conversation
document.querySelectorAll('.contact-name').forEach((button) => {
  button.addEventListener('click', () => {
    status.textContent = '';
    showConversation(button.dataset.id);
  });
});

// Sending adds your message to the open conversation
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!currentId) {
    status.textContent = 'Pick a contact first.';
    return;
  }
  if (message.value.trim() === '') {
    status.textContent = 'Please write a message first.';
    return;
  }
  conversations[currentId].messages.push({ from: 'me', text: message.value.trim(), time: 'Just now' });
  message.value = '';
  showConversation(currentId);
  status.textContent = 'Message sent!';
});

// ☰ button shows/hides the contact list
const menuButton = document.getElementById('menuButton');
const contactList = document.getElementById('contactList');
menuButton.addEventListener('click', () => {
  const isExpanded = menuButton.getAttribute('aria-expanded') === 'true';
  contactList.hidden = isExpanded;
  menuButton.setAttribute('aria-expanded', String(!isExpanded));
  menuButton.setAttribute('aria-label', isExpanded ? 'Open contacts menu' : 'Close contacts menu');
});

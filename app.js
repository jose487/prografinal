const apiBase = 'https://backcvbgtmdesa.azurewebsites.net/api';
const loginForm = document.getElementById('login-form');
const loginSection = document.getElementById('login-section');
const chatSection = document.getElementById('chat-section');
const loginMessage = document.getElementById('login-message');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messageFeedback = document.getElementById('message-feedback');
const loggedUserText = document.getElementById('logged-user');
const logoutButton = document.getElementById('logout-button');

// Inicializa los eventos de la interfaz
function initializeApp() {
  loginForm.addEventListener('submit', handleLogin);
  messageForm.addEventListener('submit', handleSendMessage);
  logoutButton.addEventListener('click', handleLogout);

  const storedUser = localStorage.getItem('chat_username');
  const storedToken = localStorage.getItem('chat_token');

  if (storedUser && storedToken) {
    console.log('Usuario encontrado en localStorage:', storedUser);
    showChatView(storedUser);
  }
}

// Muestra la vista de chat y oculta el formulario de login
function showChatView(username) {
  loginSection.classList.add('hidden');
  chatSection.classList.remove('hidden');
  loggedUserText.textContent = username;
}

// Muestra la vista de login y borra el token local
function showLoginView() {
  chatSection.classList.add('hidden');
  loginSection.classList.remove('hidden');
  loginMessage.textContent = '';
  messageFeedback.textContent = '';
}

// Maneja el evento de inicio de sesión
async function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  loginMessage.className = 'message';
  loginMessage.textContent = 'Validando credenciales...';

  try {
    const response = await fetch(`${apiBase}/login/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Username: username, Password: password }),
    });

    console.log('Login request status:', response.status);

    if (!response.ok) {
      handleHttpError(response.status, loginMessage);
      return;
    }

    const data = await response.json();
    console.log('Login response JSON:', data);

    const token = data?.token || data?.Token || data?.accessToken || data?.AccessToken;

    if (!token) {
      loginMessage.classList.add('error');
      loginMessage.textContent = 'No se recibió token del servidor.';
      return;
    }

    localStorage.setItem('chat_token', token);
    localStorage.setItem('chat_username', username);
    loginMessage.classList.add('success');
    loginMessage.textContent = 'Autenticación exitosa. Bienvenido.';
    showChatView(username);
  } catch (error) {
    console.error('Error en login:', error);
    loginMessage.classList.add('error');
    loginMessage.textContent = 'Ocurrió un error de red al autenticar.';
  }
}

// Envía un mensaje usando la API y el token almacenado
async function handleSendMessage(event) {
  event.preventDefault();
  const contenido = messageInput.value.trim();
  const username = localStorage.getItem('chat_username');
  const token = localStorage.getItem('chat_token');

  messageFeedback.className = 'message';

  if (!contenido) {
    messageFeedback.classList.add('error');
    messageFeedback.textContent = 'El mensaje no puede estar vacío.';
    return;
  }

  if (!token || !username) {
    messageFeedback.classList.add('error');
    messageFeedback.textContent = 'No estás autenticado. Vuelve a iniciar sesión.';
    showLoginView();
    return;
  }

  messageFeedback.textContent = 'Enviando mensaje...';

  try {
    const response = await fetch(`${apiBase}/Mensajes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ Cod_Sala: 0, Login_Emisor: username, Contenido: contenido }),
    });

    console.log('Send message status:', response.status);

    if (!response.ok) {
      handleHttpError(response.status, messageFeedback);
      return;
    }

    const result = await response.json();
    console.log('Send message response:', result);

    messageFeedback.classList.add('success');
    messageFeedback.textContent = 'Mensaje enviado correctamente.';
    messageInput.value = '';
  } catch (error) {
    console.error('Error al enviar mensaje:', error);
    messageFeedback.classList.add('error');
    messageFeedback.textContent = 'Error de red al enviar el mensaje.';
  }
}

// Maneja errores HTTP comunes y actualiza el mensaje visualmente
function handleHttpError(status, element) {
  const mapStatus = {
    401: 'No autorizado. Vuelve a ingresar tus credenciales.',
    403: 'Prohibido. No tienes permiso para realizar esta acción.',
    404: 'Recurso no encontrado en la API.',
    500: 'Error interno del servidor. Intenta más tarde.',
  };

  const mensaje = mapStatus[status] || `Error HTTP ${status}.`;
  element.className = 'message error';
  element.textContent = mensaje;

  if (status === 401 || status === 403) {
    localStorage.removeItem('chat_token');
    localStorage.removeItem('chat_username');
    showLoginView();
  }
}

// Cierra la sesión y limpia el almacenamiento local
function handleLogout() {
  localStorage.removeItem('chat_token');
  localStorage.removeItem('chat_username');
  messageFeedback.textContent = '';
  showLoginView();
}

initializeApp();

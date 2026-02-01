document.addEventListener("DOMContentLoaded", () => {
  // Verificar autenticação
  const userData = localStorage.getItem('offgrid_chat_user');
  if (!userData) {
    alert('Por favor, faça login primeiro');
    window.location.href = 'index.html';
    return;
  }
  
  // Elementos DOM
  const messagesDiv = document.getElementById("messages");
  const messageInput = document.getElementById("messageInput");
  const deviceList = document.getElementById("deviceList");
  const chatTitle = document.getElementById("chatTitle");
  const chatStatus = document.getElementById("chatStatus");
  const chatAvatar = document.getElementById("chatAvatar");
  const sendButton = document.getElementById("sendButton");
  const userName = document.getElementById("userName");
  const searchInput = document.getElementById("searchConversations");
  
  // Dados iniciais
  let devices = [
    { 
      name: "Servidor Central", 
      mac: "00:1A:2B:3C:4D:5E",
      status: "online",
      lastSeen: "Agora mesmo",
      avatar: "S",
      messages: [
        { text: "Bem-vindo ao OffGrid Chat!", type: "received", time: "10:00" },
        { text: "Sistema operacional e seguro.", type: "received", time: "10:01" }
      ]
    },
    { 
      name: "Tablet do João", 
      mac: "A0:B1:C2:D3:E4:F5",
      status: "offline",
      lastSeen: "2 horas atrás",
      avatar: "J",
      messages: []
    },
    { 
      name: "Celular Maria", 
      mac: "11:22:33:44:55:66",
      status: "online",
      lastSeen: "Agora mesmo",
      avatar: "M",
      messages: [
        { text: "Oi, tudo bem?", type: "received", time: "09:30" },
        { text: "Tudo sim! E contigo?", type: "sent", time: "09:32" }
      ]
    }
  ];
  
  let currentDevice = null;
  let currentUser = JSON.parse(userData);
  
  // Configurar usuário atual
  if (userName && currentUser) {
    userName.textContent = currentUser.name || "Usuário";
  }
  
  // Função para enviar mensagem
  window.sendMessage = function() {
    if (currentDevice === null) {
      alert("Selecione um dispositivo para conversar");
      return;
    }
    
    const text = messageInput.value.trim();
    if (!text) return;
    
    // Adiciona mensagem enviada
    addMessage(text, "sent");
    messageInput.value = "";
    updateSendButton();
    
    // Simula resposta automática após 1-3 segundos
    const responses = [
      "Mensagem recebida com sucesso!",
      "Confirmo o recebimento.",
      "Entendido.",
      "Processando sua solicitação...",
      "✓✓"
    ];
    
    setTimeout(() => {
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      addMessage(randomResponse, "received");
      
      // Salva no histórico do dispositivo
      if (devices[currentDevice]) {
        devices[currentDevice].messages.push({
          text: randomResponse,
          type: "received",
          time: getCurrentTime()
        });
      }
    }, 800 + Math.random() * 1200);
  };
  
  // Adicionar mensagem ao chat
  function addMessage(text, type) {
    if (!messagesDiv) return;
    
    // Remove mensagem de boas-vindas se for a primeira mensagem
    const welcomeMsg = messagesDiv.querySelector('.welcome-message');
    if (welcomeMsg && messagesDiv.children.length === 1) {
      welcomeMsg.remove();
    }
    
    const time = getCurrentTime();
    
    const messageGroup = document.createElement("div");
    messageGroup.className = `message-group ${type}`;
    
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${type}`;
    
    // Status da mensagem (apenas para enviadas)
    let statusIcon = "";
    if (type === "sent") {
      statusIcon = '<i class="fas fa-check message-status"></i>';
    }
    
    messageDiv.innerHTML = `
      <span>${text}</span>
      <div class="message-time">
        ${time}
        ${statusIcon}
      </div>
    `;
    
    messageGroup.appendChild(messageDiv);
    messagesDiv.appendChild(messageGroup);
    
    // Salva no histórico se houver dispositivo selecionado
    if (currentDevice !== null && devices[currentDevice]) {
      devices[currentDevice].messages.push({
        text: text,
        type: type,
        time: time
      });
    }
    
    // Scroll para a última mensagem
    scrollToBottom();
  }
  
  // Selecionar dispositivo
  function selectDevice(index) {
    if (index === currentDevice) return;
    
    currentDevice = index;
    const device = devices[index];
    
    // Atualiza cabeçalho
    chatTitle.textContent = device.name;
    chatStatus.textContent = device.status === "online" ? "Online • " + device.lastSeen : "Offline • " + device.lastSeen;
    chatAvatar.textContent = device.avatar;
    
    // Atualiza lista de dispositivos
    renderDevices();
    
    // Limpa e carrega mensagens
    messagesDiv.innerHTML = "";
    
    if (device.messages.length === 0) {
      // Mostra mensagem de conversa vazia
      const emptyMsg = document.createElement("div");
      emptyMsg.className = "welcome-message";
      emptyMsg.innerHTML = `
        <div class="welcome-icon">
          <i class="fas fa-user"></i>
        </div>
        <h3>${device.name}</h3>
        <p>Esta conversa está vazia. Envie uma mensagem para iniciar.</p>
        <p><small>MAC: ${device.mac}</small></p>
      `;
      messagesDiv.appendChild(emptyMsg);
    } else {
      // Carrega histórico de mensagens
      device.messages.forEach(msg => {
        addMessage(msg.text, msg.type);
      });
    }
    
    // Habilita campo de entrada
    messageInput.disabled = false;
    messageInput.placeholder = "Digite sua mensagem...";
    updateSendButton();
    
    // Foca no campo de entrada
    setTimeout(() => {
      messageInput.focus();
    }, 100);
  }
  
  // Renderizar lista de dispositivos
  function renderDevices() {
    if (!deviceList) return;
    
    deviceList.innerHTML = "";
    
    devices.forEach((device, index) => {
      const item = document.createElement("div");
      item.className = `conversation-item ${index === currentDevice ? "active" : ""}`;
      
      // Encontrar última mensagem
      let lastMessage = "Nenhuma mensagem";
      let lastTime = "";
      if (device.messages.length > 0) {
        const lastMsg = device.messages[device.messages.length - 1];
        lastMessage = lastMsg.text.length > 30 ? 
          lastMsg.text.substring(0, 30) + "..." : lastMsg.text;
        lastTime = lastMsg.time;
      }
      
      // Status badge
      let statusBadge = "";
      if (device.status === "online") {
        statusBadge = `<span class="conversation-badge">Online</span>`;
      }
      
      item.innerHTML = `
        <div class="conversation-avatar">${device.avatar}</div>
        <div class="conversation-info">
          <div class="conversation-name">${device.name}</div>
          <div class="conversation-preview">${lastMessage}</div>
          ${statusBadge}
        </div>
        <div class="conversation-time">${lastTime}</div>
      `;
      
      item.onclick = () => selectDevice(index);
      deviceList.appendChild(item);
    });
  }
  
  // Adicionar dispositivo manualmente
  window.addDeviceManual = function() {
    const name = prompt("Nome do dispositivo:");
    if (!name || !name.trim()) return;
    
    const mac = prompt("Endereço MAC do dispositivo:");
    if (!mac || !mac.trim()) return;
    
    const firstLetter = name.charAt(0).toUpperCase();
    
    const newDevice = {
      name: name.trim(),
      mac: mac.trim(),
      status: "offline",
      lastSeen: "Nunca conectado",
      avatar: firstLetter,
      messages: []
    };
    
    devices.push(newDevice);
    renderDevices();
    
    // Seleciona o novo dispositivo
    selectDevice(devices.length - 1);
  };
  
  // Funções auxiliares
  function getCurrentTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }
  
  function scrollToBottom() {
    if (messagesDiv) {
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
  }
  
  function updateSendButton() {
    if (!sendButton || !messageInput) return;
    
    const hasText = messageInput.value.trim().length > 0;
    const hasDevice = currentDevice !== null;
    
    sendButton.disabled = !hasText || !hasDevice;
  }
  
  // Manipular tecla Enter (Shift+Enter para nova linha)
  window.handleKeyDown = function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (currentDevice !== null && messageInput.value.trim()) {
        sendMessage();
      }
    }
    
    // Atualiza altura do textarea e botão
    setTimeout(updateSendButton, 0);
    
    // Ajusta altura automática do textarea
    setTimeout(() => {
      messageInput.style.height = "auto";
      messageInput.style.height = (messageInput.scrollHeight) + "px";
    }, 0);
  };
  
  // Filtro de busca
  if (searchInput) {
    searchInput.addEventListener("input", function() {
      const searchTerm = this.value.toLowerCase();
      
      document.querySelectorAll(".conversation-item").forEach(item => {
        const name = item.querySelector(".conversation-name").textContent.toLowerCase();
        const preview = item.querySelector(".conversation-preview").textContent.toLowerCase();
        
        if (name.includes(searchTerm) || preview.includes(searchTerm)) {
          item.style.display = "flex";
        } else {
          item.style.display = "none";
        }
      });
    });
  }
  
  // Atualizar botão quando digitar
  if (messageInput) {
    messageInput.addEventListener("input", updateSendButton);
  }
  
  // Inicialização
  renderDevices();
  
  // Seleciona o primeiro dispositivo por padrão
  if (devices.length > 0) {
    selectDevice(0);
  }
  
  // Atualiza status periódicamente (simulação)
  setInterval(() => {
    devices.forEach(device => {
      // Simula mudanças de status aleatórias
      if (Math.random() > 0.7) {
        device.status = device.status === "online" ? "offline" : "online";
        device.lastSeen = device.status === "online" ? "Agora mesmo" : "1 min atrás";
      }
    });
    
    // Atualiza lista se não estiver pesquisando
    if (!searchInput || !searchInput.value) {
      renderDevices();
    }
  }, 10000);
  
  // Logout ao fechar a página
  window.addEventListener("beforeunload", () => {
    // Em um sistema real, você notificaria o servidor sobre o logout
    console.log("Usuário desconectado");
  });
});
function login() {
  const macInput = document.getElementById('mac');
  const passwordInput = document.getElementById('password');
  
  const mac = macInput.value.trim();
  const password = passwordInput.value;
  
  // Validações
  if (!mac) {
    alert('Por favor, informe o ID do dispositivo (MAC)');
    macInput.focus();
    return;
  }
  
  if (!password) {
    alert('Por favor, digite sua senha');
    passwordInput.focus();
    return;
  }
  
  // Validação básica de formato MAC (opcional)
  const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  if (!macRegex.test(mac) && mac.length < 5) {
    if (!confirm('O formato do MAC parece inválido. Deseja continuar mesmo assim?')) {
      return;
    }
  }
  
  // Simulação de login (substituir por autenticação real)
  console.log('Tentando login com:', { mac, password });
  
  // Salva no localStorage (em um sistema real, isso seria um token JWT)
  const userData = {
    mac: mac,
    name: `Usuário ${mac.substring(mac.length - 4)}`,
    loggedIn: true,
    timestamp: new Date().toISOString()
  };
  
  localStorage.setItem('offgrid_chat_user', JSON.stringify(userData));
  
  // Mostra loading
  const button = document.querySelector('.login-btn');
  const originalText = button.textContent;
  button.textContent = 'Conectando...';
  button.disabled = true;
  
  // Simula delay de conexão
  setTimeout(() => {
    // Redireciona para o chat
    window.location.href = 'chat.html';
  }, 800);
}

// Auto-foco na senha após preencher MAC
document.addEventListener('DOMContentLoaded', function() {
  const macInput = document.getElementById('mac');
  const passwordInput = document.getElementById('password');
  
  if (macInput && passwordInput) {
    macInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && this.value.trim()) {
        passwordInput.focus();
      }
    });
    
    passwordInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        login();
      }
    });
    
    // Verifica se já tem dados salvos
    const savedUser = localStorage.getItem('offgrid_chat_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (user.mac) {
          macInput.value = user.mac;
          passwordInput.focus();
        }
      } catch (e) {
        console.log('Nenhum usuário salvo encontrado');
      }
    }
  }
});
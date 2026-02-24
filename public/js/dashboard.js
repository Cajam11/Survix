// dashboard.js
document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    alert('Nie ste prihlásený');
    window.location.href = 'index.html';
    return;
  }

  // Zobraziť meno používateľa
  document.getElementById('welcomeText').textContent = `Vitaj, ${user.username || 'používateľ'}!`;

  // Zobraziť admin alebo user panel
  if (user.role === 'admin') {
    document.getElementById('adminPanel').style.display = 'block';
  } else {
    document.getElementById('userPanel').style.display = 'block';
  }
});

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

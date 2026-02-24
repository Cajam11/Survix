document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = e.target.email.value.trim();
  const password = e.target.password.value.trim();

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Chyba pri prihlasovaní');
      return;
    }
    const user = await res.json();
    localStorage.setItem('user', JSON.stringify(user));
    window.location.href = 'dashboard.html';
  } catch (err) {
    alert('Chyba servera');
  }
});



const API = '/api';

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  if (getToken()) headers.Authorization = 'Bearer ' + getToken();
  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'index.html';
}

function toggleMenu() {
  document.getElementById('menu').classList.toggle('show');
}

function fmtDate(d) {
  return new Date(d).toString().slice(0, 24);
}

// Shrinks a chosen image so it is small enough to save in the database
function compressImage(file, max = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = img.width * s;
        c.height = img.height * s;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderNav() {
  const u = getUser();
  document.getElementById('nav').innerHTML =
    '<a class="logo" href="index.html">Blog Market</a>' +
    '<div class="search">🔍 <input id="q" placeholder="Search a post" ' +
    "onkeydown=\"if(event.key==='Enter')location.href='index.html?search='+encodeURIComponent(this.value)\" /></div>" +
    '<div class="right">' +
    (u
      ? '<a href="editor.html">Write</a><button class="menu-btn" onclick="toggleMenu()">☰</button>' +
        '<div id="menu"><a href="profile.html">👤 Profile</a><a href="#" onclick="logout()">🚪 Logout</a></div>'
      : '<a href="login.html">Login</a><a href="register.html">Register</a>') +
    '</div>';

  const f = document.getElementById('footer');
  if (f)
    f.innerHTML =
      '<div>Featured Blogs<br>Most viewed<br>Readers Choice</div>' +
      '<div>Forum<br>Support<br>Recent Posts</div>' +
      '<div>Privacy Policy<br>About Us<br>Terms &amp; Conditions<br>Terms of Service</div>';
}
// ============================================================
// auth.js - Đăng ký, đăng nhập, đăng xuất
// Dùng vòng lặp for, if/else, localStorage - đúng PDF.
// ============================================================

function doLogin() {
  var usernameInput = document.getElementById('login-username');
  var passwordInput = document.getElementById('login-password');
  var message = document.getElementById('login-message');

  message.textContent = '';

  if (usernameInput.value === '' || passwordInput.value === '') {
    message.textContent = 'Vui lòng nhập tên đăng nhập và mật khẩu.';
    return false;
  }

  for (var i = 1; i <= getUserCount(); i++) {
    if (getUserField(i, 'username') === usernameInput.value && getUserField(i, 'password') === passwordInput.value) {
      setValue('currentUser', i);
      setValue('selectedUser', i);
      alert('Đăng nhập thành công. Xin chào ' + getUserField(i, 'name') + '!');
      window.location = 'index.html';
      return false;
    }
  }

  message.textContent = 'Tên đăng nhập hoặc mật khẩu không đúng.';
  return false;
}

function doRegister() {
  var usernameInput = document.getElementById('register-username');
  var nameInput = document.getElementById('register-name');
  var passwordInput = document.getElementById('register-password');
  var confirmInput = document.getElementById('register-confirm');
  var message = document.getElementById('register-message');

  message.textContent = '';

  if (usernameInput.value === '' || nameInput.value === '' || passwordInput.value === '' || confirmInput.value === '') {
    message.textContent = 'Vui lòng nhập đầy đủ thông tin.';
    return false;
  }

  if (usernameInput.value.length < 3) {
    message.textContent = 'Tên đăng nhập phải có ít nhất 3 ký tự.';
    return false;
  }

  for (var i = 1; i <= getUserCount(); i++) {
    if (getUserField(i, 'username') === usernameInput.value) {
      message.textContent = 'Tên đăng nhập này đã được sử dụng.';
      return false;
    }
  }

  if (passwordInput.value.length < 6) {
    message.textContent = 'Mật khẩu phải có ít nhất 6 ký tự.';
    return false;
  }

  if (passwordInput.value !== confirmInput.value) {
    message.textContent = 'Mật khẩu nhập lại không khớp.';
    return false;
  }

  var id = nextId('user_count');
  setUserField(id, 'username', usernameInput.value);
  setUserField(id, 'password', passwordInput.value);
  setUserField(id, 'name', nameInput.value);
  setUserField(id, 'role', 'user');
  setUserField(id, 'bio', 'Thành viên mới của diễn đàn.');

  alert('Đăng ký thành công. Bạn có thể đăng nhập ngay.');
  window.location = 'login.html';
  return false;
}

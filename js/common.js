// ============================================================
// common.js - Hàm dùng chung: tạo phần tử, header, footer,
// phân quyền, chuyển trang. Chỉ dùng kiến thức trong PDF.
// ============================================================

function createEl(tagName, className, text) {
  var element = document.createElement(tagName);
  if (className !== '') {
    element.className = className;
  }
  if (text !== undefined && text !== null) {
    element.textContent = text;
  }
  return element;
}

function clearEl(element) {
  if (element !== null) {
    element.innerHTML = '';
  }
}

function makeLink(href, text, className) {
  var link = createEl('a', className, text);
  link.href = href;
  return link;
}

function isLoggedIn() {
  return getCurrentUserId() > 0;
}

function requireLogin() {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập để sử dụng chức năng này.');
    window.location = 'login.html';
    return false;
  }
  return true;
}

function requireMod() {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập bằng tài khoản kiểm duyệt viên.');
    window.location = 'login.html';
    return false;
  }
  if (!isModerator()) {
    alert('Chỉ kiểm duyệt viên mới được vào trang này.');
    window.location = 'index.html';
    return false;
  }
  return true;
}

function isFriend(a, b) {
  return getFriendStatus(a, b) === 'accepted';
}

// Kiểm tra quyền xem một bài viết hoặc tài liệu.
// item có các trường: author (hoặc owner), visibility, status.
function canView(item) {
  if (item === null) {
    return false;
  }
  var owner = item.author;
  if (owner === undefined) {
    owner = item.owner;
  }
  var me = getCurrentUserId();
  if (isModerator()) {
    return true;
  }
  if (item.status === 'deleted') {
    return false;
  }
  if (me > 0 && me === owner) {
    return true;
  }
  if (item.status !== 'approved') {
    return false;
  }
  if (item.visibility === 'public') {
    return true;
  }
  if (item.visibility === 'friends' && me > 0 && getFriendStatus(me, owner) === 'accepted') {
    return true;
  }
  return false;
}

function visibilityText(value) {
  if (value === 'friends') {
    return 'Bạn bè';
  }
  if (value === 'me') {
    return 'Chỉ mình tôi';
  }
  return 'Công khai';
}

function statusText(value) {
  if (value === 'approved') {
    return 'Đã duyệt';
  }
  if (value === 'rejected') {
    return 'Bị từ chối';
  }
  if (value === 'needs_edit') {
    return 'Cần chỉnh sửa';
  }
  if (value === 'deleted') {
    return 'Đã xoá';
  }
  return 'Chờ duyệt';
}

function mediaTypeText(value) {
  if (value === 'image') {
    return 'Ảnh';
  }
  if (value === 'video') {
    return 'Video';
  }
  if (value === 'link') {
    return 'Liên kết';
  }
  return 'Không có';
}

function getAuthorName(id) {
  var name = getUserField(id, 'name');
  if (name === '') {
    return 'Người dùng';
  }
  return name;
}

// ---------------------- CHUYỂN TRANG ----------------------
// Dùng localStorage để chọn bài / người dùng thay cho query string.

function openPost(id) {
  setValue('selectedPost', id);
  window.location = 'post.html';
}

function openUser(id) {
  setValue('selectedUser', id);
  window.location = 'profile.html';
}

function selectOwnProfile() {
  setValue('selectedUser', getCurrentUserId());
}

function openEditPost(id) {
  setValue('editPost', id);
  window.location = 'post-form.html';
}

function openEditResource(id) {
  setValue('editResource', id);
  window.location = 'resources.html';
}

function startNewPost() {
  removeValue('editPost');
  window.location = 'post-form.html';
}

function startNewResource() {
  removeValue('editResource');
  window.location = 'resources.html';
}

function logout() {
  removeValue('currentUser');
  removeValue('selectedUser');
  removeValue('editPost');
  removeValue('editResource');
  alert('Bạn đã đăng xuất.');
  window.location = 'index.html';
}

// ---------------------- BÁO CÁO ----------------------

function submitReportFor(targetType, targetId, ownerId) {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập để báo cáo nội dung.');
    return;
  }
  var me = getCurrentUserId();
  if (me === ownerId) {
    alert('Bạn không thể báo cáo nội dung của chính mình.');
    return;
  }
  if (hasOpenReport(me, targetType, targetId)) {
    alert('Bạn đã báo cáo nội dung này và đang chờ xử lý.');
    return;
  }
  var reason = prompt('Nhập lý do báo cáo nội dung này:');
  if (reason === null || reason === '') {
    return;
  }
  var id = nextId('report_count');
  setValue('report_' + id + '_reporter', me);
  setValue('report_' + id + '_targetType', targetType);
  setValue('report_' + id + '_targetId', targetId);
  setValue('report_' + id + '_reason', reason);
  setValue('report_' + id + '_status', 'open');
  alert('Đã gửi báo cáo. Kiểm duyệt viên sẽ xem xét nội dung này.');
}

// ---------------------- HEADER / FOOTER ----------------------

function renderHeader() {
  var header = document.getElementById('site-header');
  if (header === null) {
    return;
  }
  clearEl(header);

  var inner = createEl('div', 'wrapper header-inner', '');
  var brand = makeLink('index.html', 'NTW SPCK', 'brand');
  inner.appendChild(brand);

  var menu = createEl('div', 'menu', '');
  menu.appendChild(makeLink('index.html', 'Trang chủ', 'menu-link'));
  menu.appendChild(makeLink('resources.html', 'Tài liệu', 'menu-link'));

  if (isLoggedIn()) {
    var profileLink = makeLink('profile.html', 'Trang cá nhân', 'menu-link');
    profileLink.setAttribute('onclick', 'selectOwnProfile()');
    menu.appendChild(profileLink);

    if (isModerator()) {
      menu.appendChild(makeLink('mod.html', 'Kiểm duyệt', 'menu-link'));
    }

    var hello = createEl('span', 'menu-hello', 'Xin chào, ' + getCurrentUser().name);
    menu.appendChild(hello);

    var logoutLink = makeLink('#', 'Đăng xuất', 'menu-link');
    logoutLink.setAttribute('onclick', 'logout(); return false;');
    menu.appendChild(logoutLink);
  } else {
    menu.appendChild(makeLink('login.html', 'Đăng nhập', 'menu-link'));
    menu.appendChild(makeLink('register.html', 'Đăng ký', 'menu-link'));
  }

  inner.appendChild(menu);
  inner.appendChild(createEl('div', 'clear', ''));
  header.appendChild(inner);
}

function renderFooter() {
  var footer = document.getElementById('site-footer');
  if (footer === null) {
    return;
  }
  clearEl(footer);
  var inner = createEl('div', 'wrapper footer', '');
  inner.appendChild(createEl('p', '', 'NTW SPCK - Website thảo luận và chia sẻ tài nguyên học tập.'));
  inner.appendChild(createEl('p', '', 'Đồ án môn Nền tảng phát triển web - HTML, CSS, JavaScript thuần.'));
  footer.appendChild(inner);
}

renderHeader();
renderFooter();

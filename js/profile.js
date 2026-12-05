// ============================================================
// profile.js - Trang cá nhân, thống kê, bạn bè, nội dung đã lưu
// ============================================================

function initProfilePage() {
  if (!requireLogin()) {
    return;
  }

  var id = getNumber('selectedUser');
  if (id === 0 || getUser(id) === null) {
    id = getCurrentUserId();
    setValue('selectedUser', id);
  }

  var user = getUser(id);
  if (user === null) {
    return;
  }

  renderProfileHeader(user);
  renderProfileStats(id);
  renderProfileFriendAction(id);
  renderProfileContent(id);

  var editCard = document.getElementById('profile-edit-card');
  var ownSections = document.getElementById('profile-own-sections');

  if (id === getCurrentUserId()) {
    if (editCard !== null) {
      editCard.style.display = 'block';
    }
    if (ownSections !== null) {
      ownSections.style.display = 'block';
    }
    document.getElementById('pe-name').value = user.name;
    document.getElementById('pe-bio').value = user.bio;
    renderFriendLists(id);
    renderSavedResources(id);
  } else {
    if (editCard !== null) {
      editCard.style.display = 'none';
    }
    if (ownSections !== null) {
      ownSections.style.display = 'none';
    }
  }
}

function renderProfileHeader(user) {
  var box = document.getElementById('profile-header');
  if (box === null) {
    return;
  }
  clearEl(box);

  box.appendChild(createEl('div', 'avatar', 'SV'));

  var info = createEl('div', '', '');
  info.appendChild(createEl('h1', 'profile-name', user.name));
  info.appendChild(createEl('p', 'meta', '@' + user.username + ' - ' + (user.role === 'mod' ? 'Kiểm duyệt viên' : 'Thành viên')));
  info.appendChild(createEl('p', '', user.bio));
  box.appendChild(info);
  box.appendChild(createEl('div', 'clear', ''));
}

function renderProfileStats(userId) {
  var postTotal = 0;
  var resourceTotal = 0;
  var likeTotal = 0;
  var own = userId === getCurrentUserId();

  for (var i = 1; i <= getPostCount(); i++) {
    var post = getPost(i);
    if (post === null || post.status === 'deleted') {
      continue;
    }
    if (post.author !== userId) {
      continue;
    }
    if (own || canView(post)) {
      postTotal++;
      likeTotal = likeTotal + countReactions('post', post.id, 'like');
    }
  }

  for (var j = 1; j <= getResourceCount(); j++) {
    var resource = getResource(j);
    if (resource === null || resource.status === 'deleted') {
      continue;
    }
    if (resource.owner !== userId) {
      continue;
    }
    if (own || canView(resource)) {
      resourceTotal++;
    }
  }

  for (var k = 1; k <= getCommentCount(); k++) {
    var comment = getComment(k);
    if (comment !== null && comment.author === userId) {
      likeTotal = likeTotal + countReactions('comment', comment.id, 'like');
    }
  }

  document.getElementById('pstat-posts').textContent = postTotal;
  document.getElementById('pstat-resources').textContent = resourceTotal;
  document.getElementById('pstat-friends').textContent = countFriends(userId);
  document.getElementById('pstat-likes').textContent = likeTotal;
}

function renderProfileFriendAction(targetId) {
  var box = document.getElementById('profile-friend-action');
  if (box === null) {
    return;
  }
  clearEl(box);

  var me = getCurrentUserId();

  if (targetId === me) {
    box.appendChild(createEl('p', 'muted', 'Đây là trang cá nhân của bạn.'));
    return;
  }

  var status = getFriendStatus(me, targetId);
  var text = createEl('p', '', '');

  if (status === 'none') {
    text.textContent = 'Bạn và người này chưa kết bạn.';
    box.appendChild(text);
    box.appendChild(makeFriendButton('Gửi lời mời kết bạn', 'sendFriendRequest(' + targetId + ')', 'btn'));
  } else if (status === 'pending_out') {
    text.textContent = 'Bạn đã gửi lời mời kết bạn, đang chờ chấp nhận.';
    box.appendChild(text);
    box.appendChild(makeFriendButton('Huỷ lời mời', 'cancelFriendRequest(' + targetId + ')', 'btn btn-light'));
  } else if (status === 'pending_in') {
    text.textContent = 'Người này đã gửi lời mời kết bạn cho bạn.';
    box.appendChild(text);
    box.appendChild(makeFriendButton('Chấp nhận', 'acceptFriendRequest(' + targetId + ')', 'btn'));
    box.appendChild(makeFriendButton('Từ chối', 'declineFriendRequest(' + targetId + ')', 'btn btn-light'));
  } else {
    text.textContent = 'Hai bạn đã là bạn bè.';
    box.appendChild(text);
    box.appendChild(makeFriendButton('Huỷ kết bạn', 'unfriend(' + targetId + ')', 'btn btn-danger'));
  }
}

function makeFriendButton(text, action, className) {
  var button = createEl('button', className, text);
  button.type = 'button';
  button.setAttribute('onclick', action);
  return button;
}

function sendFriendRequest(targetId) {
  var me = getCurrentUserId();
  if (getFriendStatus(me, targetId) !== 'none') {
    alert('Đã có lời mời hoặc quan hệ bạn bè.');
    return;
  }
  setValue(friendKey(me, targetId), 'pending');
  alert('Đã gửi lời mời kết bạn.');
  initProfilePage();
}

function acceptFriendRequest(targetId) {
  var me = getCurrentUserId();
  if (getFriendStatus(me, targetId) !== 'pending_in') {
    alert('Không có lời mời cần chấp nhận.');
    return;
  }
  setValue(friendKey(targetId, me), 'accepted');
  alert('Hai bạn đã trở thành bạn bè.');
  initProfilePage();
}

function declineFriendRequest(targetId) {
  var me = getCurrentUserId();
  if (getFriendStatus(me, targetId) !== 'pending_in') {
    alert('Không có lời mời cần từ chối.');
    return;
  }
  removeValue(friendKey(targetId, me));
  alert('Đã từ chối lời mời kết bạn.');
  initProfilePage();
}

function cancelFriendRequest(targetId) {
  var me = getCurrentUserId();
  if (getFriendStatus(me, targetId) !== 'pending_out') {
    alert('Không có lời mời đã gửi.');
    return;
  }
  removeValue(friendKey(me, targetId));
  alert('Đã huỷ lời mời kết bạn.');
  initProfilePage();
}

function unfriend(targetId) {
  var me = getCurrentUserId();
  removeValue(friendKey(me, targetId));
  removeValue(friendKey(targetId, me));
  alert('Đã huỷ kết bạn.');
  initProfilePage();
}

function renderFriendLists(userId) {
  var incoming = document.getElementById('incoming-list');
  var outgoing = document.getElementById('outgoing-list');
  var friends = document.getElementById('friend-list');

  clearEl(incoming);
  clearEl(outgoing);
  clearEl(friends);

  var incomingCount = 0;
  var outgoingCount = 0;
  var friendCount = 0;

  for (var i = 1; i <= getUserCount(); i++) {
    if (i === userId) {
      continue;
    }
    var status = getFriendStatus(userId, i);
    var name = getUserField(i, 'name');

    if (status === 'pending_in') {
      var inRow = createEl('div', 'user-line', '');
      inRow.appendChild(createEl('span', '', name + ' '));
      inRow.appendChild(makeFriendButton('Chấp nhận', 'acceptFriendRequest(' + i + ')', 'btn btn-small'));
      inRow.appendChild(makeFriendButton('Từ chối', 'declineFriendRequest(' + i + ')', 'btn btn-light btn-small'));
      incoming.appendChild(inRow);
      incomingCount++;
    }

    if (status === 'pending_out') {
      var outRow = createEl('div', 'user-line', '');
      outRow.appendChild(createEl('span', '', name + ' '));
      outRow.appendChild(makeFriendButton('Huỷ lời mời', 'cancelFriendRequest(' + i + ')', 'btn btn-light btn-small'));
      outgoing.appendChild(outRow);
      outgoingCount++;
    }

    if (status === 'accepted') {
      var friendRow = createEl('div', 'user-line', '');
      var link = makeLink('#', name, '');
      link.setAttribute('onclick', 'openUser(' + i + '); return false;');
      friendRow.appendChild(link);
      friends.appendChild(friendRow);
      friendCount++;
    }
  }

  if (incomingCount === 0) {
    incoming.appendChild(createEl('p', 'empty', 'Không có lời mời đến.'));
  }
  if (outgoingCount === 0) {
    outgoing.appendChild(createEl('p', 'empty', 'Không có lời mời đã gửi.'));
  }
  if (friendCount === 0) {
    friends.appendChild(createEl('p', 'empty', 'Chưa có bạn bè.'));
  }
}

function renderSavedResources(userId) {
  var box = document.getElementById('saved-list');
  if (box === null) {
    return;
  }
  clearEl(box);

  var total = 0;
  for (var i = 1; i <= getResourceCount(); i++) {
    var resource = getResource(i);
    if (resource === null || resource.status === 'deleted') {
      continue;
    }
    if (!isResourceSaved(userId, resource.id)) {
      continue;
    }
    if (!canView(resource)) {
      continue;
    }
    var row = createEl('div', 'user-line', '');
    var link = makeLink(resource.url, resource.title, '');
    link.setAttribute('target', '_blank');
    row.appendChild(link);
    row.appendChild(createEl('span', 'muted', ' (' + resource.type + ') '));
    var removeButton = createEl('button', 'btn btn-light btn-small', 'Bỏ lưu');
    removeButton.type = 'button';
    removeButton.setAttribute('onclick', 'removeSavedResource(' + resource.id + ')');
    row.appendChild(removeButton);
    box.appendChild(row);
    total++;
  }

  if (total === 0) {
    box.appendChild(createEl('p', 'empty', 'Bạn chưa lưu tài liệu nào.'));
  }
}

function removeSavedResource(resourceId) {
  toggleSavedResource(resourceId);
  initProfilePage();
}

function renderProfileContent(userId) {
  var postBox = document.getElementById('profile-posts');
  var resourceBox = document.getElementById('profile-resources');

  clearEl(postBox);
  clearEl(resourceBox);

  var postTotal = 0;
  for (var i = getPostCount(); i >= 1; i--) {
    var post = getPost(i);
    if (post === null || post.status === 'deleted' || post.author !== userId) {
      continue;
    }
    if (!canView(post)) {
      continue;
    }
    var postRow = createEl('div', 'user-line', '');
    var postLink = makeLink('#', post.title, '');
    postLink.setAttribute('onclick', 'openPost(' + post.id + '); return false;');
    postRow.appendChild(postLink);
    postRow.appendChild(createEl('span', 'badge', statusText(post.status)));
    postBox.appendChild(postRow);
    postTotal++;
  }
  if (postTotal === 0) {
    postBox.appendChild(createEl('p', 'empty', 'Chưa có bài viết nào bạn được xem.'));
  }

  var resourceTotal = 0;
  for (var j = getResourceCount(); j >= 1; j--) {
    var resource = getResource(j);
    if (resource === null || resource.status === 'deleted' || resource.owner !== userId) {
      continue;
    }
    if (!canView(resource)) {
      continue;
    }
    var resRow = createEl('div', 'user-line', '');
    var resLink = makeLink(resource.url, resource.title, '');
    resLink.setAttribute('target', '_blank');
    resRow.appendChild(resLink);
    resRow.appendChild(createEl('span', 'badge', resource.type));
    resRow.appendChild(createEl('span', 'badge', statusText(resource.status)));
    resourceBox.appendChild(resRow);
    resourceTotal++;
  }
  if (resourceTotal === 0) {
    resourceBox.appendChild(createEl('p', 'empty', 'Chưa có tài liệu nào bạn được xem.'));
  }
}

function saveProfile() {
  var name = document.getElementById('pe-name').value;
  var bio = document.getElementById('pe-bio').value;
  var message = document.getElementById('profile-message');

  message.textContent = '';

  if (name === '') {
    message.textContent = 'Tên hiển thị không được để trống.';
    return false;
  }

  setUserField(getCurrentUserId(), 'name', name);
  setUserField(getCurrentUserId(), 'bio', bio);
  alert('Đã cập nhật thông tin cá nhân.');
  initProfilePage();
  return false;
}

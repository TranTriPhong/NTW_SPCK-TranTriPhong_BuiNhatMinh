// ============================================================
// posts.js - Trang chủ, chi tiết bài viết, like/dislike, bình luận
// ============================================================

var replyTo = 0;

function postMatches(post, keyword) {
  if (keyword === '') {
    return true;
  }
  var key = keyword.toLowerCase();
  if (post.title.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  if (post.content.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  if (post.tags.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  return false;
}

function countCommentsForPost(postId) {
  var total = 0;
  for (var i = 1; i <= getCommentCount(); i++) {
    var comment = getComment(i);
    if (comment !== null && comment.post === postId) {
      total++;
    }
  }
  return total;
}

function renderPostMedia(post, parent) {
  if (post.mediaType === 'none' || post.mediaUrl === '') {
    return;
  }
  var box = createEl('div', 'media', '');
  if (post.mediaType === 'image') {
    var image = createEl('img', '', '');
    image.src = post.mediaUrl;
    image.alt = post.title;
    image.setAttribute('width', '100%');
    box.appendChild(image);
  } else if (post.mediaType === 'video') {
    var frame = createEl('iframe', '', '');
    frame.src = post.mediaUrl;
    frame.setAttribute('width', '100%');
    frame.setAttribute('height', '315');
    frame.setAttribute('border', '0');
    box.appendChild(frame);
  } else {
    var link = makeLink(post.mediaUrl, 'Mở liên kết đính kèm', '');
    link.setAttribute('target', '_blank');
    box.appendChild(link);
  }
  parent.appendChild(box);
}

function renderReactionButtons(targetType, targetId, parent) {
  var likes = countReactions(targetType, targetId, 'like');
  var dislikes = countReactions(targetType, targetId, 'dislike');

  var likeButton = createEl('button', 'btn btn-light btn-small', 'Thích (' + likes + ')');
  likeButton.type = 'button';
  likeButton.setAttribute('onclick', 'toggleReactionAndRefresh(\'' + targetType + '\', ' + targetId + ', \'like\')');
  parent.appendChild(likeButton);

  var dislikeButton = createEl('button', 'btn btn-light btn-small', 'Không thích (' + dislikes + ')');
  dislikeButton.type = 'button';
  dislikeButton.setAttribute('onclick', 'toggleReactionAndRefresh(\'' + targetType + '\', ' + targetId + ', \'dislike\')');
  parent.appendChild(dislikeButton);

  if (isLoggedIn()) {
    var mine = getUserReaction(targetType, targetId, getCurrentUserId());
    if (mine !== '') {
      parent.appendChild(createEl('span', 'muted', 'Bạn đã chọn: ' + mine));
    }
  }
}

function toggleReactionAndRefresh(targetType, targetId, type) {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập để tương tác.');
    return;
  }
  toggleReaction(targetType, targetId, type);
  if (document.getElementById('post-detail') !== null) {
    renderPostPage();
  } else {
    renderHomePosts();
  }
}

// ---------------------- TRANG CHỦ ----------------------

function renderHomePosts() {
  var list = document.getElementById('home-post-list');
  if (list === null) {
    return;
  }
  clearEl(list);

  var searchInput = document.getElementById('home-search');
  var keyword = '';
  if (searchInput !== null) {
    keyword = searchInput.value;
  }

  var shown = 0;
  for (var i = getPostCount(); i >= 1; i--) {
    var post = getPost(i);
    if (post === null || post.status === 'deleted') {
      continue;
    }
    if (!canView(post)) {
      continue;
    }
    if (!postMatches(post, keyword)) {
      continue;
    }
    renderPostCard(post, list);
    shown++;
  }

  if (shown === 0) {
    list.appendChild(createEl('p', 'empty', 'Không có bài viết phù hợp.'));
  }
}

function renderPostCard(post, parent) {
  var card = createEl('div', 'card', '');

  var titleLink = makeLink('#', post.title, 'post-title');
  titleLink.setAttribute('onclick', 'openPost(' + post.id + '); return false;');
  card.appendChild(titleLink);

  var meta = createEl('div', 'meta', '');
  meta.appendChild(createEl('span', 'badge', visibilityText(post.visibility)));
  if (isLoggedIn() && (getCurrentUserId() === post.author || isModerator())) {
    meta.appendChild(createEl('span', 'badge badge-warn', statusText(post.status)));
  }
  meta.appendChild(document.createTextNode(' Đăng bởi ' + getAuthorName(post.author)));
  card.appendChild(meta);

  card.appendChild(createEl('p', 'post-content', post.content));

  if (post.tags !== '') {
    var tags = createEl('div', 'tags', '');
    tags.appendChild(createEl('span', 'tag', post.tags));
    card.appendChild(tags);
  }

  renderPostMedia(post, card);

  var reactionRow = createEl('div', 'actions', '');
  renderReactionButtons('post', post.id, reactionRow);
  var detailLink = makeLink('#', 'Xem chi tiết (' + countCommentsForPost(post.id) + ' bình luận)', '');
  detailLink.setAttribute('onclick', 'openPost(' + post.id + '); return false;');
  reactionRow.appendChild(detailLink);
  card.appendChild(reactionRow);

  parent.appendChild(card);
}

function runHomeSearch() {
  renderHomePosts();
  return false;
}

function initHomePage() {
  renderHomePosts();

  var userStat = document.getElementById('stat-users');
  var postStat = document.getElementById('stat-posts');
  var resourceStat = document.getElementById('stat-resources');
  if (userStat !== null) {
    userStat.textContent = getUserCount();
  }
  if (postStat !== null) {
    postStat.textContent = getPostCount();
  }
  if (resourceStat !== null) {
    resourceStat.textContent = getResourceCount();
  }

  var hint = document.getElementById('home-login-hint');
  if (hint !== null) {
    if (isLoggedIn()) {
      hint.style.display = 'none';
    } else {
      hint.style.display = 'block';
    }
  }
}

// ---------------------- CHI TIẾT BÀI ----------------------

function renderPostPage() {
  var box = document.getElementById('post-detail');
  if (box === null) {
    return;
  }
  clearEl(box);

  var id = getNumber('selectedPost');
  if (id === 0) {
    box.appendChild(createEl('p', 'empty', 'Chưa chọn bài viết. Hãy quay lại trang chủ.'));
    return;
  }

  var post = getPost(id);
  if (post === null || !canView(post)) {
    box.appendChild(createEl('p', 'empty', 'Không tìm thấy bài viết hoặc bạn không có quyền xem.'));
    return;
  }

  var card = createEl('div', 'card card-highlight', '');

  card.appendChild(createEl('h1', 'post-title', post.title));

  var meta = createEl('div', 'meta', '');
  meta.appendChild(createEl('span', 'badge', visibilityText(post.visibility)));
  meta.appendChild(createEl('span', 'badge badge-warn', statusText(post.status)));
  meta.appendChild(document.createTextNode(' Đăng bởi ' + getAuthorName(post.author)));
  card.appendChild(meta);

  if (post.note !== '' && (getCurrentUserId() === post.author || isModerator())) {
    card.appendChild(createEl('div', 'notice', 'Ghi chú kiểm duyệt: ' + post.note));
  }

  card.appendChild(createEl('p', 'post-content', post.content));

  if (post.tags !== '') {
    var tags = createEl('div', 'tags', '');
    tags.appendChild(createEl('span', 'tag', post.tags));
    card.appendChild(tags);
  }

  renderPostMedia(post, card);

  var reactionRow = createEl('div', 'actions', '');
  renderReactionButtons('post', post.id, reactionRow);
  card.appendChild(reactionRow);

  var actions = createEl('div', 'actions', '');

  if (isLoggedIn() && getCurrentUserId() === post.author) {
    var editButton = createEl('button', 'btn btn-light btn-small', 'Sửa bài');
    editButton.type = 'button';
    editButton.setAttribute('onclick', 'openEditPost(' + post.id + ')');
    actions.appendChild(editButton);
  }

  if (isLoggedIn() && (getCurrentUserId() === post.author || isModerator())) {
    var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá bài');
    deleteButton.type = 'button';
    deleteButton.setAttribute('onclick', 'deletePost(' + post.id + ')');
    actions.appendChild(deleteButton);
  }

  if (isLoggedIn() && getCurrentUserId() !== post.author) {
    var reportButton = createEl('button', 'btn btn-light btn-small', 'Báo cáo');
    reportButton.type = 'button';
    reportButton.setAttribute('onclick', 'reportPost(' + post.id + ')');
    actions.appendChild(reportButton);
  }

  var backLink = makeLink('index.html', 'Quay lại trang chủ', '');
  actions.appendChild(backLink);
  card.appendChild(actions);

  box.appendChild(card);

  renderCommentArea();
  renderComments(post.id);
}

function renderCommentArea() {
  var area = document.getElementById('comment-area');
  if (area === null) {
    return;
  }
  clearEl(area);

  if (!isLoggedIn()) {
    var hint = createEl('div', 'login-hint', 'Bạn cần đăng nhập để bình luận. ');
    hint.appendChild(makeLink('login.html', 'Đăng nhập ngay', ''));
    area.appendChild(hint);
    return;
  }

  if (replyTo > 0) {
    var indicator = createEl('div', 'reply-indicator', 'Đang trả lời bình luận. ');
    var cancelButton = createEl('button', 'btn btn-light btn-small', 'Huỷ trả lời');
    cancelButton.type = 'button';
    cancelButton.setAttribute('onclick', 'cancelReply()');
    indicator.appendChild(cancelButton);
    area.appendChild(indicator);
  }

  var form = createEl('form', '', '');
  form.setAttribute('onsubmit', 'return submitComment()');

  var label = createEl('label', '', 'Nội dung bình luận');
  label.setAttribute('for', 'comment-input');
  form.appendChild(label);

  var textarea = createEl('textarea', '', '');
  textarea.id = 'comment-input';
  textarea.setAttribute('rows', '3');
  textarea.setAttribute('cols', '60');
  form.appendChild(textarea);

  var button = createEl('button', 'btn', 'Gửi bình luận');
  button.type = 'submit';
  form.appendChild(button);

  area.appendChild(form);
}

function submitComment() {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập để bình luận.');
    return false;
  }
  var input = document.getElementById('comment-input');
  if (input === null || input.value === '') {
    alert('Vui lòng nhập nội dung bình luận.');
    return false;
  }

  var postId = getNumber('selectedPost');
  var id = nextId('comment_count');
  setValue('comment_' + id + '_post', postId);
  setValue('comment_' + id + '_author', getCurrentUserId());
  setValue('comment_' + id + '_parent', replyTo);
  setValue('comment_' + id + '_content', input.value);

  replyTo = 0;
  renderPostPage();
  return false;
}

function startReply(commentId) {
  replyTo = commentId;
  renderCommentArea();
}

function cancelReply() {
  replyTo = 0;
  renderCommentArea();
}

function renderComments(postId) {
  var list = document.getElementById('comment-list');
  var countBox = document.getElementById('comment-count');
  if (list === null) {
    return;
  }
  clearEl(list);

  var comments = getCommentsForPost(postId);
  if (countBox !== null) {
    countBox.textContent = 'Bình luận (' + comments.length + ')';
  }

  var roots = 0;
  for (var i = 0; i < comments.length; i++) {
    if (comments[i].parent === 0) {
      renderCommentItem(comments[i], list, false);
      roots++;
    }
  }

  if (roots === 0) {
    list.appendChild(createEl('p', 'empty', 'Chưa có bình luận nào.'));
  }
}

function renderCommentItem(comment, parent, isReply) {
  var className = 'comment';
  if (isReply) {
    className = 'comment reply';
  }
  var item = createEl('div', className, '');

  item.appendChild(createEl('div', 'comment-head', getAuthorName(comment.author)));
  item.appendChild(createEl('p', 'comment-content', comment.content));

  var reactionRow = createEl('div', 'actions', '');
  renderReactionButtons('comment', comment.id, reactionRow);

  if (!isReply && isLoggedIn()) {
    var replyButton = createEl('button', 'btn btn-light btn-small', 'Trả lời');
    replyButton.type = 'button';
    replyButton.setAttribute('onclick', 'startReply(' + comment.id + ')');
    reactionRow.appendChild(replyButton);
  }

  if (isLoggedIn() && (getCurrentUserId() === comment.author || isModerator())) {
    var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá');
    deleteButton.type = 'button';
    deleteButton.setAttribute('onclick', 'deleteComment(' + comment.id + ')');
    reactionRow.appendChild(deleteButton);
  }

  item.appendChild(reactionRow);
  parent.appendChild(item);

  if (!isReply) {
    for (var i = 1; i <= getCommentCount(); i++) {
      var reply = getComment(i);
      if (reply !== null && reply.post === comment.post && reply.parent === comment.id) {
        renderCommentItem(reply, item, true);
      }
    }
  }
}

function deleteComment(commentId) {
  var comment = getComment(commentId);
  if (comment === null) {
    return;
  }
  if (!isLoggedIn() || (getCurrentUserId() !== comment.author && !isModerator())) {
    alert('Bạn không có quyền xoá bình luận này.');
    return;
  }
  if (!confirm('Bạn chắc chắn muốn xoá bình luận này và các trả lời của nó?')) {
    return;
  }

  // Xoá các trả lời trước.
  for (var i = 1; i <= getCommentCount(); i++) {
    var reply = getComment(i);
    if (reply !== null && reply.parent === commentId) {
      removeCommentData(reply.id);
    }
  }
  removeCommentData(commentId);

  if (replyTo === commentId) {
    replyTo = 0;
  }
  renderPostPage();
}

function removeCommentData(commentId) {
  removeValue('comment_' + commentId + '_post');
  removeValue('comment_' + commentId + '_author');
  removeValue('comment_' + commentId + '_parent');
  removeValue('comment_' + commentId + '_content');
  for (var user = 1; user <= getUserCount(); user++) {
    removeValue(reactionKey('comment', commentId, user));
  }
}

function deletePost(postId) {
  var post = getPost(postId);
  if (post === null) {
    return;
  }
  if (!isLoggedIn() || (getCurrentUserId() !== post.author && !isModerator())) {
    alert('Bạn không có quyền xoá bài viết này.');
    return;
  }
  if (!confirm('Bạn chắc chắn muốn xoá bài viết này?')) {
    return;
  }
  setValue('post_' + postId + '_status', 'deleted');
  alert('Đã xoá bài viết.');
  window.location = 'index.html';
}

function reportPost(postId) {
  var post = getPost(postId);
  if (post === null) {
    return;
  }
  submitReportFor('post', postId, post.author);
}

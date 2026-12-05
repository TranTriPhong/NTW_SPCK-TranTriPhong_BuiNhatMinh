// ============================================================
// post-form.js - Đăng bài mới hoặc sửa bài
// ============================================================

function initPostForm() {
  if (!requireLogin()) {
    return;
  }

  var editId = getNumber('editPost');
  if (editId === 0) {
    return;
  }

  var post = getPost(editId);
  if (post === null || getCurrentUserId() !== post.author) {
    alert('Bạn không có quyền sửa bài viết này.');
    removeValue('editPost');
    window.location = 'index.html';
    return;
  }

  document.getElementById('pf-title').value = post.title;
  document.getElementById('pf-content').value = post.content;
  document.getElementById('pf-tags').value = post.tags;
  document.getElementById('pf-media-type').value = post.mediaType;
  document.getElementById('pf-media-url').value = post.mediaUrl;
  document.getElementById('pf-visibility').value = post.visibility;

  document.getElementById('post-form-title').textContent = 'Sửa bài viết';
  document.getElementById('post-form-note').textContent = 'Khi lưu, bài viết sẽ quay về trạng thái chờ duyệt.';
}

function savePost() {
  if (!requireLogin()) {
    return false;
  }

  var title = document.getElementById('pf-title').value;
  var content = document.getElementById('pf-content').value;
  var tags = document.getElementById('pf-tags').value;
  var mediaType = document.getElementById('pf-media-type').value;
  var mediaUrl = document.getElementById('pf-media-url').value;
  var visibility = document.getElementById('pf-visibility').value;
  var message = document.getElementById('pf-message');

  message.textContent = '';

  if (title === '' || content === '') {
    message.textContent = 'Vui lòng nhập tiêu đề và nội dung bài viết.';
    return false;
  }

  if (mediaType !== 'none' && mediaUrl === '') {
    message.textContent = 'Vui lòng nhập đường dẫn cho ảnh, video hoặc liên kết đính kèm.';
    return false;
  }

  if (mediaUrl !== '' && mediaUrl.indexOf('http') !== 0) {
    message.textContent = 'Đường dẫn phải bắt đầu bằng http hoặc https.';
    return false;
  }

  var editId = getNumber('editPost');
  var postId = editId;

  if (editId > 0) {
    var oldPost = getPost(editId);
    if (oldPost === null || getCurrentUserId() !== oldPost.author) {
      message.textContent = 'Bạn không có quyền sửa bài viết này.';
      return false;
    }
  } else {
    postId = nextId('post_count');
    setValue('post_' + postId + '_author', getCurrentUserId());
    setValue('post_' + postId + '_status', 'pending');
    setValue('post_' + postId + '_note', '');
  }

  setValue('post_' + postId + '_title', title);
  setValue('post_' + postId + '_content', content);
  setValue('post_' + postId + '_tags', tags);
  setValue('post_' + postId + '_mediaType', mediaType);
  setValue('post_' + postId + '_mediaUrl', mediaUrl);
  setValue('post_' + postId + '_visibility', visibility);
  setValue('post_' + postId + '_status', 'pending');
  setValue('post_' + postId + '_note', '');

  removeValue('editPost');
  setValue('selectedPost', postId);
  alert('Đã lưu bài viết. Bài viết đang chờ kiểm duyệt.');
  window.location = 'post.html';
  return false;
}

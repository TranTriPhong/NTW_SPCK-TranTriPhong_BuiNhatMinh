// ============================================================
// storage.js - Kho dữ liệu đơn giản bằng localStorage
// Mỗi trường của mỗi bản ghi là một key riêng, dạng:
//   user_1_username, post_2_title, comment_3_content, ...
// Cách làm này chỉ dùng setItem/getItem/removeItem - đúng kiến thức PDF.
// ============================================================

function getValue(key, fallback) {
  var value = localStorage.getItem(key);
  if (value === null) {
    return fallback;
  }
  return value;
}

function setValue(key, value) {
  localStorage.setItem(key, '' + value);
}

function removeValue(key) {
  localStorage.removeItem(key);
}

function getNumber(key) {
  var raw = localStorage.getItem(key);
  if (raw === null || raw === '') {
    return 0;
  }
  return raw - 0;
}

function nextId(countKey) {
  var id = getNumber(countKey) + 1;
  setValue(countKey, id);
  return id;
}

// ---------------------- NGƯỜI DÙNG ----------------------

function getUserCount() {
  return getNumber('user_count');
}

function getUserField(id, field) {
  return getValue('user_' + id + '_' + field, '');
}

function setUserField(id, field, value) {
  setValue('user_' + id + '_' + field, value);
}

function getUser(id) {
  if (id < 1 || id > getUserCount()) {
    return null;
  }
  return {
    id: id,
    username: getUserField(id, 'username'),
    password: getUserField(id, 'password'),
    name: getUserField(id, 'name'),
    role: getUserField(id, 'role'),
    bio: getUserField(id, 'bio')
  };
}

function getCurrentUserId() {
  return getNumber('currentUser');
}

function getCurrentUser() {
  return getUser(getCurrentUserId());
}

function isModerator() {
  var user = getCurrentUser();
  if (user === null) {
    return false;
  }
  return user.role === 'mod';
}

// ---------------------- BÀI VIẾT ----------------------

function getPostCount() {
  return getNumber('post_count');
}

function getPost(id) {
  if (id < 1 || id > getPostCount()) {
    return null;
  }
  if (localStorage.getItem('post_' + id + '_title') === null) {
    return null;
  }
  return {
    id: id,
    author: getNumber('post_' + id + '_author'),
    title: getValue('post_' + id + '_title', ''),
    content: getValue('post_' + id + '_content', ''),
    tags: getValue('post_' + id + '_tags', ''),
    mediaType: getValue('post_' + id + '_mediaType', 'none'),
    mediaUrl: getValue('post_' + id + '_mediaUrl', ''),
    visibility: getValue('post_' + id + '_visibility', 'public'),
    status: getValue('post_' + id + '_status', 'pending'),
    note: getValue('post_' + id + '_note', '')
  };
}

function getAllPosts() {
  var list = [];
  for (var i = 1; i <= getPostCount(); i++) {
    var post = getPost(i);
    if (post !== null) {
      list[list.length] = post;
    }
  }
  return list;
}

// ---------------------- BÌNH LUẬN ----------------------

function getCommentCount() {
  return getNumber('comment_count');
}

function getComment(id) {
  if (id < 1 || id > getCommentCount()) {
    return null;
  }
  if (localStorage.getItem('comment_' + id + '_post') === null) {
    return null;
  }
  return {
    id: id,
    post: getNumber('comment_' + id + '_post'),
    author: getNumber('comment_' + id + '_author'),
    parent: getNumber('comment_' + id + '_parent'),
    content: getValue('comment_' + id + '_content', '')
  };
}

function getCommentsForPost(postId) {
  var list = [];
  for (var i = 1; i <= getCommentCount(); i++) {
    var comment = getComment(i);
    if (comment !== null && comment.post === postId) {
      list[list.length] = comment;
    }
  }
  return list;
}

// ---------------------- TÀI LIỆU ----------------------

function getResourceCount() {
  return getNumber('resource_count');
}

function getResource(id) {
  if (id < 1 || id > getResourceCount()) {
    return null;
  }
  if (localStorage.getItem('resource_' + id + '_title') === null) {
    return null;
  }
  return {
    id: id,
    owner: getNumber('resource_' + id + '_owner'),
    title: getValue('resource_' + id + '_title', ''),
    description: getValue('resource_' + id + '_description', ''),
    type: getValue('resource_' + id + '_type', 'Tài liệu'),
    subject: getValue('resource_' + id + '_subject', 'Lập trình'),
    url: getValue('resource_' + id + '_url', ''),
    visibility: getValue('resource_' + id + '_visibility', 'public'),
    status: getValue('resource_' + id + '_status', 'pending'),
    note: getValue('resource_' + id + '_note', '')
  };
}

function getAllResources() {
  var list = [];
  for (var i = 1; i <= getResourceCount(); i++) {
    var resource = getResource(i);
    if (resource !== null) {
      list[list.length] = resource;
    }
  }
  return list;
}

// ---------------------- LIKE / DISLIKE ----------------------

function reactionKey(targetType, targetId, userId) {
  return 'react_' + targetType + '_' + targetId + '_' + userId;
}

function getUserReaction(targetType, targetId, userId) {
  return getValue(reactionKey(targetType, targetId, userId), '');
}

function countReactions(targetType, targetId, type) {
  var total = 0;
  for (var user = 1; user <= getUserCount(); user++) {
    if (getUserReaction(targetType, targetId, user) === type) {
      total++;
    }
  }
  return total;
}

function toggleReaction(targetType, targetId, type) {
  var userId = getCurrentUserId();
  if (userId === 0) {
    return;
  }
  var key = reactionKey(targetType, targetId, userId);
  var oldType = getValue(key, '');
  if (oldType === type) {
    removeValue(key);
  } else {
    setValue(key, type);
  }
}

// ---------------------- LƯU TÀI LIỆU ----------------------

function savedKey(userId, resourceId) {
  return 'saved_' + userId + '_resource_' + resourceId;
}

function isResourceSaved(userId, resourceId) {
  return getValue(savedKey(userId, resourceId), '') === '1';
}

function toggleSavedResource(resourceId) {
  var userId = getCurrentUserId();
  if (userId === 0) {
    return;
  }
  var key = savedKey(userId, resourceId);
  if (getValue(key, '') === '1') {
    removeValue(key);
  } else {
    setValue(key, '1');
  }
}

// ---------------------- BẠN BÈ ----------------------

function friendKey(a, b) {
  return 'friend_' + a + '_' + b;
}

function getFriendStatus(a, b) {
  if (a === b) {
    return 'none';
  }
  if (getValue(friendKey(a, b), '') === 'accepted' || getValue(friendKey(b, a), '') === 'accepted') {
    return 'accepted';
  }
  if (getValue(friendKey(a, b), '') === 'pending') {
    return 'pending_out';
  }
  if (getValue(friendKey(b, a), '') === 'pending') {
    return 'pending_in';
  }
  return 'none';
}

function countFriends(userId) {
  var total = 0;
  for (var other = 1; other <= getUserCount(); other++) {
    if (other !== userId && getFriendStatus(userId, other) === 'accepted') {
      total++;
    }
  }
  return total;
}

// ---------------------- BÁO CÁO ----------------------

function getReportCount() {
  return getNumber('report_count');
}

function getReport(id) {
  if (id < 1 || id > getReportCount()) {
    return null;
  }
  if (localStorage.getItem('report_' + id + '_reporter') === null) {
    return null;
  }
  return {
    id: id,
    reporter: getNumber('report_' + id + '_reporter'),
    targetType: getValue('report_' + id + '_targetType', 'post'),
    targetId: getNumber('report_' + id + '_targetId'),
    reason: getValue('report_' + id + '_reason', ''),
    status: getValue('report_' + id + '_status', 'open')
  };
}

function getAllReports() {
  var list = [];
  for (var i = 1; i <= getReportCount(); i++) {
    var report = getReport(i);
    if (report !== null) {
      list[list.length] = report;
    }
  }
  return list;
}

function hasOpenReport(reporterId, targetType, targetId) {
  for (var i = 1; i <= getReportCount(); i++) {
    var report = getReport(i);
    if (report !== null && report.reporter === reporterId && report.targetType === targetType && report.targetId === targetId && report.status === 'open') {
      return true;
    }
  }
  return false;
}

// ---------------------- DỮ LIỆU MẪU ----------------------

function initData() {
  if (localStorage.getItem('user_count') !== null) {
    return;
  }

  setValue('user_count', 4);

  setValue('user_1_username', 'mod');
  setValue('user_1_password', '123456');
  setValue('user_1_name', 'Người kiểm duyệt');
  setValue('user_1_role', 'mod');
  setValue('user_1_bio', 'Tài khoản kiểm duyệt viên của diễn đàn.');

  setValue('user_2_username', 'an');
  setValue('user_2_password', '123456');
  setValue('user_2_name', 'Nguyễn Hoàng An');
  setValue('user_2_role', 'user');
  setValue('user_2_bio', 'Sinh viên năm 2, thích JavaScript và thiết kế web.');

  setValue('user_3_username', 'binh');
  setValue('user_3_password', '123456');
  setValue('user_3_name', 'Trần Đức Bình');
  setValue('user_3_role', 'user');
  setValue('user_3_bio', 'Đang học cấu trúc dữ liệu và cơ sở dữ liệu.');

  setValue('user_4_username', 'chi');
  setValue('user_4_password', '123456');
  setValue('user_4_name', 'Lê Thu Chi');
  setValue('user_4_role', 'user');
  setValue('user_4_bio', 'Quan tâm đến tài liệu ôn thi và mẹo học nhóm.');

  setValue('post_count', 6);

  setValue('post_1_author', 2);
  setValue('post_1_title', 'Lộ trình học JavaScript cho người mới');
  setValue('post_1_content', 'Mình chia sẻ lộ trình học JavaScript từ biến, hàm, vòng lặp đến DOM. Các bạn nên thực hành mỗi ngày một bài nhỏ để nhớ lâu hơn.');
  setValue('post_1_tags', 'javascript, lập trình, lộ trình');
  setValue('post_1_mediaType', 'none');
  setValue('post_1_mediaUrl', '');
  setValue('post_1_visibility', 'public');
  setValue('post_1_status', 'approved');
  setValue('post_1_note', '');

  setValue('post_2_author', 3);
  setValue('post_2_title', 'Kinh nghiệm làm đồ án nhóm hiệu quả');
  setValue('post_2_content', 'Nhóm mình chia việc theo từng trang, mỗi bạn phụ trách một phần rồi ghép lại. Buổi họp ngắn mỗi tuần giúp tiến độ đều hơn.');
  setValue('post_2_tags', 'đồ án, làm nhóm, kinh nghiệm');
  setValue('post_2_mediaType', 'none');
  setValue('post_2_mediaUrl', '');
  setValue('post_2_visibility', 'public');
  setValue('post_2_status', 'approved');
  setValue('post_2_note', '');

  setValue('post_3_author', 2);
  setValue('post_3_title', 'Ôn thi Cấu trúc dữ liệu: các dạng bài thường gặp');
  setValue('post_3_content', 'Mình tổng hợp các dạng bài về mảng, danh sách liên kết, ngăn xếp và hàng đợi. Ai cần thì cùng trao đổi thêm nhé.');
  setValue('post_3_tags', 'cấu trúc dữ liệu, ôn thi');
  setValue('post_3_mediaType', 'none');
  setValue('post_3_mediaUrl', '');
  setValue('post_3_visibility', 'public');
  setValue('post_3_status', 'approved');
  setValue('post_3_note', '');

  setValue('post_4_author', 2);
  setValue('post_4_title', 'Nhật ký học tập tuần này');
  setValue('post_4_content', 'Tuần này mình hoàn thành xong phần DOM và form validation. Bài tập nhỏ là làm lại trang đăng nhập bằng JavaScript thuần.');
  setValue('post_4_tags', 'nhật ký, học tập');
  setValue('post_4_mediaType', 'none');
  setValue('post_4_mediaUrl', '');
  setValue('post_4_visibility', 'friends');
  setValue('post_4_status', 'approved');
  setValue('post_4_note', '');

  setValue('post_5_author', 2);
  setValue('post_5_title', 'Ghi chú cá nhân về bài giảng CSS');
  setValue('post_5_content', 'Ghi chú riêng: ôn lại box model, margin, padding, float và position trước buổi kiểm tra.');
  setValue('post_5_tags', 'css, ghi chú');
  setValue('post_5_mediaType', 'none');
  setValue('post_5_mediaUrl', '');
  setValue('post_5_visibility', 'me');
  setValue('post_5_status', 'approved');
  setValue('post_5_note', '');

  setValue('post_6_author', 3);
  setValue('post_6_title', 'Cách dùng bảng trong HTML');
  setValue('post_6_content', 'Mình đang tập làm bảng bằng table, tr, th, td. Bài viết đang chờ kiểm duyệt để bổ sung ví dụ đầy đủ hơn.');
  setValue('post_6_tags', 'html, bảng');
  setValue('post_6_mediaType', 'none');
  setValue('post_6_mediaUrl', '');
  setValue('post_6_visibility', 'public');
  setValue('post_6_status', 'pending');
  setValue('post_6_note', '');

  setValue('comment_count', 3);

  setValue('comment_1_post', 1);
  setValue('comment_1_author', 3);
  setValue('comment_1_parent', 0);
  setValue('comment_1_content', 'Bài viết rất hữu ích, cảm ơn bạn đã chia sẻ.');

  setValue('comment_2_post', 1);
  setValue('comment_2_author', 2);
  setValue('comment_2_parent', 1);
  setValue('comment_2_content', 'Cảm ơn bạn, mình sẽ viết tiếp phần DOM.');

  setValue('comment_3_post', 2);
  setValue('comment_3_author', 4);
  setValue('comment_3_parent', 0);
  setValue('comment_3_content', 'Nhóm mình cũng đang áp dụng cách chia việc này.');

  setValue('resource_count', 4);

  setValue('resource_1_owner', 2);
  setValue('resource_1_title', 'Giáo trình JavaScript cơ bản');
  setValue('resource_1_description', 'Tài liệu nhập môn JavaScript: biến, hàm, vòng lặp và DOM.');
  setValue('resource_1_type', 'Tài liệu');
  setValue('resource_1_subject', 'Lập trình');
  setValue('resource_1_url', 'https://developer.mozilla.org/vi/docs/Web/JavaScript');
  setValue('resource_1_visibility', 'public');
  setValue('resource_1_status', 'approved');
  setValue('resource_1_note', '');

  setValue('resource_2_owner', 3);
  setValue('resource_2_title', 'Slide Cấu trúc dữ liệu');
  setValue('resource_2_description', 'Slide tóm tắt mảng, danh sách liên kết, ngăn xếp và hàng đợi.');
  setValue('resource_2_type', 'Slide');
  setValue('resource_2_subject', 'Cấu trúc dữ liệu');
  setValue('resource_2_url', 'https://example.com/slide-cau-truc-du-lieu');
  setValue('resource_2_visibility', 'public');
  setValue('resource_2_status', 'approved');
  setValue('resource_2_note', '');

  setValue('resource_3_owner', 2);
  setValue('resource_3_title', 'Đề thi tham khảo môn Cơ sở dữ liệu');
  setValue('resource_3_description', 'Đề tham khảo do nhóm mình sưu tầm, dùng để ôn tập.');
  setValue('resource_3_type', 'Đề thi');
  setValue('resource_3_subject', 'Cơ sở dữ liệu');
  setValue('resource_3_url', 'https://example.com/de-thi-co-so-du-lieu');
  setValue('resource_3_visibility', 'friends');
  setValue('resource_3_status', 'approved');
  setValue('resource_3_note', '');

  setValue('resource_4_owner', 3);
  setValue('resource_4_title', 'Video CSS cơ bản');
  setValue('resource_4_description', 'Video hướng dẫn selector, box model và float.');
  setValue('resource_4_type', 'Video');
  setValue('resource_4_subject', 'Lập trình');
  setValue('resource_4_url', 'https://example.com/video-css');
  setValue('resource_4_visibility', 'public');
  setValue('resource_4_status', 'pending');
  setValue('resource_4_note', '');

  setValue('friend_2_3', 'accepted');
  setValue('friend_4_2', 'pending');

  setValue('saved_2_resource_1', '1');

  setValue('report_count', 1);
  setValue('report_1_reporter', 4);
  setValue('report_1_targetType', 'post');
  setValue('report_1_targetId', 2);
  setValue('report_1_reason', 'Nội dung chưa phù hợp với chủ đề học tập.');
  setValue('report_1_status', 'open');
}

initData();

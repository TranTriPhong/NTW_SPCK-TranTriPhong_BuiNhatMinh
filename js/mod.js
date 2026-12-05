// ============================================================
// mod.js - Trang kiểm duyệt: thống kê, duyệt bài/tài liệu,
// xử lý báo cáo.
// ============================================================

function initModPage() {
  if (!requireMod()) {
    return;
  }
  renderModStats();
  renderPendingPosts();
  renderPendingResources();
  renderOpenReports();
}

function renderModStats() {
  var body = document.getElementById('mod-stats-body');
  if (body === null) {
    return;
  }
  clearEl(body);

  var postTotal = 0;
  for (var i = 1; i <= getPostCount(); i++) {
    var post = getPost(i);
    if (post !== null && post.status !== 'deleted') {
      postTotal++;
    }
  }

  var resourceTotal = 0;
  for (var j = 1; j <= getResourceCount(); j++) {
    var resource = getResource(j);
    if (resource !== null && resource.status !== 'deleted') {
      resourceTotal++;
    }
  }

  var commentTotal = 0;
  for (var k = 1; k <= getCommentCount(); k++) {
    if (getComment(k) !== null) {
      commentTotal++;
    }
  }

  var openReportTotal = 0;
  for (var r = 1; r <= getReportCount(); r++) {
    var report = getReport(r);
    if (report !== null && report.status === 'open') {
      openReportTotal++;
    }
  }

  addStatRow(body, 'Người dùng', getUserCount());
  addStatRow(body, 'Bài viết', postTotal);
  addStatRow(body, 'Tài liệu', resourceTotal);
  addStatRow(body, 'Bình luận', commentTotal);
  addStatRow(body, 'Báo cáo đang mở', openReportTotal);
}

function addStatRow(body, label, value) {
  var row = createEl('tr', '', '');
  row.appendChild(createEl('td', '', label));
  row.appendChild(createEl('td', '', value));
  body.appendChild(row);
}

function renderPendingPosts() {
  var box = document.getElementById('pending-posts');
  if (box === null) {
    return;
  }
  clearEl(box);

  var total = 0;
  for (var i = 1; i <= getPostCount(); i++) {
    var post = getPost(i);
    if (post === null || post.status !== 'pending') {
      continue;
    }
    var card = createEl('div', 'card', '');
    card.appendChild(createEl('h3', '', post.title));
    card.appendChild(createEl('p', 'meta', 'Tác giả: ' + getAuthorName(post.author) + ' - ' + visibilityText(post.visibility)));
    card.appendChild(createEl('p', '', post.content));
    card.appendChild(buildPostModActions(post.id));
    box.appendChild(card);
    total++;
  }

  if (total === 0) {
    box.appendChild(createEl('p', 'empty', 'Không có bài viết chờ duyệt.'));
  }
}

function buildPostModActions(postId) {
  var actions = createEl('div', 'actions', '');

  var viewButton = createEl('button', 'btn btn-light btn-small', 'Xem chi tiết');
  viewButton.type = 'button';
  viewButton.setAttribute('onclick', 'openPost(' + postId + ')');
  actions.appendChild(viewButton);

  var approveButton = createEl('button', 'btn btn-small', 'Duyệt');
  approveButton.type = 'button';
  approveButton.setAttribute('onclick', 'moderatePost(' + postId + ', \'approved\')');
  actions.appendChild(approveButton);

  var editButton = createEl('button', 'btn btn-light btn-small', 'Yêu cầu sửa');
  editButton.type = 'button';
  editButton.setAttribute('onclick', 'moderatePost(' + postId + ', \'needs_edit\')');
  actions.appendChild(editButton);

  var rejectButton = createEl('button', 'btn btn-danger btn-small', 'Từ chối');
  rejectButton.type = 'button';
  rejectButton.setAttribute('onclick', 'moderatePost(' + postId + ', \'rejected\')');
  actions.appendChild(rejectButton);

  var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá');
  deleteButton.type = 'button';
  deleteButton.setAttribute('onclick', 'moderatePost(' + postId + ', \'deleted\')');
  actions.appendChild(deleteButton);

  return actions;
}

function moderatePost(postId, status) {
  if (status === 'deleted') {
    if (!confirm('Bạn chắc chắn muốn xoá bài viết này?')) {
      return;
    }
    setValue('post_' + postId + '_status', 'deleted');
    alert('Đã xoá bài viết.');
    initModPage();
    return;
  }

  var note = '';
  if (status === 'needs_edit' || status === 'rejected') {
    note = prompt('Nhập ghi chú cho tác giả:');
    if (note === null || note === '') {
      return;
    }
  }

  setValue('post_' + postId + '_status', status);
  setValue('post_' + postId + '_note', note);
  alert('Đã cập nhật trạng thái bài viết.');
  initModPage();
}

function renderPendingResources() {
  var box = document.getElementById('pending-resources');
  if (box === null) {
    return;
  }
  clearEl(box);

  var total = 0;
  for (var i = 1; i <= getResourceCount(); i++) {
    var resource = getResource(i);
    if (resource === null || resource.status !== 'pending') {
      continue;
    }
    var card = createEl('div', 'card', '');
    card.appendChild(createEl('h3', '', resource.title));
    card.appendChild(createEl('p', 'meta', 'Chủ sở hữu: ' + getAuthorName(resource.owner) + ' - ' + resource.type + ' - ' + resource.subject));
    card.appendChild(createEl('p', '', resource.description));

    var link = makeLink(resource.url, 'Mở tài liệu', '');
    link.setAttribute('target', '_blank');
    card.appendChild(link);

    card.appendChild(buildResourceModActions(resource.id));
    box.appendChild(card);
    total++;
  }

  if (total === 0) {
    box.appendChild(createEl('p', 'empty', 'Không có tài liệu chờ duyệt.'));
  }
}

function buildResourceModActions(resourceId) {
  var actions = createEl('div', 'actions', '');

  var approveButton = createEl('button', 'btn btn-small', 'Duyệt');
  approveButton.type = 'button';
  approveButton.setAttribute('onclick', 'moderateResource(' + resourceId + ', \'approved\')');
  actions.appendChild(approveButton);

  var editButton = createEl('button', 'btn btn-light btn-small', 'Yêu cầu sửa');
  editButton.type = 'button';
  editButton.setAttribute('onclick', 'moderateResource(' + resourceId + ', \'needs_edit\')');
  actions.appendChild(editButton);

  var rejectButton = createEl('button', 'btn btn-danger btn-small', 'Từ chối');
  rejectButton.type = 'button';
  rejectButton.setAttribute('onclick', 'moderateResource(' + resourceId + ', \'rejected\')');
  actions.appendChild(rejectButton);

  var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá');
  deleteButton.type = 'button';
  deleteButton.setAttribute('onclick', 'moderateResource(' + resourceId + ', \'deleted\')');
  actions.appendChild(deleteButton);

  return actions;
}

function moderateResource(resourceId, status) {
  if (status === 'deleted') {
    if (!confirm('Bạn chắc chắn muốn xoá tài liệu này?')) {
      return;
    }
    setValue('resource_' + resourceId + '_status', 'deleted');
    alert('Đã xoá tài liệu.');
    initModPage();
    return;
  }

  var note = '';
  if (status === 'needs_edit' || status === 'rejected') {
    note = prompt('Nhập ghi chú cho chủ tài liệu:');
    if (note === null || note === '') {
      return;
    }
  }

  setValue('resource_' + resourceId + '_status', status);
  setValue('resource_' + resourceId + '_note', note);
  alert('Đã cập nhật trạng thái tài liệu.');
  initModPage();
}

function renderOpenReports() {
  var box = document.getElementById('open-reports');
  if (box === null) {
    return;
  }
  clearEl(box);

  var total = 0;
  for (var i = 1; i <= getReportCount(); i++) {
    var report = getReport(i);
    if (report === null || report.status !== 'open') {
      continue;
    }

    var card = createEl('div', 'card', '');
    var targetName = 'Nội dung đã bị xoá';
    if (report.targetType === 'post') {
      var post = getPost(report.targetId);
      if (post !== null) {
        targetName = post.title;
      }
    } else {
      var resource = getResource(report.targetId);
      if (resource !== null) {
        targetName = resource.title;
      }
    }

    card.appendChild(createEl('h3', '', 'Báo cáo: ' + targetName));
    card.appendChild(createEl('p', 'meta', 'Người báo cáo: ' + getAuthorName(report.reporter) + ' - Loại: ' + (report.targetType === 'post' ? 'Bài viết' : 'Tài liệu')));
    card.appendChild(createEl('p', '', 'Lý do: ' + report.reason));

    var actions = createEl('div', 'actions', '');

    if (report.targetType === 'post') {
      var viewButton = createEl('button', 'btn btn-light btn-small', 'Xem bài');
      viewButton.type = 'button';
      viewButton.setAttribute('onclick', 'openPost(' + report.targetId + ')');
      actions.appendChild(viewButton);
    } else {
      var resource = getResource(report.targetId);
      if (resource !== null) {
        var link = makeLink(resource.url, 'Mở tài liệu', '');
        link.setAttribute('target', '_blank');
        actions.appendChild(link);
      }
    }

    var resolveButton = createEl('button', 'btn btn-small', 'Đã xử lý');
    resolveButton.type = 'button';
    resolveButton.setAttribute('onclick', 'markReport(' + report.id + ', \'resolved\')');
    actions.appendChild(resolveButton);

    var dismissButton = createEl('button', 'btn btn-light btn-small', 'Bỏ qua');
    dismissButton.type = 'button';
    dismissButton.setAttribute('onclick', 'markReport(' + report.id + ', \'dismissed\')');
    actions.appendChild(dismissButton);

    var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá nội dung');
    deleteButton.type = 'button';
    deleteButton.setAttribute('onclick', 'deleteReportedContent(' + report.id + ')');
    actions.appendChild(deleteButton);

    card.appendChild(actions);
    box.appendChild(card);
    total++;
  }

  if (total === 0) {
    box.appendChild(createEl('p', 'empty', 'Không có báo cáo đang mở.'));
  }
}

function markReport(reportId, status) {
  setValue('report_' + reportId + '_status', status);
  alert('Đã cập nhật trạng thái báo cáo.');
  initModPage();
}

function deleteReportedContent(reportId) {
  var report = getReport(reportId);
  if (report === null) {
    return;
  }
  if (!confirm('Bạn chắc chắn muốn xoá nội dung bị báo cáo?')) {
    return;
  }
  if (report.targetType === 'post') {
    setValue('post_' + report.targetId + '_status', 'deleted');
  } else {
    setValue('resource_' + report.targetId + '_status', 'deleted');
  }
  setValue('report_' + reportId + '_status', 'resolved');
  alert('Đã xoá nội dung và đánh dấu báo cáo đã xử lý.');
  initModPage();
}

// ============================================================
// resources.js - Kho tài liệu: thêm, sửa, xoá, tìm, lọc,
// sắp xếp, lưu/bỏ lưu, báo cáo.
// ============================================================

function initResourcesPage() {
  var formCard = document.getElementById('resource-form-card');
  var loginHint = document.getElementById('resource-login-hint');

  if (!isLoggedIn()) {
    if (formCard !== null) {
      formCard.style.display = 'none';
    }
    if (loginHint !== null) {
      loginHint.style.display = 'block';
    }
  } else {
    if (formCard !== null) {
      formCard.style.display = 'block';
    }
    if (loginHint !== null) {
      loginHint.style.display = 'none';
    }
  }

  var editId = getNumber('editResource');
  if (editId > 0 && isLoggedIn()) {
    var resource = getResource(editId);
    if (resource === null || (getCurrentUserId() !== resource.owner && !isModerator())) {
      alert('Bạn không có quyền sửa tài liệu này.');
      removeValue('editResource');
    } else {
      document.getElementById('rf-title').value = resource.title;
      document.getElementById('rf-description').value = resource.description;
      document.getElementById('rf-type').value = resource.type;
      document.getElementById('rf-subject').value = resource.subject;
      document.getElementById('rf-url').value = resource.url;
      document.getElementById('rf-visibility').value = resource.visibility;
      document.getElementById('resource-form-title').textContent = 'Sửa tài liệu';
      document.getElementById('rf-submit').textContent = 'Lưu thay đổi';
      document.getElementById('resource-edit-note').style.display = 'block';
    }
  }

  renderResourceList();
}

function resourceMatches(resource, keyword) {
  if (keyword === '') {
    return true;
  }
  var key = keyword.toLowerCase();
  if (resource.title.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  if (resource.description.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  if (resource.subject.toLowerCase().indexOf(key) !== -1) {
    return true;
  }
  return false;
}

function renderResourceList() {
  var box = document.getElementById('resource-list');
  if (box === null) {
    return;
  }
  clearEl(box);

  var searchInput = document.getElementById('resource-search');
  var subjectInput = document.getElementById('resource-subject');
  var typeInput = document.getElementById('resource-type');
  var sortInput = document.getElementById('resource-sort');

  var keyword = '';
  var subject = '';
  var type = '';
  var sort = 'newest';

  if (searchInput !== null) {
    keyword = searchInput.value;
  }
  if (subjectInput !== null) {
    subject = subjectInput.value;
  }
  if (typeInput !== null) {
    type = typeInput.value;
  }
  if (sortInput !== null) {
    sort = sortInput.value;
  }

  var list = [];
  for (var i = 1; i <= getResourceCount(); i++) {
    var resource = getResource(i);
    if (resource === null || resource.status === 'deleted') {
      continue;
    }
    if (!canView(resource)) {
      continue;
    }
    if (!resourceMatches(resource, keyword)) {
      continue;
    }
    if (subject !== '' && resource.subject !== subject) {
      continue;
    }
    if (type !== '' && resource.type !== type) {
      continue;
    }
    list[list.length] = resource;
  }

  // Sắp xếp bằng vòng lặp đổi chỗ (bubble sort) - kiến thức cơ bản.
  for (var a = 0; a < list.length - 1; a++) {
    for (var b = 0; b < list.length - 1 - a; b++) {
      var shouldSwap = false;
      if (sort === 'title') {
        if (list[b].title.toLowerCase() > list[b + 1].title.toLowerCase()) {
          shouldSwap = true;
        }
      } else {
        if (list[b].id < list[b + 1].id) {
          shouldSwap = true;
        }
      }
      if (shouldSwap) {
        var temp = list[b];
        list[b] = list[b + 1];
        list[b + 1] = temp;
      }
    }
  }

  var countBox = document.getElementById('resource-count');
  if (countBox !== null) {
    countBox.textContent = 'Tìm thấy ' + list.length + ' tài liệu.';
  }

  if (list.length === 0) {
    box.appendChild(createEl('p', 'empty', 'Không có tài liệu phù hợp.'));
    return;
  }

  for (var k = 0; k < list.length; k++) {
    renderResourceCard(list[k], box);
  }
}

function renderResourceCard(resource, parent) {
  var card = createEl('div', 'card', '');

  var titleLink = makeLink(resource.url, resource.title, 'post-title');
  titleLink.setAttribute('target', '_blank');
  card.appendChild(titleLink);

  var meta = createEl('div', 'meta', '');
  meta.appendChild(createEl('span', 'badge', resource.type));
  meta.appendChild(createEl('span', 'badge', resource.subject));
  meta.appendChild(createEl('span', 'badge', visibilityText(resource.visibility)));
  if (isLoggedIn() && (getCurrentUserId() === resource.owner || isModerator())) {
    meta.appendChild(createEl('span', 'badge badge-warn', statusText(resource.status)));
  }
  meta.appendChild(document.createTextNode(' Chia sẻ bởi ' + getAuthorName(resource.owner)));
  card.appendChild(meta);

  card.appendChild(createEl('p', 'post-content', resource.description));

  if (resource.note !== '' && (getCurrentUserId() === resource.owner || isModerator())) {
    card.appendChild(createEl('div', 'notice', 'Ghi chú kiểm duyệt: ' + resource.note));
  }

  var actions = createEl('div', 'actions', '');

  if (isLoggedIn()) {
    var saveText = 'Lưu tài liệu';
    if (isResourceSaved(getCurrentUserId(), resource.id)) {
      saveText = 'Bỏ lưu';
    }
    var saveButton = createEl('button', 'btn btn-light btn-small', saveText);
    saveButton.type = 'button';
    saveButton.setAttribute('onclick', 'toggleSaveAndRefresh(' + resource.id + ')');
    actions.appendChild(saveButton);
  } else {
    actions.appendChild(makeLink('login.html', 'Đăng nhập để lưu', 'muted'));
  }

  if (isLoggedIn() && (getCurrentUserId() === resource.owner || isModerator())) {
    var editButton = createEl('button', 'btn btn-light btn-small', 'Sửa');
    editButton.type = 'button';
    editButton.setAttribute('onclick', 'openEditResource(' + resource.id + ')');
    actions.appendChild(editButton);

    var deleteButton = createEl('button', 'btn btn-danger btn-small', 'Xoá');
    deleteButton.type = 'button';
    deleteButton.setAttribute('onclick', 'deleteResource(' + resource.id + ')');
    actions.appendChild(deleteButton);
  }

  if (isLoggedIn() && getCurrentUserId() !== resource.owner) {
    var reportButton = createEl('button', 'btn btn-light btn-small', 'Báo cáo');
    reportButton.type = 'button';
    reportButton.setAttribute('onclick', 'reportResource(' + resource.id + ')');
    actions.appendChild(reportButton);
  }

  card.appendChild(actions);
  parent.appendChild(card);
}

function runResourceFilter() {
  renderResourceList();
  return false;
}

function toggleSaveAndRefresh(resourceId) {
  if (!isLoggedIn()) {
    alert('Bạn cần đăng nhập để lưu tài liệu.');
    return;
  }
  toggleSavedResource(resourceId);
  renderResourceList();
}

function saveResource() {
  if (!requireLogin()) {
    return false;
  }

  var title = document.getElementById('rf-title').value;
  var description = document.getElementById('rf-description').value;
  var type = document.getElementById('rf-type').value;
  var subject = document.getElementById('rf-subject').value;
  var url = document.getElementById('rf-url').value;
  var visibility = document.getElementById('rf-visibility').value;
  var message = document.getElementById('rf-message');

  message.textContent = '';

  if (title === '' || description === '' || url === '') {
    message.textContent = 'Vui lòng nhập tiêu đề, mô tả và đường dẫn tài liệu.';
    return false;
  }

  if (url.indexOf('http') !== 0) {
    message.textContent = 'Đường dẫn phải bắt đầu bằng http hoặc https.';
    return false;
  }

  var editId = getNumber('editResource');
  var resourceId = editId;

  if (editId > 0) {
    var oldResource = getResource(editId);
    if (oldResource === null || (getCurrentUserId() !== oldResource.owner && !isModerator())) {
      message.textContent = 'Bạn không có quyền sửa tài liệu này.';
      return false;
    }
  } else {
    resourceId = nextId('resource_count');
    setValue('resource_' + resourceId + '_owner', getCurrentUserId());
  }

  setValue('resource_' + resourceId + '_title', title);
  setValue('resource_' + resourceId + '_description', description);
  setValue('resource_' + resourceId + '_type', type);
  setValue('resource_' + resourceId + '_subject', subject);
  setValue('resource_' + resourceId + '_url', url);
  setValue('resource_' + resourceId + '_visibility', visibility);
  setValue('resource_' + resourceId + '_status', 'pending');
  setValue('resource_' + resourceId + '_note', '');

  removeValue('editResource');
  alert('Đã lưu tài liệu. Tài liệu đang chờ kiểm duyệt.');
  window.location = 'resources.html';
  return false;
}

function deleteResource(resourceId) {
  var resource = getResource(resourceId);
  if (resource === null) {
    return;
  }
  if (!isLoggedIn() || (getCurrentUserId() !== resource.owner && !isModerator())) {
    alert('Bạn không có quyền xoá tài liệu này.');
    return;
  }
  if (!confirm('Bạn chắc chắn muốn xoá tài liệu này?')) {
    return;
  }

  setValue('resource_' + resourceId + '_status', 'deleted');
  for (var user = 1; user <= getUserCount(); user++) {
    removeValue(savedKey(user, resourceId));
  }
  alert('Đã xoá tài liệu.');
  renderResourceList();
}

function reportResource(resourceId) {
  var resource = getResource(resourceId);
  if (resource === null) {
    return;
  }
  submitReportFor('resource', resourceId, resource.owner);
}

let currentCompanyName = '';

document.addEventListener('DOMContentLoaded', function() {
    loadCompanies();
    loadNameplateSuggestions();

    initCustomSelect('nameplate', 'nameplate-dropdown', handleNameplateSelect);
    initCustomSelect('spec-model', 'spec-model-dropdown', handleSpecModelSelect);
    initCustomSelect('device-sn', 'device-sn-dropdown', handleDeviceSnSelect);
    initCustomSelect('manufacturer', 'manufacturer-dropdown', handleManufacturerSelect);

    document.getElementById('company-select-trigger').addEventListener('click', openCompanyModal);
    document.getElementById('add-company-btn').addEventListener('click', openCompanyModal);
    document.getElementById('confirm-new-company').addEventListener('click', handleAddNewCompany);
    document.getElementById('company-search-input').addEventListener('input', handleCompanySearch);
    document.getElementById('create-from-search').addEventListener('click', handleCreateFromSearch);
    document.getElementById('device-form').addEventListener('submit', handleFormSubmit);

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.custom-select')) {
            closeAllDropdowns();
        }
    });

    document.getElementById('company-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeCompanyModal();
        }
    });

    document.getElementById('device-detail-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeDeviceDetailModal();
        }
    });

    document.getElementById('batch-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeBatchModal();
        }
    });
});

let companiesList = [];
let fullDevicesList = [];

function loadCompanies() {
    fetch('/api/companies')
        .then(response => response.json())
        .then(companies => {
            companiesList = companies;
            renderCompanyList(companies);
        })
        .catch(error => {
            showMessage('加载企业列表失败', 'error');
            console.error('Error loading companies:', error);
        });
}

function loadNameplateSuggestions() {
    fetch('/api/nameplate_suggest')
        .then(response => response.json())
        .then(nameplates => {
            renderDropdown('nameplate-dropdown', nameplates, 'nameplate');
        })
        .catch(error => {
            console.error('Error loading nameplate suggestions:', error);
        });
}

function initCustomSelect(inputId, dropdownId, onSelectCallback) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);

    input.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleDropdown(dropdown);
    });

    input.addEventListener('input', function(e) {
        filterDropdown(e.target.value, dropdown);
        dropdown.classList.add('show');
    });

    dropdown.addEventListener('click', function(e) {
        e.stopPropagation();
        const item = e.target.closest('.dropdown-item');
        if (item) {
            selectItem(item, input, dropdown, onSelectCallback);
        }
    });
}

function toggleDropdown(dropdown) {
    const allDropdowns = document.querySelectorAll('.dropdown-list');
    allDropdowns.forEach(d => {
        if (d !== dropdown) {
            d.classList.remove('show');
        }
    });
    dropdown.classList.toggle('show');
}

function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-list').forEach(dropdown => {
        dropdown.classList.remove('show');
    });
}

function renderDropdown(dropdownId, items, inputId) {
    const dropdown = document.getElementById(dropdownId);
    dropdown.innerHTML = '';
    
    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'dropdown-item';
        div.textContent = item;
        div.addEventListener('click', function() {
            const input = document.getElementById(inputId);
            selectItem(this, input, dropdown, getCallbackForField(inputId));
        });
        dropdown.appendChild(div);
    });
}

function filterDropdown(query, dropdown) {
    const items = dropdown.querySelectorAll('.dropdown-item');
    query = query.toLowerCase();
    items.forEach(item => {
        if (item.textContent.toLowerCase().includes(query)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function selectItem(item, input, dropdown, callback) {
    input.value = item.textContent;
    dropdown.classList.remove('show');
    if (callback) {
        callback(item.textContent);
    }
}

function getCallbackForField(fieldId) {
    switch(fieldId) {
        case 'nameplate': return handleNameplateSelect;
        case 'spec-model': return handleSpecModelSelect;
        case 'device-sn': return handleDeviceSnSelect;
        case 'manufacturer': return handleManufacturerSelect;
        default: return null;
    }
}

function handleNameplateSelect(nameplate) {
    fetch(`/api/autofill?nameplate=${encodeURIComponent(nameplate)}`)
        .then(response => response.json())
        .then(data => {
            document.getElementById('device-type').value = data.device_type;
            document.getElementById('quality-cycle').value = data.default_quality_cycle;
            renderDropdown('spec-model-dropdown', data.options.spec_model, 'spec-model');
            renderDropdown('device-sn-dropdown', data.options.device_sn, 'device-sn');
            renderDropdown('manufacturer-dropdown', data.options.manufacturer, 'manufacturer');
        })
        .catch(error => {
            console.error('Error loading autofill data:', error);
        });
}

function handleSpecModelSelect(value) {}
function handleDeviceSnSelect(value) {}
function handleManufacturerSelect(value) {}

function renderCompanyList(companies) {
    const list = document.getElementById('company-list');
    list.innerHTML = '';
    
    companies.forEach(company => {
        const div = document.createElement('div');
        div.className = 'company-item';
        div.textContent = company.name;
        div.dataset.companyId = company.id;
        
        if (document.getElementById('company-id').value === company.id.toString()) {
            div.classList.add('active');
        }
        
        div.addEventListener('click', function() {
            selectCompany(company);
        });
        
        list.appendChild(div);
    });
}

function filterCompanies() {
    const query = document.getElementById('company-search-input').value.toLowerCase();
    const items = document.querySelectorAll('.company-item');

    items.forEach(item => {
        if (item.textContent.toLowerCase().includes(query)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function handleCompanySearch() {
    const query = document.getElementById('company-search-input').value.trim().toLowerCase();
    const companyList = document.getElementById('company-list');
    const noResultTip = document.getElementById('no-result-tip');
    const addSection = document.querySelector('.add-company-section');
    const items = companyList.querySelectorAll('.company-item');

    let visibleCount = 0;
    items.forEach(item => {
        if (item.textContent.toLowerCase().includes(query)) {
            item.style.display = 'block';
            visibleCount++;
        } else {
            item.style.display = 'none';
        }
    });

    if (visibleCount === 0 && query.length > 0) {
        noResultTip.style.display = 'block';
        addSection.style.display = 'none';
    } else {
        noResultTip.style.display = 'none';
        addSection.style.display = 'none';
    }
}

function handleCreateFromSearch() {
    const query = document.getElementById('company-search-input').value.trim();
    const noResultTip = document.getElementById('no-result-tip');
    const addSection = document.querySelector('.add-company-section');

    if (query) {
        document.getElementById('new-company-input').value = query;
        noResultTip.style.display = 'none';
        addSection.style.display = 'block';
        addSection.scrollIntoView({ behavior: 'smooth' });
        document.getElementById('new-company-input').focus();
    }
}

function openCompanyModal() {
    document.getElementById('company-modal').classList.add('show');
    document.getElementById('company-search-input').value = '';
    document.querySelector('.add-company-section').style.display = 'none';
    document.getElementById('no-result-tip').style.display = 'none';
    filterCompanies();
}

function closeCompanyModal() {
    document.getElementById('company-modal').classList.remove('show');
}

function selectCompany(company) {
    currentCompanyName = company.name;
    document.getElementById('company-id').value = company.id;
    document.getElementById('selected-company').textContent = company.name;
    
    document.querySelectorAll('.company-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeItem = document.querySelector(`.company-item[data-company-id="${company.id}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
    }
    
    closeCompanyModal();
    loadHistoryDevices();
}

function handleAddNewCompany() {
    const name = document.getElementById('new-company-input').value.trim();
    if (!name) {
        showMessage('请输入企业名称', 'error');
        return;
    }

    fetch('/api/create_company', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: name })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showMessage('企业添加成功', 'success');
            document.getElementById('new-company-input').value = '';
            document.querySelector('.add-company-section').style.display = 'none';
            loadCompanies();
        } else {
            showMessage(data.error, 'error');
        }
    })
    .catch(error => {
        showMessage('添加企业失败', 'error');
        console.error('Error creating company:', error);
    });
}

function loadHistoryDevices() {
    const companyId = document.getElementById('company-id').value;
    const batchBar = document.getElementById('batch-bar');
    const devicesList = document.getElementById('devices-list');

    if (!companyId) {
        batchBar.style.display = 'none';
        devicesList.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M20 7h-9M14 17H5m15-5v5a3 3 0 01-3 3H6a3 3 0 01-3-3V8a3 3 0 013-3h7a3 3 0 013 3v2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h3>暂无设备记录</h3>
                <p>请先选择企业，或添加新设备</p>
            </div>
        `;
        return;
    }

    fetch(`/api/company_history?company_id=${companyId}`)
        .then(response => response.json())
        .then(devices => {
            const uniqueDevices = [];
            const seenDevices = new Set();

            devices.forEach(device => {
                const key = `${device.device_sn}-${device.nameplate_name}`;
                if (!seenDevices.has(key)) {
                    seenDevices.add(key);
                    uniqueDevices.push(device);
                }
            });

            fullDevicesList = uniqueDevices;

            if (uniqueDevices.length === 0) {
                batchBar.style.display = 'none';
                devicesList.innerHTML = `
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M20 7h-9M14 17H5m15-5v5a3 3 0 01-3 3H6a3 3 0 01-3-3V8a3 3 0 013-3h7a3 3 0 013 3v2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <h3>该企业暂无设备记录</h3>
                        <p>请添加新设备</p>
                    </div>
                `;
                return;
            }

            batchBar.style.display = 'flex';
            devicesList.innerHTML = '';

            const selectAllCheckbox = document.getElementById('select-all-devices');
            selectAllCheckbox.removeEventListener('change', handleSelectAll);
            selectAllCheckbox.addEventListener('change', handleSelectAll);

            const activeDevices = uniqueDevices.filter(d => !d.deleted);
            const deletedDevices = uniqueDevices.filter(d => d.deleted);
            
            const sortedActiveDevices = [...activeDevices].sort((a, b) => {
                if (a.status === 'disabled' && b.status !== 'disabled') return 1;
                if (a.status !== 'disabled' && b.status === 'disabled') return -1;
                return 0;
            });

            const allDevices = [...sortedActiveDevices, ...deletedDevices];

            allDevices.forEach((device, index) => {
                const swipeContainer = document.createElement('div');
                swipeContainer.className = 'swipe-container';
                swipeContainer.dataset.deviceId = device.id;

                let cardClass = 'device-card';
                if (device.deleted) {
                    cardClass += ' deleted';
                } else if (device.status === 'disabled') {
                    cardClass += ' disabled';
                } else if (device.is_overdue) {
                    cardClass += ' overdue';
                }

                let checkDateText = '';
                if (device.next_check_date) {
                    checkDateText = device.is_overdue ? `${device.next_check_date}已到期` : `${device.next_check_date}到期`;
                }

                swipeContainer.innerHTML = `
                    ${device.deleted ? `<button class="restore-btn" data-device-id="${device.id}">+</button>` : `<button class="delete-btn" data-device-id="${device.id}">×</button>`}
                    <div class="${cardClass}" data-device-index="${index}" data-status="${device.status}">
                        <input type="checkbox" class="device-checkbox" ${device.status === 'disabled' || device.deleted ? 'disabled' : ''} onchange="updateSelectedCount()">
                        <div class="device-info">
                            <div class="device-header">
                                <div class="device-name">${device.nameplate_name}${device.deleted ? ' (已删除)' : ''}</div>
                            </div>
                            <div class="device-meta">
                                <span>${device.spec_model}</span>
                                <span>${device.device_sn}</span>
                                ${checkDateText ? `<span class="device-check">${checkDateText}</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;

                const card = swipeContainer.querySelector('.device-card');
                card.addEventListener('click', function(e) {
                    if (!e.target.closest('.device-checkbox') && !e.target.closest('.restore-btn') && !e.target.closest('.delete-btn')) {
                        showDeviceDetail(device);
                    }
                });

                if (!device.deleted) {
                    const deleteBtn = swipeContainer.querySelector('.delete-btn');
                    deleteBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        deleteDevice(device.id);
                    });
                } else {
                    const restoreBtn = swipeContainer.querySelector('.restore-btn');
                    restoreBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        restoreDevice(device.id);
                    });
                }

                initSwipeHandler(swipeContainer);

                devicesList.appendChild(swipeContainer);
            });

            updateSelectedCount();
        })
        .catch(error => {
            showMessage('加载设备列表失败', 'error');
            console.error('Error loading devices:', error);
        });
}

function handleSelectAll() {
    const checkboxes = document.querySelectorAll('.device-checkbox:not(:disabled)');
    checkboxes.forEach(checkbox => {
        checkbox.checked = this.checked;
    });
    updateSelectedCount();
}

function updateSelectedCount() {
    const checkboxes = document.querySelectorAll('.device-checkbox:not(:disabled):checked');
    const countElement = document.getElementById('selected-count');
    if (countElement) {
        countElement.textContent = `已选择 ${checkboxes.length} 个设备`;
    }

    const selectAllCheckbox = document.getElementById('select-all-devices');
    if (selectAllCheckbox) {
        const allEnabledCheckboxes = document.querySelectorAll('.device-checkbox:not(:disabled)');
        selectAllCheckbox.checked = allEnabledCheckboxes.length > 0 && checkboxes.length === allEnabledCheckboxes.length;
    }

    const batchBtnText = document.getElementById('batch-btn-text');
    const hasDeletedDevices = fullDevicesList.some(d => d && d.deleted);
    
    if (checkboxes.length === 0 && hasDeletedDevices) {
        batchBtnText.textContent = '清空已删除';
    } else {
        batchBtnText.textContent = '批量操作';
    }

    document.querySelectorAll('.device-card').forEach(card => {
        const checkbox = card.querySelector('.device-checkbox');
        if (checkbox.checked) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });
}

function handleFormSubmit(e) {
    e.preventDefault();

    const companyId = document.getElementById('company-id').value;
    if (!companyId) {
        showMessage('请先选择企业', 'error');
        return;
    }

    const customParamsText = document.getElementById('custom-params').value;
    let customParams = {};
    if (customParamsText.trim()) {
        try {
            customParams = JSON.parse(customParamsText);
        } catch (e) {
            customParams = { note: customParamsText };
        }
    }

    const data = {
        company_id: companyId,
        nameplate_name: document.getElementById('nameplate').value,
        device_type: document.getElementById('device-type').value,
        spec_model: document.getElementById('spec-model').value,
        device_sn: document.getElementById('device-sn').value,
        manufacturer: document.getElementById('manufacturer').value,
        quality_cycle: document.getElementById('quality-cycle').value,
        custom_params: JSON.stringify(customParams),
        last_check_date: document.getElementById('last-check-date').value
    };

    fetch('/api/save_device', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('设备保存成功', 'success');
            document.getElementById('device-form').reset();
            document.getElementById('quality-cycle').value = 12;
            document.getElementById('custom-params').value = '';
            loadHistoryDevices();
        } else {
            showMessage(result.error, 'error');
        }
    })
    .catch(error => {
        showMessage('保存设备失败', 'error');
        console.error('Error saving device:', error);
    });
}

function showDeviceDetail(device) {
    const modal = document.getElementById('device-detail-modal');
    const title = document.getElementById('device-modal-title');
    const detailFormActions = document.getElementById('detail-form-actions');
    const editFormActions = document.getElementById('edit-form-actions');

    title.textContent = '设备详情';
    detailFormActions.style.display = 'block';
    editFormActions.style.display = 'none';

    document.getElementById('edit-device-id').value = device.id;
    document.getElementById('edit-nameplate').value = device.nameplate_name;
    document.getElementById('edit-device-type').value = device.device_type;
    document.getElementById('edit-spec-model').value = device.spec_model;
    document.getElementById('edit-device-sn').value = device.device_sn;
    document.getElementById('edit-manufacturer').value = device.manufacturer;
    document.getElementById('edit-quality-cycle').value = device.quality_cycle;
    document.getElementById('edit-status').value = device.status || 'active';
    document.getElementById('edit-last-check-date').value = device.last_check_date || '';
    document.getElementById('edit-next-check-date').value = device.next_check_date || '';
    
    let customParams = '';
    if (device.custom_params) {
        try {
            const params = JSON.parse(device.custom_params);
            customParams = JSON.stringify(params, null, 2);
        } catch (e) {
            customParams = device.custom_params;
        }
    }
    document.getElementById('edit-custom-params').value = customParams;

    disableEditFields();

    modal.classList.add('show');
}

function disableEditFields() {
    document.getElementById('edit-nameplate').disabled = true;
    document.getElementById('edit-device-type').disabled = true;
    document.getElementById('edit-spec-model').disabled = true;
    document.getElementById('edit-device-sn').disabled = true;
    document.getElementById('edit-manufacturer').disabled = true;
    document.getElementById('edit-quality-cycle').disabled = true;
    document.getElementById('edit-status').disabled = true;
    document.getElementById('edit-last-check-date').disabled = true;
    document.getElementById('edit-next-check-date').disabled = true;
    document.getElementById('edit-custom-params').disabled = true;
}

function enableEditFields() {
    document.getElementById('edit-nameplate').disabled = false;
    document.getElementById('edit-device-type').disabled = false;
    document.getElementById('edit-spec-model').disabled = false;
    document.getElementById('edit-device-sn').disabled = false;
    document.getElementById('edit-manufacturer').disabled = false;
    document.getElementById('edit-quality-cycle').disabled = false;
    document.getElementById('edit-status').disabled = false;
    document.getElementById('edit-last-check-date').disabled = false;
    document.getElementById('edit-custom-params').disabled = false;
}

function enableDeviceEdit() {
    const title = document.getElementById('device-modal-title');
    const detailFormActions = document.getElementById('detail-form-actions');
    const editFormActions = document.getElementById('edit-form-actions');

    title.textContent = '编辑设备';
    detailFormActions.style.display = 'none';
    editFormActions.style.display = 'block';

    enableEditFields();
    document.getElementById('edit-nameplate').focus();
}

function cancelDeviceEdit() {
    const title = document.getElementById('device-modal-title');
    const detailFormActions = document.getElementById('detail-form-actions');
    const editFormActions = document.getElementById('edit-form-actions');

    title.textContent = '设备详情';
    detailFormActions.style.display = 'block';
    editFormActions.style.display = 'none';

    disableEditFields();
}

function saveDeviceEdit() {
    const deviceId = document.getElementById('edit-device-id').value;
    const nameplate_name = document.getElementById('edit-nameplate').value;
    const device_type = document.getElementById('edit-device-type').value;
    const spec_model = document.getElementById('edit-spec-model').value;
    const device_sn = document.getElementById('edit-device-sn').value;
    const manufacturer = document.getElementById('edit-manufacturer').value;
    const quality_cycle = document.getElementById('edit-quality-cycle').value;
    
    const customParamsText = document.getElementById('edit-custom-params').value;
    let customParams = {};
    if (customParamsText.trim()) {
        try {
            customParams = JSON.parse(customParamsText);
        } catch (e) {
            customParams = { note: customParamsText };
        }
    }

    const data = {
        id: deviceId,
        nameplate_name: nameplate_name,
        device_type: device_type,
        spec_model: spec_model,
        device_sn: device_sn,
        manufacturer: manufacturer,
        quality_cycle: quality_cycle,
        custom_params: JSON.stringify(customParams),
        status: document.getElementById('edit-status').value,
        last_check_date: document.getElementById('edit-last-check-date').value
    };

    fetch('/api/update_device', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('设备更新成功', 'success');
            closeDeviceDetailModal();
            loadHistoryDevices();
        } else {
            showMessage(result.error || '更新失败', 'error');
        }
    })
    .catch(error => {
        showMessage('更新设备失败', 'error');
        console.error('Error updating device:', error);
    });
}

function closeDeviceDetailModal() {
    document.getElementById('device-detail-modal').classList.remove('show');
    cancelDeviceEdit();
}

function exportSelectedDevices() {
    const selectedIndices = [];
    document.querySelectorAll('.device-checkbox:checked').forEach(checkbox => {
        const card = checkbox.closest('.device-card');
        if (card) {
            selectedIndices.push(parseInt(card.dataset.deviceIndex));
        }
    });

    if (selectedIndices.length === 0) {
        showMessage('请选择要导出的设备', 'error');
        return;
    }

    const selectedDevices = selectedIndices.map(index => fullDevicesList[index]);

    const today = new Date().toLocaleDateString('zh-CN').replace(/\//g, '');
    const filename = currentCompanyName ? `${currentCompanyName}_${today}.xls` : `设备导出_${today}.xls`;

    fetch('/api/export_devices', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ devices: selectedDevices })
    })
    .then(response => response.blob())
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showMessage('导出成功', 'success');
    })
    .catch(error => {
        showMessage('导出失败', 'error');
        console.error('Error exporting devices:', error);
    });
}

function openBatchModal() {
    const selectedCount = document.querySelectorAll('.device-checkbox:checked').length;
    const hasDeletedDevices = fullDevicesList.some(d => d && d.deleted);
    
    if (selectedCount === 0 && !hasDeletedDevices) {
        showMessage('请先选择要操作的设备，或有已删除设备需要清空', 'error');
        return;
    }
    
    if (selectedCount === 0 && hasDeletedDevices) {
        purgeDeletedDevices();
        return;
    }
    
    document.getElementById('batch-modal').classList.add('show');
    document.getElementById('batch-last-check-date').value = '';
    
    const batchDeleteBtn = document.getElementById('batch-delete-btn');
    const purgeBtn = document.getElementById('purge-deleted-btn');
    
    if (selectedCount === 0) {
        batchDeleteBtn.style.display = 'none';
    } else {
        batchDeleteBtn.style.display = 'block';
    }
    
    if (!hasDeletedDevices) {
        purgeBtn.style.display = 'none';
    } else {
        purgeBtn.style.display = 'block';
    }
}

function closeBatchModal() {
    document.getElementById('batch-modal').classList.remove('show');
}

function executeBatchUpdate() {
    const lastCheckDate = document.getElementById('batch-last-check-date').value;
    
    if (!lastCheckDate) {
        showMessage('请选择上次检定日期', 'error');
        return;
    }

    const selectedDevices = [];
    document.querySelectorAll('.device-checkbox:checked').forEach(checkbox => {
        const card = checkbox.closest('.device-card');
        if (card) {
            const index = parseInt(card.dataset.deviceIndex);
            selectedDevices.push(fullDevicesList[index]);
        }
    });

    const deviceIds = selectedDevices.map(d => d.id);

    fetch('/api/batch_update', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            device_ids: deviceIds,
            updates: {
                last_check_date: lastCheckDate,
                quality_cycle: 12
            }
        })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage(`成功更新 ${result.updated_count} 个设备`, 'success');
            closeBatchModal();
            loadHistoryDevices();
        } else {
            showMessage(result.error, 'error');
        }
    })
    .catch(error => {
        showMessage('批量更新失败', 'error');
        console.error('Error batch updating:', error);
    });
}

function executeBatchDelete() {
    const selectedDevices = [];
    document.querySelectorAll('.device-checkbox:checked').forEach(checkbox => {
        const card = checkbox.closest('.device-card');
        if (card) {
            const index = parseInt(card.dataset.deviceIndex);
            selectedDevices.push(fullDevicesList[index]);
        }
    });

    if (!confirm(`确定要删除选中的 ${selectedDevices.length} 个设备吗？`)) {
        return;
    }

    const deviceIds = selectedDevices.map(d => d.id);

    fetch('/api/batch_delete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ device_ids: deviceIds })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            closeBatchModal();
            loadHistoryDevices();
            showMessage(`已删除 ${result.deleted_count} 个设备，可在列表底部恢复`, 'success');
        } else {
            showMessage(result.error, 'error');
        }
    })
    .catch(error => {
        showMessage('批量删除失败', 'error');
        console.error('Error batch deleting:', error);
    });
}

function purgeDeletedDevices() {
    const deletedDevices = fullDevicesList.filter(d => d && d.deleted);
    
    if (deletedDevices.length === 0) {
        showMessage('没有已删除的设备', 'error');
        return;
    }
    
    if (!confirm(`确定要永久删除 ${deletedDevices.length} 个已删除的设备吗？此操作不可恢复！`)) {
        return;
    }
    
    const deviceIds = deletedDevices.map(d => d.id);
    
    fetch('/api/permanent_delete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ device_ids: deviceIds })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage(`已永久删除 ${result.deleted_count} 个设备`, 'success');
            loadHistoryDevices();
        } else {
            showMessage(result.error, 'error');
        }
    })
    .catch(error => {
        showMessage('清空失败', 'error');
        console.error('Error purging deleted devices:', error);
    });
}

function cloneDevice() {
    const deviceId = document.getElementById('edit-device-id').value;
    const device = fullDevicesList.find(d => d.id == deviceId);
    
    if (!device) {
        showMessage('未找到设备信息', 'error');
        return;
    }

    document.getElementById('device-form').reset();
    document.getElementById('quality-cycle').value = device.quality_cycle || 12;
    document.getElementById('custom-params').value = '';

    document.getElementById('nameplate').value = device.nameplate_name || '';
    document.getElementById('device-type').value = device.device_type || '';
    document.getElementById('spec-model').value = device.spec_model || '';
    document.getElementById('device-sn').value = '';
    document.getElementById('manufacturer').value = device.manufacturer || '';
    document.getElementById('last-check-date').value = device.last_check_date || '';

    closeDeviceDetailModal();

    showMessage('请填写新设备编号并修改其他信息', 'success');
    document.getElementById('device-sn').focus();
}

function initSwipeHandler(container) {
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let isSwiping = false;
    let isHorizontalSwipe = false;
    let startScrollLeft = 0;
    const threshold = 10;
    const maxSwipe = 50;
    
    const card = container.querySelector('.device-card');
    const devicesList = document.getElementById('devices-list');
    
    container.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        currentX = startX;
        currentY = startY;
        isSwiping = true;
        isHorizontalSwipe = false;
        if (devicesList) {
            startScrollLeft = devicesList.scrollLeft;
        }
        card.style.transition = 'none';
    });
    
    container.addEventListener('touchmove', function(e) {
        if (!isSwiping) return;
        
        currentX = e.touches[0].clientX;
        currentY = e.touches[0].clientY;
        
        const diffX = startX - currentX;
        const diffY = Math.abs(startY - currentY);
        
        if (!isHorizontalSwipe) {
            if (diffY > threshold) {
                isSwiping = false;
                card.style.transform = 'translateX(0)';
                container.classList.remove('swipe-active');
                card.style.transition = '';
                return;
            }
            
            if (Math.abs(diffX) > threshold) {
                isHorizontalSwipe = true;
                if (devicesList) {
                    devicesList.scrollLeft = startScrollLeft;
                }
            }
        }
        
        if (isHorizontalSwipe) {
            const translateX = Math.max(-maxSwipe, Math.min(diffX, maxSwipe));
            card.style.transform = `translateX(-${translateX}px)`;
            e.preventDefault();
            if (devicesList) {
                devicesList.scrollLeft = startScrollLeft;
            }
        }
    });
    
    container.addEventListener('touchend', function() {
        if (!isSwiping) return;
        isSwiping = false;
        card.style.transition = 'transform 0.2s ease';
        
        const diff = startX - currentX;
        
        if (diff > threshold) {
            card.style.transform = `translateX(-${maxSwipe}px)`;
            container.classList.add('swipe-active');
        } else {
            card.style.transform = 'translateX(0)';
            container.classList.remove('swipe-active');
        }
    });
}

function deleteDevice(deviceId) {
    if (!confirm('确定要删除这个设备吗？')) {
        const container = document.querySelector(`.swipe-container[data-device-id="${deviceId}"]`);
        if (container) {
            const card = container.querySelector('.device-card');
            card.style.transform = 'translateX(0)';
            container.classList.remove('swipe-active');
        }
        return;
    }

    fetch('/api/delete_device', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: deviceId })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            loadHistoryDevices();
            showMessage('设备已删除，可在列表底部恢复', 'success');
        } else {
            showMessage(result.error, 'error');
        }
    })
    .catch(error => {
        showMessage('删除失败', 'error');
        console.error('Error deleting device:', error);
    });
}

function restoreDevice(deviceId) {
    fetch('/api/undo_delete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ device_ids: [deviceId] })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('设备已恢复', 'success');
            loadHistoryDevices();
        } else {
            showMessage('恢复失败', 'error');
        }
    })
    .catch(error => {
        showMessage('恢复失败', 'error');
        console.error('Error restoring device:', error);
    });
}

function showUndoNotification(deviceIds, count) {
    
    const undoBar = document.getElementById('undo-bar');
    const undoBtn = document.getElementById('undo-btn');
    const countdown = document.getElementById('undo-countdown');
    
    let secondsLeft = 5;
    countdown.textContent = secondsLeft;
    
    undoBar.style.display = 'flex';
    
    undoTimer = setInterval(() => {
        secondsLeft--;
        countdown.textContent = secondsLeft;
        
        if (secondsLeft <= 0) {
            clearInterval(undoTimer);
            undoBar.style.display = 'none';
        }
    }, 1000);
    
    undoBtn.onclick = function() {
        clearInterval(undoTimer);
        undoDelete(deviceIds);
    };
}

function undoDelete(deviceIds) {
    fetch('/api/undo_delete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ device_ids: deviceIds })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage(`已恢复 ${result.undone_count} 个设备`, 'success');
            loadHistoryDevices();
        } else {
            showMessage('恢复失败', 'error');
        }
    })
    .catch(error => {
        showMessage('恢复失败', 'error');
        console.error('Error undoing delete:', error);
    })
    .finally(() => {
        document.getElementById('undo-bar').style.display = 'none';
    });
}

function showMessage(text, type) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `message ${type}`;
    message.style.display = 'flex';

    setTimeout(() => {
        message.style.display = 'none';
    }, 3000);
}

function openScriptsModal() {
    const modal = document.getElementById('scripts-modal');
    const scriptsList = document.getElementById('scripts-list');
    
    modal.classList.add('show');
    scriptsList.innerHTML = '<div class="loading">加载中...</div>';
    
    fetch('/api/scripts')
        .then(response => response.json())
        .then(data => {
            if (data.scripts && data.scripts.length > 0) {
                scriptsList.innerHTML = data.scripts.map(script => `
                    <div class="script-item" onclick="downloadScript('${script}')">
                        <span class="script-name">${script}</span>
                        <span class="download-icon">↓</span>
                    </div>
                `).join('');
            } else {
                scriptsList.innerHTML = '<div class="empty">暂无脚本文件</div>';
            }
        })
        .catch(error => {
            scriptsList.innerHTML = '<div class="error">加载脚本列表失败</div>';
            console.error('Error loading scripts:', error);
        });
}

function closeScriptsModal() {
    const modal = document.getElementById('scripts-modal');
    modal.classList.remove('show');
}

function downloadScript(filename) {
    const link = document.createElement('a');
    link.href = `/api/download_script?filename=${encodeURIComponent(filename)}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

document.getElementById('scripts-modal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeScriptsModal();
    }
});
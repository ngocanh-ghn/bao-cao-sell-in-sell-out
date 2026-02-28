// Drilldown functionality

let currentDrilldownSelection = {
    type: 'all', // 'all', 'mien', 'khuvuc', 'tinh'
    value: 'all',
    label: 'Tất cả dữ liệu'
};

let drilldownData = {
    miens: [],
    khuvucs: [],
    tinhs: []
};

// Khởi tạo drilldown data từ groupedData
function initDrilldownData() {
    if (groupedData.length === 0) return;
    
    drilldownData = {
        miens: [],
        khuvucs: [],
        tinhs: []
    };
    
    // Nhóm theo miền
    const kvGroups = groupByKV(groupedData);
    
    kvGroups.forEach(kvGroup => {
        const mien = {
            id: kvGroup.kvGroup,
            name: kvGroup.kvGroup,
            code: kvGroup.kvPrefix,
            khuvucs: []
        };
        
        // Thêm khu vực cho mỗi miền
        kvGroup.areas.forEach(area => {
            const khuvuc = {
                id: area.maKhuVuc,
                name: area.maKhuVuc,
                mienId: kvGroup.kvGroup,
                tinhs: []
            };
            
            // Thêm tỉnh cho mỗi khu vực
            const tinhGroups = groupByTinhInArea(area);
            tinhGroups.forEach(tinhGroup => {
                const tinh = {
                    id: tinhGroup.tinh + '-' + area.maKhuVuc,
                    name: tinhGroup.tinh,
                    khuvucId: area.maKhuVuc,
                    mienId: kvGroup.kvGroup
                };
                
                khuvuc.tinhs.push(tinh);
                drilldownData.tinhs.push(tinh);
            });
            
            mien.khuvucs.push(khuvuc);
            drilldownData.khuvucs.push(khuvuc);
        });
        
        drilldownData.miens.push(mien);
    });
    
    renderDrilldownDropdown();
}

// Render drilldown dropdown
function renderDrilldownDropdown() {
    const dropdown = document.getElementById('drilldownDropdown');
    dropdown.innerHTML = '';
    
    // Option "Tất cả dữ liệu"
    const allItem = document.createElement('div');
    allItem.className = `drilldown-item ${currentDrilldownSelection.type === 'all' ? 'selected' : ''}`;
    allItem.innerHTML = '<span class="drilldown-icon">📊</span> Tất cả dữ liệu';
    allItem.onclick = () => selectDrilldownItem('all', 'all', 'Tất cả dữ liệu');
    dropdown.appendChild(allItem);
    
    // Các miền
    drilldownData.miens.forEach(mien => {
        const mienItem = document.createElement('div');
        mienItem.className = `drilldown-item ${currentDrilldownSelection.type === 'mien' && currentDrilldownSelection.value === mien.id ? 'selected' : ''}`;
        mienItem.innerHTML = `<span class="drilldown-icon">🗺️</span> ${mien.name} (${mien.code})`;
        mienItem.onclick = (e) => {
            e.stopPropagation();
            selectDrilldownItem('mien', mien.id, mien.name);
        };
        mienItem.onmouseenter = () => showMienDetails(mien.id);
        mienItem.onmouseleave = () => hideMienDetails(mien.id);
        dropdown.appendChild(mienItem);
        
        // Container cho khu vực (hiển thị khi hover)
        const khuvucContainer = document.createElement('div');
        khuvucContainer.id = `khuvuc-${mien.id}`;
        khuvucContainer.className = 'drilldown-subitem';
        khuvucContainer.style.display = 'none';
        dropdown.appendChild(khuvucContainer);
    });
    
    // Cập nhật select box
    updateDrilldownSelect();
}

// Hiển thị chi tiết khu vực khi hover vào miền
function showMienDetails(mienId) {
    const container = document.getElementById(`khuvuc-${mienId}`);
    if (!container) return;
    
    // Xóa nội dung cũ
    container.innerHTML = '';
    
    // Tìm các khu vực thuộc miền này
    const mienKhuvucs = drilldownData.khuvucs.filter(kv => kv.mienId === mienId);
    
    mienKhuvucs.forEach(khuvuc => {
        const khuvucItem = document.createElement('div');
        khuvucItem.className = `drilldown-item ${currentDrilldownSelection.type === 'khuvuc' && currentDrilldownSelection.value === khuvuc.id ? 'selected' : ''}`;
        khuvucItem.innerHTML = `<span class="drilldown-icon">📍</span> ${khuvuc.name}`;
        khuvucItem.onclick = (e) => {
            e.stopPropagation();
            selectDrilldownItem('khuvuc', khuvuc.id, `${khuvuc.name} (${khuvuc.mienId})`);
        };
        khuvucItem.onmouseenter = () => showKhuvucDetails(khuvuc.id);
        khuvucItem.onmouseleave = () => hideKhuvucDetails(khuvuc.id);
        container.appendChild(khuvucItem);
        
        // Container cho tỉnh (hiển thị khi hover)
        const tinhContainer = document.createElement('div');
        tinhContainer.id = `tinh-${khuvuc.id}`;
        tinhContainer.className = 'drilldown-subsubitem';
        tinhContainer.style.display = 'none';
        container.appendChild(tinhContainer);
    });
    
    container.style.display = 'block';
}

// Ẩn chi tiết khu vực
function hideMienDetails(mienId) {
    setTimeout(() => {
        const container = document.getElementById(`khuvuc-${mienId}`);
        if (container) {
            // Kiểm tra xem chuột có đang ở trong container không
            if (!container.matches(':hover')) {
                container.style.display = 'none';
            }
        }
    }, 100);
}

// Hiển thị chi tiết tỉnh khi hover vào khu vực
function showKhuvucDetails(khuvucId) {
    const container = document.getElementById(`tinh-${khuvucId}`);
    if (!container) return;
    
    // Xóa nội dung cũ
    container.innerHTML = '';
    
    // Tìm các tỉnh thuộc khu vực này
    const khuvucTinhs = drilldownData.tinhs.filter(t => t.khuvucId === khuvucId);
    
    khuvucTinhs.forEach(tinh => {
        const tinhItem = document.createElement('div');
        tinhItem.className = `drilldown-item ${currentDrilldownSelection.type === 'tinh' && currentDrilldownSelection.value === tinh.id ? 'selected' : ''}`;
        tinhItem.innerHTML = `<span class="drilldown-icon">🏙️</span> ${tinh.name}`;
        tinhItem.onclick = (e) => {
            e.stopPropagation();
            selectDrilldownItem('tinh', tinh.id, `${tinh.name} (${tinh.khuvucId})`);
        };
        container.appendChild(tinhItem);
    });
    
    container.style.display = 'block';
}

// Ẩn chi tiết tỉnh
function hideKhuvucDetails(khuvucId) {
    setTimeout(() => {
        const container = document.getElementById(`tinh-${khuvucId}`);
        if (container) {
            // Kiểm tra xem chuột có đang ở trong container không
            if (!container.matches(':hover')) {
                container.style.display = 'none';
            }
        }
    }, 100);
}

// Chọn item drilldown
function selectDrilldownItem(type, value, label) {
    currentDrilldownSelection = { type, value, label };
    
    // Đóng dropdown
    const dropdown = document.getElementById('drilldownDropdown');
    dropdown.classList.remove('show');
    
    // Cập nhật select box
    updateDrilldownSelect();
    
    // Áp dụng lọc drilldown
    applyDrilldownFilter();
}

// Cập nhật select box
function updateDrilldownSelect() {
    const select = document.getElementById('drilldownSelect');
    select.innerHTML = '';
    
    const option = document.createElement('option');
    option.value = currentDrilldownSelection.value;
    option.textContent = currentDrilldownSelection.label;
    select.appendChild(option);
}

// Áp dụng lọc drilldown
function applyDrilldownFilter() {
    // Reset tất cả các bộ lọc collapse
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    
    // Áp dụng lọc dựa trên selection
    switch (currentDrilldownSelection.type) {
        case 'all':
            // Không lọc gì cả
            break;
            
        case 'mien':
            // Chỉ hiển thị miền được chọn
            drilldownData.miens.forEach(mien => {
                if (mien.id !== currentDrilldownSelection.value) {
                    collapsedKVGroups.add(mien.id);
                }
            });
            // Mở rộng miền được chọn
            collapsedKVGroups.delete(currentDrilldownSelection.value);
            // Đóng tất cả khu vực và tỉnh
            drilldownData.khuvucs.forEach(kv => {
                if (kv.mienId === currentDrilldownSelection.value) {
                    collapsedAreas.add(kv.id);
                }
            });
            break;
            
        case 'khuvuc':
            // Tìm miền chứa khu vực này
            const selectedKhuvuc = drilldownData.khuvucs.find(kv => kv.id === currentDrilldownSelection.value);
            if (selectedKhuvuc) {
                // Đóng tất cả các miền khác
                drilldownData.miens.forEach(mien => {
                    if (mien.id !== selectedKhuvuc.mienId) {
                        collapsedKVGroups.add(mien.id);
                    }
                });
                // Mở miền chứa khu vực này
                collapsedKVGroups.delete(selectedKhuvuc.mienId);
                // Đóng tất cả khu vực khác trong cùng miền
                drilldownData.khuvucs.forEach(kv => {
                    if (kv.mienId === selectedKhuvuc.mienId && kv.id !== selectedKhuvuc.id) {
                        collapsedAreas.add(kv.id);
                    }
                });
                // Mở khu vực được chọn
                collapsedAreas.delete(selectedKhuvuc.id);
                // Đóng tất cả tỉnh trong khu vực này
                drilldownData.tinhs.forEach(tinh => {
                    if (tinh.khuvucId === selectedKhuvuc.id) {
                        collapsedTinhGroups.add(tinh.id);
                    }
                });
            }
            break;
            
        case 'tinh':
            // Tìm khu vực và miền chứa tỉnh này
            const selectedTinh = drilldownData.tinhs.find(t => t.id === currentDrilldownSelection.value);
            if (selectedTinh) {
                const selectedKhuvucForTinh = drilldownData.khuvucs.find(kv => kv.id === selectedTinh.khuvucId);
                
                if (selectedKhuvucForTinh) {
                    // Đóng tất cả các miền khác
                    drilldownData.miens.forEach(mien => {
                        if (mien.id !== selectedKhuvucForTinh.mienId) {
                            collapsedKVGroups.add(mien.id);
                        }
                    });
                    // Mở miền chứa khu vực này
                    collapsedKVGroups.delete(selectedKhuvucForTinh.mienId);
                    
                    // Đóng tất cả khu vực khác trong cùng miền
                    drilldownData.khuvucs.forEach(kv => {
                        if (kv.mienId === selectedKhuvucForTinh.mienId && kv.id !== selectedKhuvucForTinh.id) {
                            collapsedAreas.add(kv.id);
                        }
                    });
                    // Mở khu vực chứa tỉnh này
                    collapsedAreas.delete(selectedKhuvucForTinh.id);
                    
                    // Đóng tất cả tỉnh khác trong cùng khu vực
                    drilldownData.tinhs.forEach(tinh => {
                        if (tinh.khuvucId === selectedKhuvucForTinh.id && tinh.id !== selectedTinh.id) {
                            collapsedTinhGroups.add(tinh.id);
                        }
                    });
                    // Mở tỉnh được chọn
                    collapsedTinhGroups.delete(selectedTinh.id);
                }
            }
            break;
    }
    
    // Áp dụng lại bộ lọc
    applyFilter();
}

// Áp dụng selection từ select box
function applyDrilldownSelection() {
    const select = document.getElementById('drilldownSelect');
    const value = select.value;
    
    if (value === 'all') {
        selectDrilldownItem('all', 'all', 'Tất cả dữ liệu');
    } else {
        // Tìm item tương ứng
        let foundItem = null;
        
        // Tìm trong miền
        drilldownData.miens.forEach(mien => {
            if (mien.id === value) {
                foundItem = { type: 'mien', value: mien.id, label: mien.name };
            }
        });
        
        // Tìm trong khu vực
        if (!foundItem) {
            drilldownData.khuvucs.forEach(kv => {
                if (kv.id === value) {
                    const mien = drilldownData.miens.find(m => m.id === kv.mienId);
                    foundItem = { type: 'khuvuc', value: kv.id, label: `${kv.name} (${mien ? mien.name : ''})` };
                }
            });
        }
        
        // Tìm trong tỉnh
        if (!foundItem) {
            drilldownData.tinhs.forEach(tinh => {
                if (tinh.id === value) {
                    const khuvuc = drilldownData.khuvucs.find(kv => kv.id === tinh.khuvucId);
                    foundItem = { type: 'tinh', value: tinh.id, label: `${tinh.name} (${khuvuc ? khuvuc.name : ''})` };
                }
            });
        }
        
        if (foundItem) {
            selectDrilldownItem(foundItem.type, foundItem.value, foundItem.label);
        }
    }
}

// Xóa lọc drilldown
function clearDrilldownSelection() {
    selectDrilldownItem('all', 'all', 'Tất cả dữ liệu');
}

// Toggle drilldown dropdown
document.addEventListener('DOMContentLoaded', function() {
    const select = document.getElementById('drilldownSelect');
    const dropdown = document.getElementById('drilldownDropdown');
    
    select.addEventListener('focus', function() {
        dropdown.classList.add('show');
    });
    
    select.addEventListener('blur', function() {
        setTimeout(() => {
            if (!dropdown.matches(':hover')) {
                dropdown.classList.remove('show');
            }
        }, 100);
    });
    
    dropdown.addEventListener('mouseleave', function() {
        setTimeout(() => {
            if (!select.matches(':focus')) {
                dropdown.classList.remove('show');
            }
        }, 100);
    });
});

// Cập nhật drilldown data khi dữ liệu thay đổi
function updateDrilldownData() {
    if (groupedData.length > 0) {
        initDrilldownData();
    }
}
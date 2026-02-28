// Các hàm tiện ích

// Biến toàn cục
let allData = [];
let filteredData = [];
let groupedData = [];
let collapsedKVGroups = new Set();
let collapsedAreas = new Set();
let collapsedTinhGroups = new Set();

// Hàm định dạng số tiền VND - KHÔNG hiển thị ký hiệu ₫
function formatCurrency(number) {
    return new Intl.NumberFormat('vi-VN', { 
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0
    }).format(number);
}

// Hàm định dạng ngày
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

// Hàm lấy tuần của năm từ ngày
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// Hàm trích xuất KV từ mã khu vực và trả về tên nhóm
function extractKVGroup(maKhuVuc) {
    // Tìm phần chữ ở đầu mã (ví dụ: "KV" từ "KV001", "KV" từ "KV01")
    const match = maKhuVuc.match(/^[A-Za-z]+/);
    const prefix = match ? match[0].toUpperCase() : 'KHAC';
    
    // Ánh xạ mã đầu thành tên nhóm
    const groupNames = {
        'KV': 'Miền Bắc',
        'MB': 'Bán buôn',
        'MT': 'Miền Trung',
        'MN': 'Miền Nam'
    };
    
    // Trả về tên nhóm nếu có, nếu không trả về mã gốc
    return groupNames[prefix] || prefix;
}

// Hàm trích xuất mã KV từ mã khu vực (chỉ lấy phần chữ)
function extractKVPrefix(maKhuVuc) {
    const match = maKhuVuc.match(/^[A-Za-z]+/);
    return match ? match[0].toUpperCase() : 'KHAC';
}

// Hàm toggle hiển thị chi tiết nhóm KV
function toggleKVGroup(kvGroup) {
    if (collapsedKVGroups.has(kvGroup)) {
        collapsedKVGroups.delete(kvGroup);
    } else {
        collapsedKVGroups.add(kvGroup);
    }
    applyFilter();
}

// Hàm toggle hiển thị chi tiết khu vực
function toggleArea(areaCode) {
    if (collapsedAreas.has(areaCode)) {
        collapsedAreas.delete(areaCode);
    } else {
        collapsedAreas.add(areaCode);
    }
    applyFilter();
}

// Hàm toggle hiển thị chi tiết tỉnh
function toggleTinhGroup(tinhName) {
    if (collapsedTinhGroups.has(tinhName)) {
        collapsedTinhGroups.delete(tinhName);
    } else {
        collapsedTinhGroups.add(tinhName);
    }
    applyFilter();
}

// Hàm thu gọn tất cả
function collapseAll() {
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    
    // Lấy tất cả các nhóm KV từ dữ liệu hiện tại
    if (groupedData.length > 0) {
        const kvGroups = groupByKV(groupedData);
        kvGroups.forEach(kv => {
            collapsedKVGroups.add(kv.kvGroup);
        });
        
        // Lấy tất cả các khu vực
        groupedData.forEach(area => {
            collapsedAreas.add(area.maKhuVuc);
        });
        
        // Lấy tất cả các tỉnh
        groupedData.forEach(area => {
            const tinhGroups = groupByTinhInArea(area);
            tinhGroups.forEach(tinh => {
                collapsedTinhGroups.add(tinh.tinh + '-' + area.maKhuVuc);
            });
        });
    }
    
    applyFilter();
}

// Hàm mở rộng tất cả
function expandAll() {
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    applyFilter();
}

// Hàm mở rộng chỉ nhóm Miền (KV lớn nhất)
function expandMiengroupOnly() {
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    
    // Đóng tất cả các khu vực và tỉnh
    if (groupedData.length > 0) {
        groupedData.forEach(area => {
            collapsedAreas.add(area.maKhuVuc);
            
            const tinhGroups = groupByTinhInArea(area);
            tinhGroups.forEach(tinh => {
                collapsedTinhGroups.add(tinh.tinh + '-' + area.maKhuVuc);
            });
        });
    }
    
    applyFilter();
}

// Hàm mở rộng chỉ nhóm Khu vực
function expandKhuVucOnly() {
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    
    // Mở tất cả các nhóm KV
    // Đóng tất cả các tỉnh
    if (groupedData.length > 0) {
        groupedData.forEach(area => {
            const tinhGroups = groupByTinhInArea(area);
            tinhGroups.forEach(tinh => {
                collapsedTinhGroups.add(tinh.tinh + '-' + area.maKhuVuc);
            });
        });
    }
    
    applyFilter();
}

// Hàm lấy danh sách các nhóm KV từ dữ liệu
function getKVGroupsFromData() {
    if (groupedData.length === 0) return [];
    return groupByKV(groupedData);
}

// Hàm lấy danh sách các khu vực từ dữ liệu
function getAreasFromData() {
    return groupedData;
}

// Hàm lấy danh sách các nhóm KV từ dữ liệu
function getKVGroupsFromData() {
    if (groupedData.length === 0) return [];
    return groupByKV(groupedData);
}

// Hàm lấy danh sách các khu vực từ dữ liệu
function getAreasFromData() {
    return groupedData;
}
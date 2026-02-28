// File chính điều khiển ứng dụng

// Hàm áp dụng bộ lọc
function applyFilter() {
    filteredData = filterData();
    const groupByArea = document.getElementById('groupByArea').value === 'true';
    const groupByKV = document.getElementById('groupByKV').value === 'true';
    
    if (groupByArea) {
        groupedData = groupDataByArea(filteredData);
        
        // Cập nhật drilldown data
        updateDrilldownData();
        
        if (groupByKV) {
            renderKVGroupedTable(groupedData);
        } else {
            renderAreaGroupedTable(groupedData);
        }
    } else {
        renderUngroupedTable(filteredData);
    }
    
    // Cập nhật header sau khi dữ liệu thay đổi
    setTimeout(() => {
        updateHeaderOnDataChange();
        // Cập nhật touch targets cho mobile
        if (typeof optimizeTouchTargets === 'function') {
            optimizeTouchTargets();
        }
    }, 100);
}

// Hàm xóa bộ lọc
function resetFilter() {
    document.getElementById('filterType').value = 'month'; // Đổi từ 'day' sang 'month'
    document.getElementById('groupByArea').value = 'true';
    document.getElementById('groupByKV').value = 'true';
    document.getElementById('groupByTinh').value = 'true';
    toggleDateFilters(); // Gọi để hiển thị filter tháng
    collapsedKVGroups.clear();
    collapsedAreas.clear();
    collapsedTinhGroups.clear();
    currentDrilldownSelection = {
        type: 'all',
        value: 'all',
        label: 'Tất cả dữ liệu'
    };
    filteredData = [...allData];
    groupedData = groupDataByArea(filteredData);
    
    // Cập nhật drilldown data
    updateDrilldownData();
    
    renderKVGroupedTable(groupedData);
    
    // Cập nhật header sau khi dữ liệu thay đổi
    setTimeout(() => {
        updateHeaderOnDataChange();
        // Cập nhật touch targets cho mobile
        if (typeof optimizeTouchTargets === 'function') {
            optimizeTouchTargets();
        }
    }, 100);
}

// Hàm tải dữ liệu từ file JSON
async function loadDataFromJSON() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    
    // Hiển thị trạng thái loading
    loading.style.display = 'block';
    error.style.display = 'none';
    
    try {
        // Tải dữ liệu từ file JSON
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const jsonData = await response.json();
        allData = jsonData.salesData;
        filteredData = [...allData];
        
        // Lấy ngày gần nhất làm mặc định
        const latestDate = allData.reduce((latest, item) => {
            return item.ngay > latest ? item.ngay : latest;
        }, '');
        
        if (latestDate) {
            // Set ngày cho filter ngày
            document.getElementById('selectedDay').value = latestDate;
            document.getElementById('startDate').value = latestDate;
            document.getElementById('endDate').value = latestDate;
            
            // Set tháng cho filter tháng (lấy từ ngày gần nhất)
            const latestMonth = latestDate.substring(0, 7); // Format: YYYY-MM
            document.getElementById('selectedMonth').value = latestMonth;
            
            // Set tuần cho filter tuần
            const date = new Date(latestDate);
            const year = date.getFullYear();
            const week = getWeekNumber(date);
            document.getElementById('selectedWeek').value = `${year}-W${String(week).padStart(2, '0')}`;
        }
        
        // Đặt mặc định filter type là 'month'
        document.getElementById('filterType').value = 'month';
        
        // Hiển thị filter tháng
        toggleDateFilters();
        
        // Hiển thị dữ liệu ban đầu
        resetFilter();
        
    } catch (err) {
        error.innerHTML = `Lỗi khi tải dữ liệu: ${err.message}<br>Kiểm tra xem file data.json có tồn tại không?`;
        error.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

// Khởi tạo khi trang được tải
document.addEventListener('DOMContentLoaded', function() {
    // Set mặc định filter type là 'month' trước khi toggle
    const filterType = document.getElementById('filterType');
    if (filterType) {
        filterType.value = 'month';
    }
    
    toggleDateFilters(); // Hiển thị filter mặc định (tháng)
    loadDataFromJSON();  // Tải dữ liệu
    
    // Khởi tạo mobile functionality nếu file đã được load
    if (typeof initMobileFunctionality === 'function') {
        setTimeout(() => {
            initMobileFunctionality();
        }, 1000);
    }
});
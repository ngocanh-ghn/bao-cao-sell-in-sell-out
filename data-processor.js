// Các hàm xử lý dữ liệu

// Hàm hiển thị/ẩn các loại filter 
function toggleDateFilters() {
    const filterType = document.getElementById('filterType').value;
    
    // Ẩn tất cả các filter
    document.getElementById('dayFilter').style.display = 'none';
    document.getElementById('weekFilter').style.display = 'none';
    document.getElementById('monthFilter').style.display = 'none';
    document.getElementById('rangeFilter').style.display = 'none';
    
    // Hiển thị filter được chọn
    document.getElementById(filterType + 'Filter').style.display = 'flex';
    
    // Đặt giá trị mặc định nếu chưa có
    const today = new Date().toISOString().split('T')[0];
    
    if (filterType === 'day') {
        const dayInput = document.getElementById('selectedDay');
        if (!dayInput.value) {
            dayInput.value = today;
        }
    } else if (filterType === 'week') {
        const weekInput = document.getElementById('selectedWeek');
        if (!weekInput.value) {
            weekInput.value = today.substring(0, 4) + '-W' + 
                String(getWeekNumber(new Date(today))).padStart(2, '0');
        }
    } else if (filterType === 'month') {
        const monthInput = document.getElementById('selectedMonth');
        if (!monthInput.value) {
            monthInput.value = today.substring(0, 7);
        }
    } else if (filterType === 'range') {
        const startDate = document.getElementById('startDate');
        const endDate = document.getElementById('endDate');
        if (!startDate.value) {
            startDate.value = today;
        }
        if (!endDate.value) {
            endDate.value = today;
        }
    }
}
// Hàm gộp dữ liệu theo khu vực
function groupDataByArea(data) {
    const grouped = {};
    
    data.forEach(item => {
        const areaCode = item.maKhuVuc;
        const tinh = item.tinh || '';
        const npp = item.NPP || '';
        const kvPrefix = extractKVPrefix(areaCode);
        const kvGroup = extractKVGroup(areaCode);
        
        if (!grouped[areaCode]) {
            grouped[areaCode] = {
                maKhuVuc: areaCode,
                tinh: tinh,
                npp: npp,
                kvPrefix: kvPrefix,
                kvGroup: kvGroup,
                chiTiet: [],
                tongDoanhSoBan: 0,
                tongChietKhau: 0,
                tongGiaTriTraLai: 0,
                tongGiaTriGiamGia: 0,
                tongDoanhThuThuan: 0
            };
        }
        
        // Xử lý dữ liệu null/undefined
        const chietKhau = item.chietKhau || 0;
        const giaTriGiamGia = item.giaTriGiamGia || 0;
        const doanhThuThuan = item.doanhThuThuan || (item.doanhSoBan - chietKhau - (item.giaTriTraLai || 0) - giaTriGiamGia);
        
        grouped[areaCode].chiTiet.push({
            ...item,
            chietKhau: chietKhau,
            giaTriGiamGia: giaTriGiamGia,
            doanhThuThuan: doanhThuThuan
        });
        
        grouped[areaCode].tongDoanhSoBan += item.doanhSoBan || 0;
        grouped[areaCode].tongChietKhau += chietKhau;
        grouped[areaCode].tongGiaTriTraLai += item.giaTriTraLai || 0;
        grouped[areaCode].tongGiaTriGiamGia += giaTriGiamGia;
        grouped[areaCode].tongDoanhThuThuan += doanhThuThuan;
    });
    
    return Object.values(grouped);
}

// Hàm nhóm dữ liệu theo KV (gộp các khu vực có KV ở đầu)
function groupByKV(data) {
    const kvGroups = {};
    
    // Nhóm các khu vực theo KV
    data.forEach(area => {
        const kvGroup = area.kvGroup;
        
        if (!kvGroups[kvGroup]) {
            kvGroups[kvGroup] = {
                kvGroup: kvGroup,
                kvPrefix: area.kvPrefix,
                areas: [],
                tongDoanhSoBan: 0,
                tongChietKhau: 0,
                tongGiaTriTraLai: 0,
                tongGiaTriGiamGia: 0,
                tongDoanhThuThuan: 0,
                soKhuVuc: 0,
                soKhachHang: 0
            };
        }
        
        kvGroups[kvGroup].areas.push(area);
        kvGroups[kvGroup].tongDoanhSoBan += area.tongDoanhSoBan;
        kvGroups[kvGroup].tongChietKhau += area.tongChietKhau;
        kvGroups[kvGroup].tongGiaTriTraLai += area.tongGiaTriTraLai;
        kvGroups[kvGroup].tongGiaTriGiamGia += area.tongGiaTriGiamGia;
        kvGroups[kvGroup].tongDoanhThuThuan += area.tongDoanhThuThuan;
        kvGroups[kvGroup].soKhuVuc += 1;
        kvGroups[kvGroup].soKhachHang += area.chiTiet.length;
    });
    
    return Object.values(kvGroups);
}

// Hàm nhóm dữ liệu theo tỉnh (trong cùng 1 khu vực)
function groupByTinhInArea(area) {
    const tinhGroups = {};
    
    area.chiTiet.forEach(item => {
        const tinh = item.tinh || 'Không xác định';
        
        if (!tinhGroups[tinh]) {
            tinhGroups[tinh] = {
                tinh: tinh,
                chiTiet: [],
                tongDoanhSoBan: 0,
                tongChietKhau: 0,
                tongGiaTriTraLai: 0,
                tongGiaTriGiamGia: 0,
                tongDoanhThuThuan: 0,
                soKhachHang: 0
            };
        }
        
        tinhGroups[tinh].chiTiet.push(item);
        tinhGroups[tinh].tongDoanhSoBan += item.doanhSoBan || 0;
        tinhGroups[tinh].tongChietKhau += item.chietKhau || 0;
        tinhGroups[tinh].tongGiaTriTraLai += item.giaTriTraLai || 0;
        tinhGroups[tinh].tongGiaTriGiamGia += item.giaTriGiamGia || 0;
        tinhGroups[tinh].tongDoanhThuThuan += item.doanhThuThuan || 0;
        tinhGroups[tinh].soKhachHang += 1;
    });
    
    return Object.values(tinhGroups);
}

// Hàm lọc dữ liệu
function filterData() {
    const filterType = document.getElementById('filterType').value;
    let result = [...allData];
    
    if (filterType === 'day') {
        const selectedDay = document.getElementById('selectedDay').value;
        if (selectedDay) {
            result = allData.filter(item => item.ngay === selectedDay);
        }
        
    } else if (filterType === 'week') {
        const selectedWeek = document.getElementById('selectedWeek').value;
        if (selectedWeek) {
            const [year, week] = selectedWeek.split('-W');
            result = allData.filter(item => {
                const itemDate = new Date(item.ngay);
                const itemWeek = getWeekNumber(itemDate);
                return itemDate.getFullYear() == year && itemWeek == week;
            });
        }
        
    } else if (filterType === 'month') {
        const selectedMonth = document.getElementById('selectedMonth').value;
        if (selectedMonth) {
            result = allData.filter(item => item.ngay.startsWith(selectedMonth));
        }
        
    } else if (filterType === 'range') {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        if (startDate && endDate) {
            result = allData.filter(item => {
                return item.ngay >= startDate && item.ngay <= endDate;
            });
        }
    }
    
    return result;
}
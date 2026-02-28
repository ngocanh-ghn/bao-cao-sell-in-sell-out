// Hàm hiển thị dữ liệu gộp theo KV, tỉnh và khu vực
function renderKVGroupedTable(data) {
    const tableBody = document.getElementById('tableBody');
    const tableFooter = document.getElementById('tableFooter');
    const summaryDiv = document.getElementById('summary');
    
    // Xóa nội dung cũ
    tableBody.innerHTML = '';
    
    // Tính tổng tổng thể
    let grandTotals = {
        doanhSoBan: 0,
        chietKhau: 0,
        giaTriTraLai: 0,
        giaTriGiamGia: 0,
        doanhThuThuan: 0,
        soKhuVuc: 0,
        soKhachHang: 0
    };
    
    // Nhóm dữ liệu theo KV
    const kvGroups = groupByKV(data);
    const groupByTinh = document.getElementById('groupByTinh').value === 'true';
    
    // Hiển thị dữ liệu đã gộp
    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px;">
                    Không có dữ liệu phù hợp với bộ lọc
                </td>
            </tr>
        `;
    } else {
        // Hiển thị từng nhóm KV
        kvGroups.forEach(kvGroup => {
            const isKVCollapsed = collapsedKVGroups.has(kvGroup.kvGroup);
            
            // Dòng tổng nhóm KV - cho phép xuống dòng
            const kvRow = document.createElement('tr');
            kvRow.className = `kv-group-row ${isKVCollapsed ? '' : 'collapsed'}`;
            kvRow.innerHTML = `
                <td colspan="6" class="toggle-group wrap-text" onclick="toggleKVGroup('${kvGroup.kvGroup}')">
                    <span class="toggle-icon">${isKVCollapsed ? '▶' : '▼'}</span>
                    <strong>${kvGroup.kvGroup} (${kvGroup.kvPrefix}):</strong> 
                    <span class="group-summary">
                        Số khu vực: ${kvGroup.soKhuVuc} - 
                        Số đơn: ${kvGroup.soKhachHang} - 
                        Tổng doanh số: ${formatCurrency(kvGroup.tongDoanhSoBan)} - 
                        Tổng doanh thu: ${formatCurrency(kvGroup.tongDoanhThuThuan)}
                    </span>
                </td>
            `;
            tableBody.appendChild(kvRow);
            
            // Cập nhật tổng tổng thể
            grandTotals.doanhSoBan += kvGroup.tongDoanhSoBan;
            grandTotals.chietKhau += kvGroup.tongChietKhau;
            grandTotals.giaTriTraLai += kvGroup.tongGiaTriTraLai;
            grandTotals.giaTriGiamGia += kvGroup.tongGiaTriGiamGia;
            grandTotals.doanhThuThuan += kvGroup.tongDoanhThuThuan;
            grandTotals.soKhuVuc += kvGroup.soKhuVuc;
            grandTotals.soKhachHang += kvGroup.soKhachHang;
            
            // Chi tiết từng khu vực trong nhóm KV
            if (!isKVCollapsed) {
                kvGroup.areas.forEach(area => {
                    const isAreaCollapsed = collapsedAreas.has(area.maKhuVuc);
                    
                    // Dòng tổng khu vực - cho phép xuống dòng
                    const areaRow = document.createElement('tr');
                    areaRow.className = `area-row group-details ${isAreaCollapsed ? '' : 'collapsed'}`;
                    areaRow.innerHTML = `
                        <td colspan="6" class="toggle-group wrap-text" onclick="toggleArea('${area.maKhuVuc}')">
                            <span class="toggle-icon">${isAreaCollapsed ? '▶' : '▼'}</span>
                            <strong>${area.maKhuVuc}</strong> - 
                            <span class="group-summary">
                                Số đơn: ${area.chiTiet.length} - 
                                Tổng doanh số: ${formatCurrency(area.tongDoanhSoBan)} - 
                                Tổng doanh thu: ${formatCurrency(area.tongDoanhThuThuan)}
                            </span>
                        </td>
                    `;
                    tableBody.appendChild(areaRow);
                    
                    // Chi tiết từng tỉnh trong khu vực
                    if (!isAreaCollapsed && groupByTinh) {
                        const tinhGroups = groupByTinhInArea(area);
                        
                        tinhGroups.forEach(tinhGroup => {
                            const isTinhCollapsed = collapsedTinhGroups.has(tinhGroup.tinh + '-' + area.maKhuVuc);
                            
                            // Dòng tổng tỉnh - cho phép xuống dòng
                            const tinhRow = document.createElement('tr');
                            tinhRow.className = `tinh-group-row group-details area-details ${isTinhCollapsed ? '' : 'collapsed'}`;
                            tinhRow.innerHTML = `
                                <td colspan="6" class="toggle-group wrap-text" onclick="toggleTinhGroup('${tinhGroup.tinh + '-' + area.maKhuVuc}')">
                                    <span class="toggle-icon">${isTinhCollapsed ? '▶' : '▼'}</span>
                                    <strong>${tinhGroup.tinh}</strong> - 
                                    <span class="group-summary">
                                        Số đơn: ${tinhGroup.soKhachHang} - 
                                        Tổng doanh số: ${formatCurrency(tinhGroup.tongDoanhSoBan)} - 
                                        Tổng doanh thu: ${formatCurrency(tinhGroup.tongDoanhThuThuan)}
                                    </span>
                                </td>
                            `;
                            tableBody.appendChild(tinhRow);
                            
                            // Chi tiết từng khách hàng trong tỉnh (giữ nguyên, không xuống dòng)
                            if (!isTinhCollapsed) {
                                tinhGroup.chiTiet.forEach(item => {
                                    const detailRow = document.createElement('tr');
                                    detailRow.className = 'group-details area-details tinh-details';
                                    detailRow.innerHTML = `
                                        <td>${item.NPP || ''}</td>
                                        <td style="text-align: right;">${formatCurrency(item.doanhSoBan || 0)}</td>
                                        <td style="text-align: right;">${formatCurrency(item.chietKhau || 0)}</td>
                                        <td style="text-align: right;">${formatCurrency(item.giaTriTraLai || 0)}</td>
                                        <td style="text-align: right;">${formatCurrency(item.giaTriGiamGia || 0)}</td>
                                        <td style="text-align: right;">${formatCurrency(item.doanhThuThuan || 0)}</td>
                                    `;
                                    tableBody.appendChild(detailRow);
                                });
                                
                                // Dòng tổng của tỉnh
                                const tinhTotalRow = document.createElement('tr');
                                tinhTotalRow.className = 'area-total group-details area-details tinh-details';
                                tinhTotalRow.innerHTML = `
                                    <td style="text-align: right;" class="wrap-text"><strong>${tinhGroup.tinh}:</strong></td>
                                    <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongDoanhSoBan)}</strong></td>
                                    <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongChietKhau)}</strong></td>
                                    <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongGiaTriTraLai)}</strong></td>
                                    <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongGiaTriGiamGia)}</strong></td>
                                    <td style="text-align: right; color: #E65100;"><strong>${formatCurrency(tinhGroup.tongDoanhThuThuan)}</strong></td>
                                `;
                                tableBody.appendChild(tinhTotalRow);
                            }
                        });
                    } else if (!isAreaCollapsed) {
                        // Hiển thị trực tiếp chi tiết khách hàng nếu không nhóm theo tỉnh
                        area.chiTiet.forEach(item => {
                            const detailRow = document.createElement('tr');
                            detailRow.className = 'group-details area-details';
                            detailRow.innerHTML = `
                                <td>${item.NPP || ''}</td>
                                <td style="text-align: right;">${formatCurrency(item.doanhSoBan || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.chietKhau || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.giaTriTraLai || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.giaTriGiamGia || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.doanhThuThuan || 0)}</td>
                            `;
                            tableBody.appendChild(detailRow);
                        });
                    }
                    
                    // Dòng tổng của khu vực
                    if (!isAreaCollapsed) {
                        const areaTotalRow = document.createElement('tr');
                        areaTotalRow.className = 'area-total group-details area-details';
                        areaTotalRow.innerHTML = `
                            <td style="text-align: right;" class="wrap-text"><strong>Tổng ${area.maKhuVuc}:</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(area.tongDoanhSoBan)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(area.tongChietKhau)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(area.tongGiaTriTraLai)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(area.tongGiaTriGiamGia)}</strong></td>
                            <td style="text-align: right; color: #E65100;"><strong>${formatCurrency(area.tongDoanhThuThuan)}</strong></td>
                        `;
                        tableBody.appendChild(areaTotalRow);
                    }
                });
                
                // Dòng tổng của nhóm KV
                const kvTotalRow = document.createElement('tr');
                kvTotalRow.className = 'group-details';
                kvTotalRow.style.backgroundColor = '#FFB74D';
                kvTotalRow.innerHTML = `
                    <td style="text-align: right;" class="wrap-text"><strong>TỔNG ${kvGroup.kvGroup}:</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(kvGroup.tongDoanhSoBan)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(kvGroup.tongChietKhau)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(kvGroup.tongGiaTriTraLai)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(kvGroup.tongGiaTriGiamGia)}</strong></td>
                    <td style="text-align: right; color: #D84315;"><strong>${formatCurrency(kvGroup.tongDoanhThuThuan)}</strong></td>
                `;
                tableBody.appendChild(kvTotalRow);
            }
        });
        
        // Hiển thị tổng cộng tổng 
        tableFooter.innerHTML = `
            <tr style="background-color: #FF9800; font-weight: bold; color: white;">
                <td style="text-align: right;" class="wrap-text">TỔNG CỘNG TẤT CẢ:</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.doanhSoBan)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.chietKhau)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.giaTriTraLai)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.giaTriGiamGia)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.doanhThuThuan)}</td>
            </tr>
        `;
        
        // Hiển thị tóm tắt
        let kvSummary = '';
        kvGroups.forEach(kv => {
            kvSummary += `<div class="summary-item">${kv.kvGroup}: <span class="summary-value">${formatCurrency(kv.tongDoanhThuThuan)}</span> (${kv.soKhuVuc} khu vực)</div>`;
        });
        
        summaryDiv.innerHTML = `
            <div class="summary-item">Số nhóm: <span class="summary-value">${kvGroups.length}</span></div>
            <div class="summary-item">Số khu vực: <span class="summary-value">${grandTotals.soKhuVuc}</span></div>
            <div class="summary-item">Số đơn: <span class="summary-value">${grandTotals.soKhachHang}</span></div>
            <div class="summary-item">Tổng doanh số: <span class="summary-value">${formatCurrency(grandTotals.doanhSoBan)}</span></div>
            <div class="summary-item">Tổng doanh thu: <span class="summary-value">${formatCurrency(grandTotals.doanhThuThuan)}</span></div>
            <br>
            <strong>Tổng theo nhóm:</strong><br>
            ${kvSummary}
        `;
        summaryDiv.style.display = 'block';
    }
    
    // THÊM DÒNG NÀY VÀO CUỐI HÀM
    updateHeaderOnDataChange();
}

// Hàm hiển thị dữ liệu gộp theo khu vực (không nhóm theo KV)
function renderAreaGroupedTable(data) {
    const tableBody = document.getElementById('tableBody');
    const tableFooter = document.getElementById('tableFooter');
    const summaryDiv = document.getElementById('summary');
    
    // Xóa nội dung cũ
    tableBody.innerHTML = '';
    
    // Tính tổng tổng thể
    let grandTotals = {
        doanhSoBan: 0,
        chietKhau: 0,
        giaTriTraLai: 0,
        giaTriGiamGia: 0,
        doanhThuThuan: 0,
        soKhachHang: 0
    };
    
    const groupByTinh = document.getElementById('groupByTinh').value === 'true';
    
    // Hiển thị dữ liệu đã gộp
    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px;">
                    Không có dữ liệu phù hợp với bộ lọc
                </td>
            </tr>
        `;
    } else {
        // Hiển thị từng khu vực
        data.forEach(area => {
            const isAreaCollapsed = collapsedAreas.has(area.maKhuVuc);
            
            // Dòng tổng khu vực - cho phép xuống dòng
            const areaRow = document.createElement('tr');
            areaRow.className = `area-row ${isAreaCollapsed ? '' : 'collapsed'}`;
            areaRow.innerHTML = `
                <td colspan="6" class="toggle-group wrap-text" onclick="toggleArea('${area.maKhuVuc}')">
                    <span class="toggle-icon">${isAreaCollapsed ? '▶' : '▼'}</span>
                    <strong>Khu vực: ${area.maKhuVuc} (${area.kvGroup})</strong> - 
                    <span class="group-summary">
                        Tỉnh: ${area.tinh || ''} - 
                        NPP: ${area.npp || ''} - 
                        Số đơn: ${area.chiTiet.length} - 
                        Tổng doanh số: ${formatCurrency(area.tongDoanhSoBan)} - 
                        Tổng doanh thu: ${formatCurrency(area.tongDoanhThuThuan)}
                    </span>
                </td>
            `;
            tableBody.appendChild(areaRow);
            
            // Cập nhật tổng tổng thể
            grandTotals.doanhSoBan += area.tongDoanhSoBan;
            grandTotals.chietKhau += area.tongChietKhau;
            grandTotals.giaTriTraLai += area.tongGiaTriTraLai;
            grandTotals.giaTriGiamGia += area.tongGiaTriGiamGia;
            grandTotals.doanhThuThuan += area.tongDoanhThuThuan;
            grandTotals.soKhachHang += area.chiTiet.length;
            
            // Chi tiết từng tỉnh trong khu vực
            if (!isAreaCollapsed && groupByTinh) {
                const tinhGroups = groupByTinhInArea(area);
                
                tinhGroups.forEach(tinhGroup => {
                    const isTinhCollapsed = collapsedTinhGroups.has(tinhGroup.tinh + '-' + area.maKhuVuc);
                    
                    // Dòng tổng tỉnh - cho phép xuống dòng
                    const tinhRow = document.createElement('tr');
                    tinhRow.className = `tinh-group-row area-details ${isTinhCollapsed ? '' : 'collapsed'}`;
                    tinhRow.innerHTML = `
                        <td colspan="6" class="toggle-group wrap-text" onclick="toggleTinhGroup('${tinhGroup.tinh + '-' + area.maKhuVuc}')">
                            <span class="toggle-icon">${isTinhCollapsed ? '▶' : '▼'}</span>
                            <strong>Tỉnh: ${tinhGroup.tinh}</strong> - 
                            <span class="group-summary">
                                Số đơn: ${tinhGroup.soKhachHang} - 
                                Tổng doanh số: ${formatCurrency(tinhGroup.tongDoanhSoBan)} - 
                                Tổng doanh thu: ${formatCurrency(tinhGroup.tongDoanhThuThuan)}
                            </span>
                        </td>
                    `;
                    tableBody.appendChild(tinhRow);
                    
                    // Chi tiết từng khách hàng trong tỉnh
                    if (!isTinhCollapsed) {
                        tinhGroup.chiTiet.forEach(item => {
                            const detailRow = document.createElement('tr');
                            detailRow.className = 'area-details tinh-details';
                            detailRow.innerHTML = `
                                <td>${item.NPP || ''}</td>
                                <td style="text-align: right;">${formatCurrency(item.doanhSoBan || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.chietKhau || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.giaTriTraLai || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.giaTriGiamGia || 0)}</td>
                                <td style="text-align: right;">${formatCurrency(item.doanhThuThuan || 0)}</td>
                            `;
                            tableBody.appendChild(detailRow);
                        });
                        
                        // Dòng tổng của tỉnh
                        const tinhTotalRow = document.createElement('tr');
                        tinhTotalRow.className = 'area-total area-details tinh-details';
                        tinhTotalRow.innerHTML = `
                            <td style="text-align: right;" class="wrap-text"><strong>${tinhGroup.tinh}:</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongDoanhSoBan)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongChietKhau)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongGiaTriTraLai)}</strong></td>
                            <td style="text-align: right;"><strong>${formatCurrency(tinhGroup.tongGiaTriGiamGia)}</strong></td>
                            <td style="text-align: right; color: #E65100;"><strong>${formatCurrency(tinhGroup.tongDoanhThuThuan)}</strong></td>
                        `;
                        tableBody.appendChild(tinhTotalRow);
                    }
                });
            } else if (!isAreaCollapsed) {
                // Hiển thị trực tiếp chi tiết khách hàng nếu không nhóm theo tỉnh
                area.chiTiet.forEach(item => {
                    const detailRow = document.createElement('tr');
                    detailRow.className = 'area-details';
                    detailRow.innerHTML = `
                        <td>${item.NPP || ''}</td>
                        <td style="text-align: right;">${formatCurrency(item.doanhSoBan || 0)}</td>
                        <td style="text-align: right;">${formatCurrency(item.chietKhau || 0)}</td>
                        <td style="text-align: right;">${formatCurrency(item.giaTriTraLai || 0)}</td>
                        <td style="text-align: right;">${formatCurrency(item.giaTriGiamGia || 0)}</td>
                        <td style="text-align: right;">${formatCurrency(item.doanhThuThuan || 0)}</td>
                    `;
                    tableBody.appendChild(detailRow);
                });
            }
            
            // Dòng tổng của khu vực
            if (!isAreaCollapsed) {
                const areaTotalRow = document.createElement('tr');
                areaTotalRow.className = 'area-total area-details';
                areaTotalRow.innerHTML = `
                    <td style="text-align: right;" class="wrap-text"><strong>Tổng ${area.maKhuVuc}:</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(area.tongDoanhSoBan)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(area.tongChietKhau)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(area.tongGiaTriTraLai)}</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(area.tongGiaTriGiamGia)}</strong></td>
                    <td style="text-align: right; color: #E65100;"><strong>${formatCurrency(area.tongDoanhThuThuan)}</strong></td>
                `;
                tableBody.appendChild(areaTotalRow);
            }
        });
        
        // Hiển thị tổng cộng tổng thể
        tableFooter.innerHTML = `
            <tr style="background-color: #FFCC80; font-weight: bold;">
                <td style="text-align: right;" class="wrap-text">TỔNG CỘNG TẤT CẢ KHU VỰC:</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.doanhSoBan)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.chietKhau)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.giaTriTraLai)}</td>
                <td style="text-align: right;">${formatCurrency(grandTotals.giaTriGiamGia)}</td>
                <td style="text-align: right; color: #BF360C;">${formatCurrency(grandTotals.doanhThuThuan)}</td>
            </tr>
        `;
        
        // Hiển thị tóm tắt
        summaryDiv.innerHTML = `
            <div class="summary-item">Số khu vực: <span class="summary-value">${data.length}</span></div>
            <div class="summary-item">Số đơn: <span class="summary-value">${grandTotals.soKhachHang}</span></div>
            <div class="summary-item">Tổng doanh số: <span class="summary-value">${formatCurrency(grandTotals.doanhSoBan)}</span></div>
            <div class="summary-item">Tổng doanh thu: <span class="summary-value">${formatCurrency(grandTotals.doanhThuThuan)}</span></div>
        `;
        summaryDiv.style.display = 'block';
    }
    
    // THÊM DÒNG NÀY VÀO CUỐI HÀM
    updateHeaderOnDataChange();
}

// Hàm hiển thị dữ liệu không gộp
function renderUngroupedTable(data) {
    const tableBody = document.getElementById('tableBody');
    const tableFooter = document.getElementById('tableFooter');
    const summaryDiv = document.getElementById('summary');
    
    // Xóa nội dung cũ
    tableBody.innerHTML = '';
    
    // Tính tổng các cột
    let totals = {
        doanhSoBan: 0,
        chietKhau: 0,
        giaTriTraLai: 0,
        giaTriGiamGia: 0,
        doanhThuThuan: 0
    };
    
    // Thêm dữ liệu mới
    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px;">
                    Không có dữ liệu phù hợp với bộ lọc
                </td>
            </tr>
        `;
    } else {
        data.forEach(item => {
            // Xử lý dữ liệu null/undefined
            const chietKhau = item.chietKhau || 0;
            const giaTriGiamGia = item.giaTriGiamGia || 0;
            const giaTriTraLai = item.giaTriTraLai || 0;
            const doanhSoBan = item.doanhSoBan || 0;
            const doanhThuThuan = item.doanhThuThuan || (doanhSoBan - chietKhau - giaTriTraLai - giaTriGiamGia);
            
            // Cập nhật tổng
            totals.doanhSoBan += doanhSoBan;
            totals.chietKhau += chietKhau;
            totals.giaTriTraLai += giaTriTraLai;
            totals.giaTriGiamGia += giaTriGiamGia;
            totals.doanhThuThuan += doanhThuThuan;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.NPP || ''}</td>
                <td style="text-align: right;">${formatCurrency(doanhSoBan)}</td>
                <td style="text-align: right;">${formatCurrency(chietKhau)}</td>
                <td style="text-align: right;">${formatCurrency(giaTriTraLai)}</td>
                <td style="text-align: right;">${formatCurrency(giaTriGiamGia)}</td>
                <td style="text-align: right; font-weight: bold;">${formatCurrency(doanhThuThuan)}</td>
            `;
            tableBody.appendChild(row);
        });
        
        // Hiển thị tổng cộng
        tableFooter.innerHTML = `
            <tr style="background-color: #FFECB3; font-weight: bold;">
                <td style="text-align: right;" class="wrap-text">Tổng cộng:</td>
                <td style="text-align: right;">${formatCurrency(totals.doanhSoBan)}</td>
                <td style="text-align: right;">${formatCurrency(totals.chietKhau)}</td>
                <td style="text-align: right;">${formatCurrency(totals.giaTriTraLai)}</td>
                <td style="text-align: right;">${formatCurrency(totals.giaTriGiamGia)}</td>
                <td style="text-align: right; color: #E65100;">${formatCurrency(totals.doanhThuThuan)}</td>
            </tr>
        `;
        
        // Hiển thị tóm tắt
        summaryDiv.innerHTML = `
            <div class="summary-item">Số bản ghi: <span class="summary-value">${data.length}</span></div>
            <div class="summary-item">Tổng doanh số: <span class="summary-value">${formatCurrency(totals.doanhSoBan)}</span></div>
            <div class="summary-item">Tổng doanh thu thuần: <span class="summary-value">${formatCurrency(totals.doanhThuThuan)}</span></div>
        `;
        summaryDiv.style.display = 'block';
    }
    
    // THÊM DÒNG NÀY VÀO CUỐI HÀM
    updateHeaderOnDataChange();
}
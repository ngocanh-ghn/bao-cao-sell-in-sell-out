// Mobile-specific functionality

// Biến để theo dõi trạng thái
let isMobileDevice = false;
let touchStartY = 0;
let touchEndY = 0;

// Kiểm tra thiết bị mobile
function checkMobileDevice() {
    isMobileDevice = window.matchMedia("(max-width: 768px)").matches;
    return isMobileDevice;
}

// Khởi tạo chức năng cho mobile
function initMobileFunctionality() {
    checkMobileDevice();
    
    // Lắng nghe thay đổi kích thước màn hình
    window.addEventListener('resize', function() {
        checkMobileDevice();
    });
    
    // Thêm touch events cho các dropdown
    initMobileDropdowns();
    
    // Tối ưu touch targets
    optimizeTouchTargets();
    
    // Thêm swipe để đóng dropdown
    initSwipeToClose();
}

// Khởi tạo dropdowns cho mobile
function initMobileDropdowns() {
    if (!isMobileDevice) return;
    
    const drilldownSelect = document.getElementById('drilldownSelect');
    const drilldownDropdown = document.getElementById('drilldownDropdown');
    
    if (drilldownSelect && drilldownDropdown) {
        // Đóng dropdown khi chạm ra ngoài
        document.addEventListener('touchstart', function(e) {
            if (!drilldownSelect.contains(e.target) && !drilldownDropdown.contains(e.target)) {
                drilldownDropdown.classList.remove('show');
            }
        });
    }
}

// Tối ưu touch targets
function optimizeTouchTargets() {
    if (!isMobileDevice) return;
    
    // Tăng kích thước vùng touch cho các nút toggle
    const toggleIcons = document.querySelectorAll('.toggle-icon');
    toggleIcons.forEach(icon => {
        icon.style.padding = '12px';
        icon.style.margin = '-12px';
    });
    
    // Tăng kích thước vùng touch cho các drilldown items
    const drilldownItems = document.querySelectorAll('.drilldown-item');
    drilldownItems.forEach(item => {
        item.style.padding = '15px 12px';
    });
}

// Thêm swipe để đóng dropdown
function initSwipeToClose() {
    if (!isMobileDevice) return;
    
    const drilldownDropdown = document.getElementById('drilldownDropdown');
    
    if (drilldownDropdown) {
        drilldownDropdown.addEventListener('touchstart', function(e) {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        drilldownDropdown.addEventListener('touchmove', function(e) {
            touchEndY = e.touches[0].clientY;
        }, { passive: true });
        
        drilldownDropdown.addEventListener('touchend', function() {
            const swipeDistance = touchEndY - touchStartY;
            
            // Swipe xuống để đóng
            if (swipeDistance > 50) {
                drilldownDropdown.classList.remove('show');
            }
        });
    }
}

// Xử lý orientation change
window.addEventListener('orientationchange', function() {
    // Đợi một chút để layout ổn định
    setTimeout(() => {
        checkMobileDevice();
        
        // Cập nhật fixed header nếu có
        if (typeof updateHeaderOnDataChange === 'function') {
            updateHeaderOnDataChange();
        }
        
        // Scroll lên đầu để tránh lỗi layout
        window.scrollTo(0, 0);
    }, 200);
});

// Ngăn zoom khi double tap trên iOS
document.addEventListener('touchstart', function(e) {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

// Export functions
window.checkMobileDevice = checkMobileDevice;
window.initMobileFunctionality = initMobileFunctionality;
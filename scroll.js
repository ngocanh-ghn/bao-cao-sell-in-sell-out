// Scroll functionality - Fixed header and Back to Top button

// Biến toàn cục
let originalHeader = null;
let fixedHeader = null;
let isHeaderFixed = false;
let headerOffsetTop = 0;
let headerHeight = 0;
let lastScrollTop = 0;
let scrollTimeout = null;

// Khởi tạo chức năng scroll
function initScrollFunctionality() {
    // Tạo header clone để cố định
    createFixedHeader();
    
    // Tính toán vị trí và kích thước header
    calculateHeaderPosition();
    
    // Thêm sự kiện scroll
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Thêm sự kiện resize
    window.addEventListener('resize', handleResize);
    
    // Thêm touch events cho mobile
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    
    // Khởi tạo nút Back to Top
    initBackToTopButton();
}

// Xử lý resize
function handleResize() {
    // Debounce resize event
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        calculateHeaderPosition();
        if (isHeaderFixed) {
            fixHeader();
        }
    }, 250);
}

// Xử lý touch start
function handleTouchStart(e) {
    // Lưu vị trí touch bắt đầu
    window.touchStartY = e.touches[0].clientY;
}

// Xử lý touch move
function handleTouchMove(e) {
    // Có thể thêm logic để ẩn header khi scroll xuống trên mobile
    const touchY = e.touches[0].clientY;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 100) {
        const scrollDelta = window.touchStartY - touchY;
        
        // Nếu scroll xuống và header đang fixed
        if (scrollDelta > 10 && isHeaderFixed) {
            // Có thể ẩn header nếu cần
        }
    }
}

// Xử lý touch end
function handleTouchEnd(e) {
    // Reset touch position
    window.touchStartY = null;
}

// Tạo header clone để cố định
function createFixedHeader() {
    const tableHeader = document.getElementById('tableHeader');
    if (!tableHeader) return;
    
    originalHeader = tableHeader;
    
    // Tạo clone của header
    const clone = tableHeader.cloneNode(true);
    clone.id = 'fixedHeader';
    clone.className = 'fixed-header';
    clone.style.display = 'none';
    
    // Thêm vào table container
    const tableContainer = document.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.appendChild(clone);
        fixedHeader = clone;
    }
}

// Tính toán vị trí và kích thước header
function calculateHeaderPosition() {
    if (!originalHeader) return;
    
    const rect = originalHeader.getBoundingClientRect();
    headerOffsetTop = rect.top + window.pageYOffset;
    headerHeight = rect.height;
    
    // Cập nhật chiều cao cho fixed header
    if (fixedHeader) {
        const fixedHeaderCells = fixedHeader.querySelectorAll('th');
        const originalHeaderCells = originalHeader.querySelectorAll('th');
        
        // Đảm bảo chiều rộng cột khớp nhau
        originalHeaderCells.forEach((cell, index) => {
            if (fixedHeaderCells[index]) {
                const width = cell.offsetWidth;
                fixedHeaderCells[index].style.width = width + 'px';
                fixedHeaderCells[index].style.minWidth = width + 'px';
                fixedHeaderCells[index].style.maxWidth = width + 'px';
            }
        });
    }
}

// Xử lý sự kiện scroll
function handleScroll() {
    // Kiểm tra và cố định header
    checkHeaderFixed();
    
    // Kiểm tra và hiển thị nút Back to Top
    checkBackToTopButton();
    
    // Lưu vị trí scroll hiện tại
    lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
}

// Kiểm tra và cố định header
function checkHeaderFixed() {
    if (!originalHeader || !fixedHeader) return;
    
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const tableContainer = document.querySelector('.table-container');
    
    if (!tableContainer) return;
    
    const tableRect = tableContainer.getBoundingClientRect();
    const tableBottom = tableRect.bottom + scrollTop;
    
    // Kiểm tra xem header có vượt quá đầu trang không
    if (scrollTop > headerOffsetTop && scrollTop < tableBottom - headerHeight) {
        if (!isHeaderFixed) {
            fixHeader();
        }
    } else {
        if (isHeaderFixed) {
            unfixHeader();
        }
    }
    
    // Đảm bảo fixed header có cùng vị trí với table container
    if (isHeaderFixed) {
        const containerRect = tableContainer.getBoundingClientRect();
        fixedHeader.style.left = containerRect.left + 'px';
        fixedHeader.style.width = containerRect.width + 'px';
        
        // Đồng bộ chiều rộng cột
        const fixedHeaderCells = fixedHeader.querySelectorAll('th');
        const originalHeaderCells = originalHeader.querySelectorAll('th');
        
        originalHeaderCells.forEach((cell, index) => {
            if (fixedHeaderCells[index]) {
                const width = cell.offsetWidth;
                fixedHeaderCells[index].style.width = width + 'px';
                fixedHeaderCells[index].style.minWidth = width + 'px';
                fixedHeaderCells[index].style.maxWidth = width + 'px';
            }
        });
    }
}

// Cố định header
function fixHeader() {
    if (!fixedHeader) return;
    
    isHeaderFixed = true;
    fixedHeader.style.display = 'table-header-group';
    document.body.classList.add('has-fixed-header');
    
    // Đảm bảo các cột có cùng chiều rộng
    const fixedHeaderCells = fixedHeader.querySelectorAll('th');
    const originalHeaderCells = originalHeader.querySelectorAll('th');
    
    originalHeaderCells.forEach((cell, index) => {
        if (fixedHeaderCells[index]) {
            const width = cell.offsetWidth;
            fixedHeaderCells[index].style.width = width + 'px';
            fixedHeaderCells[index].style.minWidth = width + 'px';
            fixedHeaderCells[index].style.maxWidth = width + 'px';
        }
    });
}

// Bỏ cố định header
function unfixHeader() {
    if (!fixedHeader) return;
    
    isHeaderFixed = false;
    fixedHeader.style.display = 'none';
    document.body.classList.remove('has-fixed-header');
}

// Khởi tạo nút Back to Top
function initBackToTopButton() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;
    
    backToTopBtn.addEventListener('click', scrollToTop);
    backToTopBtn.addEventListener('touchstart', scrollToTop, { passive: false });
}

// Kiểm tra và hiển thị nút Back to Top
function checkBackToTopButton() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;
    
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Hiển thị nút khi cuộn xuống quá 300px
    if (scrollTop > 300) {
        backToTopBtn.classList.add('show');
    } else {
        backToTopBtn.classList.remove('show');
    }
}

// Cuộn lên đầu trang
function scrollToTop(e) {
    if (e) e.preventDefault();
    
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Cập nhật header khi dữ liệu thay đổi
function updateHeaderOnDataChange() {
    // Đợi một chút để DOM cập nhật
    clearTimeout(window.headerUpdateTimeout);
    window.headerUpdateTimeout = setTimeout(() => {
        calculateHeaderPosition();
        
        // Nếu header đang được cố định, cập nhật nó
        if (isHeaderFixed && fixedHeader) {
            // Cập nhật nội dung của fixed header
            const fixedHeaderRow = fixedHeader.querySelector('tr');
            const originalHeaderRow = originalHeader.querySelector('tr');
            
            if (fixedHeaderRow && originalHeaderRow) {
                fixedHeaderRow.innerHTML = originalHeaderRow.innerHTML;
            }
            
            // Đồng bộ chiều rộng cột
            const fixedHeaderCells = fixedHeader.querySelectorAll('th');
            const originalHeaderCells = originalHeader.querySelectorAll('th');
            
            originalHeaderCells.forEach((cell, index) => {
                if (fixedHeaderCells[index]) {
                    const width = cell.offsetWidth;
                    fixedHeaderCells[index].style.width = width + 'px';
                    fixedHeaderCells[index].style.minWidth = width + 'px';
                    fixedHeaderCells[index].style.maxWidth = width + 'px';
                }
            });
        }
    }, 100);
}

// Khởi tạo khi trang được tải
document.addEventListener('DOMContentLoaded', function() {
    // Đợi một chút để đảm bảo DOM đã sẵn sàng
    setTimeout(() => {
        initScrollFunctionality();
    }, 500);
});
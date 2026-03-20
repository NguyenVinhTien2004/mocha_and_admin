// File debug để kiểm tra tính năng tìm kiếm
console.log('=== DEBUG SEARCH FUNCTIONALITY ===');

// Kiểm tra khi DOM loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, checking search elements...');
    
    // Kiểm tra search input
    const searchInput = document.getElementById('search-input');
    console.log('Search input element:', searchInput);
    
    if (!searchInput) {
        console.error('❌ Search input not found! Check if id="search-input" exists in HTML');
        return;
    }
    
    // Kiểm tra product cards
    const productCards = document.querySelectorAll('.product-card');
    console.log('Product cards found:', productCards.length);
    
    if (productCards.length === 0) {
        console.error('❌ No product cards found! Check if products are rendered');
        return;
    }
    
    // Kiểm tra data-name attributes
    productCards.forEach((card, index) => {
        const dataName = card.getAttribute('data-name');
        console.log(`Product ${index + 1}: data-name="${dataName}"`);
        
        if (!dataName) {
            console.error(`❌ Product card ${index + 1} missing data-name attribute`);
        }
    });
    
    // Test search function
    console.log('Testing search function...');
    
    function testSearch(query) {
        console.log(`🔍 Testing search for: "${query}"`);
        const searchTerm = query.toLowerCase().trim();
        let visibleCount = 0;
        
        productCards.forEach(card => {
            const productName = card.getAttribute('data-name');
            if (productName && productName.toLowerCase().includes(searchTerm)) {
                card.style.display = 'block';
                visibleCount++;
                console.log(`✅ Showing: ${productName}`);
            } else {
                card.style.display = 'none';
                console.log(`❌ Hiding: ${productName}`);
            }
        });
        
        console.log(`📊 Results: ${visibleCount} products visible`);
    }
    
    // Thêm event listener với debug
    searchInput.addEventListener('input', function() {
        console.log(`🎯 Search input changed: "${this.value}"`);
        testSearch(this.value);
    });
    
    console.log('✅ Search debug setup complete!');
    console.log('💡 Try typing in the search box to see debug output');
    
    // Test ngay với một số từ khóa
    setTimeout(() => {
        console.log('\n=== AUTO TESTING ===');
        testSearch('americano');
        
        setTimeout(() => {
            testSearch('');
            console.log('🎉 Auto test complete!');
        }, 1000);
    }, 2000);
});
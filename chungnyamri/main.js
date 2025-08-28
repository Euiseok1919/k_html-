// ==================== 전역 변수 및 상태 관리 ====================
let allStores = [];
let favoriteStoreIds = [];
let recentlyViewedIds = [];
let cart = [];
let notifications = [];
let recipes = [];

// ==================== 데이터 렌더링 함수 ====================

function renderStoreList(storeList, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (storeList.length === 0) {
        let emptyMessage = '';
        if (containerId === 'favorite-store-list') {
            emptyMessage = `<div class="text-center py-20 flex flex-col items-center"><i class="ph ph-heart-break text-6xl text-gray-300 mb-4"></i><p class="text-gray-500">아직 관심 가게가 없어요.</p></div>`;
        } else if (containerId === 'recent-store-list') {
            emptyMessage = `<div class="text-center py-20 flex flex-col items-center"><i class="ph ph-clock-counter-clockwise text-6xl text-gray-300 mb-4"></i><p class="text-gray-500">최근에 본 가게가 없어요.</p></div>`;
        } else {
            emptyMessage = '<p class="text-gray-500 text-center py-10">검색 결과가 없습니다.</p>';
        }
        container.innerHTML = emptyMessage;
        return;
    }

    storeList.forEach(store => {
        if (!store) return;
        const isFavorite = favoriteStoreIds.includes(store.id);
        const productsText = Array.isArray(store.products) ? store.products.map(p => p.name).join(', ') : store.products;
        const storeCardHTML = `
            <div class="bg-white p-4 rounded-lg border-b flex items-center space-x-4 store-card transition cursor-pointer" onclick="navigateToDetail(${store.id})">
                <img src="${store.image || 'https://via.placeholder.com/80'}" alt="${store.name}" class="w-20 h-20 rounded-lg object-cover flex-shrink-0">
                <div class="flex-grow overflow-hidden">
                    <div class="flex justify-between items-start">
                        <div>
                            <h4 class="font-bold text-lg truncate">${store.name}</h4>
                            <p class="text-sm text-gray-500">${store.category}</p>
                        </div>
                        <button onclick="toggleFavorite(${store.id}, event)" class="p-1 -mr-1 flex-shrink-0">
                            <i class="${isFavorite ? 'ph-fill ph-heart text-red-500' : 'ph ph-heart text-gray-400'} text-2xl"></i>
                        </button>
                    </div>
                    <p class="text-xs text-gray-400 mt-2 truncate">대표품목: ${productsText}</p>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', storeCardHTML);
    });
}

function renderStoreDetail(store) {
    if (!store) return;
    document.title = `청냠리 | ${store.name}`;
    document.getElementById('detail-store-name').textContent = store.name;
    document.getElementById('detail-store-main-name').textContent = store.name;
    document.getElementById('detail-store-category').textContent = store.category;
    document.getElementById('detail-store-description').textContent = store.description;
    document.getElementById('detail-store-image').src = store.image || 'https://via.placeholder.com/400x250';
    
    const productsContainer = document.getElementById('detail-store-products');
    const productsText = Array.isArray(store.products) ? store.products.map(p => p.name).join(', ') : store.products;
    productsContainer.innerHTML = productsText.split(', ').map(p => `<span class="bg-gray-200 text-gray-700 rounded-full px-3 py-1 text-sm">${p}</span>`).join('');

    document.getElementById('view-map-btn').onclick = () => window.open(store.url, '_blank');
    document.getElementById('pickup-order-btn').onclick = () => navigateToPickup(store.id);

    const favBtn = document.getElementById('detail-favorite-btn');
    const favIcon = favBtn.querySelector('i');
    const isFavorite = favoriteStoreIds.includes(store.id);
    favIcon.className = isFavorite ? 'ph-fill ph-heart text-red-500 text-2xl' : 'ph ph-heart text-gray-400 text-2xl';
    favBtn.onclick = (event) => {
        toggleFavorite(store.id, event);
        const isNowFavorite = favoriteStoreIds.includes(store.id);
        favIcon.className = isNowFavorite ? 'ph-fill ph-heart text-red-500 text-2xl' : 'ph ph-heart text-gray-400 text-2xl';
    };
}

function renderCategoryShortcuts() {
    const container = document.getElementById('category-shortcuts');
    if(!container) return;
    const categories = [
        { name: '청과물', icon: 'ph-apple-logo' }, { name: '농산물', icon: 'ph-leaf' },
        { name: '정육점', icon: 'ph-bone' }, { name: '수산물', icon: 'ph-fish-simple' },
        { name: '반찬/김치', icon: 'ph-bowl-food' }, { name: '건강식품', icon: 'ph-heartbeat' },
        { name: '음식점', icon: 'ph-fork-knife' }, { name: '더보기', icon: 'ph-dots-three' },
    ];
    container.innerHTML = categories.map(cat => `
        <a href="./search.html" class="flex flex-col items-center space-y-2 text-gray-700 hover:text-blue-600 transition">
            <div class="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-3xl text-gray-600"><i class="${cat.icon}"></i></div>
            <span class="text-sm font-medium">${cat.name}</span>
        </a>
    `).join('');
}


// ==================== 데이터 로딩 및 초기화 ====================
document.addEventListener('DOMContentLoaded', async () => {
    loadFavoritesFromStorage();
    loadRecentlyViewedFromStorage();
    // loadCartFromStorage();
    // loadNotificationsFromStorage();
    // loadRecipesFromStorage();
    
    try {
        const response = await fetch('./stores.json');
        if (!response.ok) throw new Error('Network error');
        allStores = await response.json();
        routeAndRender();
    } catch (error) {
        console.error('Failed to load store data:', error);
    }
});

function routeAndRender() {
    if (document.getElementById('homeScreen')) {
        renderCategoryShortcuts();
    }
    if (document.getElementById('searchScreen')) {
        renderStoreList(allStores, 'store-list-container');
    }
    if (document.getElementById('favorite-store-list')) {
        const favoriteStores = allStores.filter(store => favoriteStoreIds.includes(store.id));
        renderStoreList(favoriteStores, 'favorite-store-list');
    }
    if (document.getElementById('recent-store-list')) {
        const recentStores = recentlyViewedIds.map(id => allStores.find(store => store.id === id)).filter(Boolean);
        renderStoreList(recentStores, 'recent-store-list');
    }
    if (document.getElementById('storeDetailScreen')) {
        const selectedStoreId = localStorage.getItem('selectedStoreId');
        if (selectedStoreId && allStores.length > 0) {
            const store = allStores.find(s => s.id === parseInt(selectedStoreId));
            renderStoreDetail(store);
        }
    }
    if (document.getElementById('pickupScreen')) {
        generateQRCode();
    }
}


// ==================== 검색 및 필터링 함수 ====================

window.handleSearch = function() {
    const searchInput = document.getElementById('searchInput');
    const container = document.getElementById('store-list-container');
    if (!searchInput || !container) return;
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredStores = allStores.filter(store => {
        const productsText = Array.isArray(store.products) ? store.products.map(p=>p.name).join(' ') : store.products;
        return store.name.toLowerCase().includes(searchTerm) || productsText.toLowerCase().includes(searchTerm);
    });
    renderStoreList(filteredStores, 'store-list-container');
}

window.filterByCategory = function(category, clickedButton) {
    document.querySelectorAll('#category-filter-buttons .category-btn').forEach(btn => {
        btn.classList.remove('filter-active');
    });
    clickedButton.classList.add('filter-active');

    let filteredStores = (category === '전체')
        ? allStores
        : allStores.filter(store => store.category === category);
    
    renderStoreList(filteredStores, 'store-list-container');
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
}


// ==================== 관심 가게 기능 함수 ====================

window.toggleFavorite = function(storeId, event) {
    event.stopPropagation();
    const storeIndex = favoriteStoreIds.indexOf(storeId);
    if (storeIndex > -1) {
        favoriteStoreIds.splice(storeIndex, 1);
    } else {
        favoriteStoreIds.push(storeId);
    }
    saveFavoritesToStorage();

    const container = document.querySelector('.screen main > div[id$="-list"]');
    if (container) {
        const searchInput = document.getElementById('searchInput');
        if (container.id === 'store-list-container' && searchInput && searchInput.value.trim() !== '') {
            handleSearch();
        } else {
             // 현재 페이지의 목록을 다시 그려서 모든 하트 상태를 업데이트
            if (container.id === 'store-list-container') renderStoreList(allStores.filter(s => document.querySelector(`[onclick="navigateToDetail(${s.id})"]`)), 'store-list-container');
            else if (container.id === 'favorite-store-list') routeAndRender();
            else if (container.id === 'recent-store-list') routeAndRender();
        }
    }
}

function saveFavoritesToStorage() {
    localStorage.setItem('favoriteStores', JSON.stringify(favoriteStoreIds));
}

function loadFavoritesFromStorage() {
    const favorites = localStorage.getItem('favoriteStores');
    if (favorites) favoriteStoreIds = JSON.parse(favorites);
}


// ==================== 최근 본 가게 기능 함수 ====================

function saveRecentlyViewedToStorage() {
    localStorage.setItem('recentlyViewedStores', JSON.stringify(recentlyViewedIds));
}

function loadRecentlyViewedFromStorage() {
    const recent = localStorage.getItem('recentlyViewedStores');
    if (recent) recentlyViewedIds = JSON.parse(recent);
}

function addStoreToRecentlyViewed(storeId) {
    const existingIndex = recentlyViewedIds.indexOf(storeId);
    if (existingIndex > -1) {
        recentlyViewedIds.splice(existingIndex, 1);
    }
    recentlyViewedIds.unshift(storeId);
    if (recentlyViewedIds.length > 10) {
        recentlyViewedIds.pop();
    }
    saveRecentlyViewedToStorage();
}


// ==================== 페이지 이동 및 기타 기능 ====================

window.navigateToDetail = function(storeId) {
    addStoreToRecentlyViewed(storeId);
    localStorage.setItem('selectedStoreId', storeId);
    window.location.href = './storeDetail.html';
}

window.navigateToPickup = function(storeId) {
    localStorage.setItem('pickupStoreId', storeId);
    window.location.href = './pickup.html';
}

function generateQRCode() {
    const container = document.getElementById('qrcode');
    if (container) {
        container.innerHTML = '';
        const orderNumber = Math.floor(10000 + Math.random() * 90000);
        document.getElementById('order-number-display').textContent = orderNumber;
        new QRCode(container, {
            text: `주문번호: ${orderNumber}`,
            width: 180,
            height: 180,
        });
    }
}
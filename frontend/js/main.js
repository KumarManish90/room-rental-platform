// Load featured properties on homepage
async function loadFeaturedProperties() {
    const container = document.getElementById('featured-properties');
    if (!container) return;
    
    try {
        const data = await apiRequest('/properties?limit=6');
        
        if (data.success && data.data.length > 0) {
            container.innerHTML = data.data.map(property => createPropertyCard(property)).join('');
        } else {
            container.innerHTML = '<p class="no-results">No properties found</p>';
        }
    } catch (error) {
        container.innerHTML = '<p class="error">Failed to load properties. Please try again later.</p>';
    }
}

// Create property card HTML
function createPropertyCard(property) {
    const firstImage = property.images && property.images[0] ? property.images[0] : 'https://via.placeholder.com/400x300';
    
    return `
        <div class="property-card" onclick="window.location.href='pages/property-details.html?id=${property._id}'">
            <img src="${firstImage}" alt="${property.title}" class="property-image">
            <div class="property-info">
                <h3 class="property-title">${property.title}</h3>
                <p class="property-location">
                    <i class="fas fa-map-marker-alt"></i> ${property.location}
                </p>
                <p class="property-price">₹${property.price.toLocaleString()}/month</p>
                <span class="property-type">${property.type.toUpperCase()}</span>
            </div>
        </div>
    `;
}

// Search functionality
function setupSearch() {
    const searchBtn = document.getElementById('search-btn');
    if (!searchBtn) return;
    
    searchBtn.addEventListener('click', () => {
        const location = document.getElementById('search-location').value;
        const type = document.getElementById('search-type').value;
        const price = document.getElementById('search-price').value;
        
        const params = new URLSearchParams();
        if (location) params.append('location', location);
        if (type) params.append('type', type);
        if (price) params.append('maxPrice', price);
        
        window.location.href = `pages/listings.html?${params.toString()}`;
    });
}

// Load properties on listings page
async function loadListings() {
    const container = document.getElementById('properties-container');
    if (!container) return;
    
    const params = new URLSearchParams(window.location.search);
    const queryString = params.toString();
    
    try {
        const data = await apiRequest(`/properties?${queryString}&limit=12`);
        
        if (data.success && data.data.length > 0) {
            container.innerHTML = data.data.map(property => createPropertyCard(property)).join('');
            
            // Setup pagination
            if (data.pagination) {
                setupPagination(data.pagination);
            }
        } else {
            container.innerHTML = '<p class="no-results">No properties found matching your criteria.</p>';
        }
    } catch (error) {
        container.innerHTML = '<p class="error">Failed to load properties. Please try again.</p>';
    }
}

// Setup pagination
function setupPagination(pagination) {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    let html = '<div class="pagination">';
    
    for (let i = 1; i <= pagination.pages; i++) {
        html += `
            <button onclick="changePage(${i})" class="${i === pagination.page ? 'active' : ''}">
                ${i}
            </button>
        `;
    }
    
    html += '</div>';
    paginationContainer.innerHTML = html;
}

// Change page
function changePage(page) {
    const params = new URLSearchParams(window.location.search);
    params.set('page', page);
    window.location.search = params.toString();
}

// Apply filters
function setupFilters() {
    const applyFiltersBtn = document.getElementById('apply-filters');
    if (!applyFiltersBtn) return;
    
    applyFiltersBtn.addEventListener('click', () => {
        const minPrice = document.getElementById('min-price').value;
        const maxPrice = document.getElementById('max-price').value;
        const bedrooms = document.getElementById('bedrooms').value;
        const sort = document.getElementById('sort').value;
        
        const params = new URLSearchParams(window.location.search);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (bedrooms) params.set('bedrooms', bedrooms);
        if (sort) params.set('sort', sort);
        
        window.location.search = params.toString();
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProperties();
    setupSearch();
    
    if (window.location.pathname.includes('listings.html')) {
        loadListings();
        setupFilters();
    }
});
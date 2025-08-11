const API_URL = 'http://localhost:8010/proxy';

// Cart Management Class
class CartManager {
  constructor() {
    this.cart = this.loadCartFromStorage();
  }

  loadCartFromStorage() {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]');
    } catch (error) {
      console.error('Error loading cart:', error);
      return [];
    }
  }

  saveCartToStorage() {
    try {
      localStorage.setItem('cart', JSON.stringify(this.cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  addItem(product, variant = 'Default', size = 'M', quantity = 1) {
    const existingIndex = this.cart.findIndex((item) => item.id === product.id && item.variant === variant && item.size === size);

    if (existingIndex !== -1) {
      this.cart[existingIndex].quantity += quantity;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name || product.title || 'Product',
        price: product.price || 'RP 0',
        image: product.image || '',
        variant,
        size,
        quantity,
      });
    }

    this.saveCartToStorage();
    this.updateCartCounter();
    this.showNotification('Item added to cart');
  }

  removeItem(index) {
    if (index >= 0 && index < this.cart.length) {
      this.cart.splice(index, 1);
      this.saveCartToStorage();
      this.updateCartCounter();
    }
  }

  updateCartCounter() {
    const counter = document.getElementById('cartCounter');
    if (counter) {
      const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
      counter.textContent = totalItems;
    }
  }

  showNotification(message) {
    let notification = document.getElementById('cartNotification');
    if (!notification) {
      notification = document.createElement('div');
      notification.id = 'cartNotification';
      notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50 hidden';
      document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.replace('hidden', 'flex');
    setTimeout(() => notification.classList.replace('flex', 'hidden'), 3000);
  }

  getTotal() {
    return this.cart.reduce((sum, item) => {
      const price = parseFloat(item.price.replace(/[^\d.-]/g, ''));
      return sum + price * item.quantity;
    }, 0);
  }

  getCartCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }
}

//  Search Manager
class SearchManager {
  constructor() {
    this.allProducts = [];
    this.filteredProducts = [];
    this.isSearchActive = false;
    this.originalContent = null;
    this.setupSearchListeners();
  }

  setupSearchListeners() {
    const searchInput = document.querySelector('input[type="text"][placeholder*="Search"], input[placeholder*="Search"], input[type="search"]');
    const searchIcon = document.querySelector('nav svg[viewBox="0 0 24 24"]');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleSearch(e.target.value);
        }
      });
      searchInput.addEventListener('focus', () => {
        if (searchInput.value === '') this.clearSearch();
      });
    }

    if (searchIcon) {
      searchIcon.addEventListener('click', () => searchInput && this.handleSearch(searchInput.value));
    }
  }

  async loadAllProducts() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      this.allProducts = await response.json();
    } catch (error) {
      console.error('Error loading products for search:', error);
    }
  }

  handleSearch(query) {
    const trimmedQuery = query.trim().toLowerCase();

    if (trimmedQuery === '') {
      this.clearSearch();
      return;
    }
    if (trimmedQuery.length < 2) return;

    this.storeOriginalContent();
    this.isSearchActive = true;
    this.filterProducts(trimmedQuery);

    if (this.filteredProducts.length === 0) {
      this.showNoResults(trimmedQuery);
    } else {
      this.displaySearchResults();
    }
    document.querySelectorAll('.promo-banner').forEach((banner) => (banner.style.display = 'none'));
  }

  storeOriginalContent() {
    if (!this.originalContent) {
      this.originalContent = {
        sections: document.querySelectorAll('.max-w-6xl.mx-auto, .bg-gray-200, section:not(#searchResultsSection)'),
        productCards: Array.from({ length: 20 }, (_, i) => document.getElementById(`card_${i + 1}`)).filter(Boolean),
      };
    }
  }

  filterProducts(query) {
    this.filteredProducts = this.allProducts.filter((product) => {
      const searchFields = [product.name, product.title, product.description, product.category].filter(Boolean).join(' ').toLowerCase();
      return searchFields.includes(query);
    });
  }

  displaySearchResults() {
    this.hideOriginalContent();
    this.createSearchResultsSection();
    this.renderSearchProducts();
  }

  hideOriginalContent() {
    if (this.originalContent) {
      [...this.originalContent.sections, ...this.originalContent.productCards].forEach((el) => el && (el.style.display = 'none'));
    }
  }

  createSearchResultsSection() {
    let searchSection = document.getElementById('searchResultsSection');

    if (!searchSection) {
      searchSection = document.createElement('div');
      searchSection.id = 'searchResultsSection';
      searchSection.className = 'max-w-6xl mx-auto px-4 py-8';

      const navbar = document.querySelector('nav, header');
      if (navbar) {
        navbar.insertAdjacentElement('afterend', searchSection);
      } else {
        document.body.insertBefore(searchSection, document.body.firstChild);
      }
    }

    searchSection.style.display = 'block';
  }

  renderSearchProducts() {
    const searchSection = document.getElementById('searchResultsSection');
    if (!searchSection) return;

    const isLandingPage = window.location.pathname.includes('landingpage.html') || window.location.pathname.includes('index.html') || window.location.pathname === '/';

    searchSection.innerHTML = `
        <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded">
            <div class="flex items-center justify-between">
                <div class="flex items-center">
                    <svg class="w-5 h-5 text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <p class="text-blue-800"><strong>Search Results</strong> - Found ${this.filteredProducts.length} product(s)</p>
                </div>
                <button onclick="searchManager.clearSearch()" class="text-blue-600 hover:text-blue-800 font-medium text-sm underline">
                    Clear Search & Show All Products
                </button>
            </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            ${this.filteredProducts
              .map(
                (product, index) => `
                <div class="group bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
                    <div class="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200">
                        <img src="${product.image || ''}" alt="${product.name || product.title || 'Product'}"
                             class="h-48 w-full object-cover object-center group-hover:scale-105 transition-transform duration-200" loading="lazy">
                    </div>
                    <div class="p-4">
                        <h3 class="text-sm font-medium text-gray-900 mb-2 line-clamp-2">${product.name || product.title || 'Product'}</h3>
                        <p class="text-lg font-bold text-gray-900 mb-3">${product.price || 'RP 0'}</p>
                        <div class="flex gap-2">
                            <button onclick="addToCartFromSearch(${index})" 
                                    class="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">
                                Add to Cart
                            </button>
                            <a href="${isLandingPage ? '#' : `/src/detail.html?id=${product.id}`}" 
                               class="flex-1 bg-gray-100 text-gray-900 px-3 py-2 rounded-md text-sm font-medium text-center hover:bg-gray-200 transition-colors"
                               ${isLandingPage ? 'onclick="event.preventDefault(); if(typeof togglePopup === \'function\') togglePopup(true);"' : ''}>
                                View Details
                            </a>
                        </div>
                    </div>
                </div>
            `
              )
              .join('')}
        </div>
    `;
  }
  showNoResults(query) {
    this.hideOriginalContent();
    this.createSearchResultsSection();

    document.getElementById('searchResultsSection').innerHTML = `
            <div class="bg-gray-50 border border-gray-200 p-8 rounded-lg text-center">
                <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p class="text-gray-500 mb-4">No products match your search for "<strong>${query}</strong>"</p>
                <button onclick="searchManager.clearSearch()" class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    Browse All Products
                </button>
            </div>
        `;
  }

  clearSearch() {
    this.isSearchActive = false;
    this.filteredProducts = [];

    const searchSection = document.getElementById('searchResultsSection');
    if (searchSection) {
      searchSection.style.display = 'none';
      searchSection.innerHTML = '';
    }

    this.showOriginalContent();

    const searchInput = document.querySelector('input[type="text"][placeholder*="Search"], input[placeholder*="Search"], input[type="search"]');
    if (searchInput) searchInput.value = '';

    loadHomePageData();

    document.querySelectorAll('.promo-banner').forEach((banner) => (banner.style.display = ''));
  }

  showOriginalContent() {
    if (this.originalContent) {
      [...this.originalContent.sections, ...this.originalContent.productCards].forEach((el) => el && (el.style.display = ''));
    }
  }
}

// Product Detail
const ProductDetail = {
  currentProduct: null,

  getIdFromURL() {
    return new URLSearchParams(window.location.search).get('id');
  },

  async fetchAndDisplay() {
    const id = this.getIdFromURL();
    if (!id) return this.showError('Product ID not found in URL.');

    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      const product = data.find((p) => p.id === parseInt(id));

      if (!product) return this.showError('Product not found.');
      this.renderProduct(product);

      // Load recommended products after main product is loaded
      this.loadRecommendedProducts(product.category || 'all');
    } catch (error) {
      console.error('Failed to fetch product data:', error);
      this.showError('Failed to load product data.');
    }
  },

  async loadRecommendedProducts(category) {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      // Filter products by same category (or random if no category)
      let recommended = data.filter((p) => p.category === category && p.id !== this.currentProduct?.id);

      if (recommended.length < 4) {
        const randomProducts = data
          .filter((p) => p.id !== this.currentProduct?.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 4 - recommended.length);
        recommended = [...recommended, ...randomProducts];
      }

      recommended = recommended.slice(0, 4);
      this.renderRecommendedProducts(recommended);
    } catch (error) {
      console.error('Failed to load recommended products:', error);
    }
  },

  renderRecommendedProducts(products) {
    const container = document.getElementById('recommendedProducts');
    if (!container) return;

    container.innerHTML = products
      .map(
        (product) => `
            <div class="group bg-white rounded-lg shadow hover:shadow-md transition-shadow overflow-hidden">
                <a href="detail.html?id=${product.id}" class="block">
                    <div class="aspect-square bg-gray-100 overflow-hidden">
                        <img src="${product.image}" alt="${product.name || product.title}" 
                            class="w-full h-full object-cover group-hover:scale-105 transition-transform">
                    </div>
                    <div class="p-3">
                        <h3 class="text-sm font-medium text-gray-900 mb-1 truncate">${product.name || product.title}</h3>
                        <p class="text-lg font-bold text-red-600">${product.price}</p>
                    </div>
                </a>
                <button onclick="addToCartFromRecommended(${product.id})" 
                    class="w-full bg-black text-white py-2 text-sm font-medium hover:bg-gray-800 transition-colors">
                    Add to Cart
                </button>
            </div>
        `
      )
      .join('');
  },

  renderProduct(product) {
    this.currentProduct = product;

    const elements = {
      mainImage: document.getElementById('mainProductImage'),
      title: document.getElementById('productTitle'),
      price: document.getElementById('productPrice'),
      description: document.getElementById('productDescription'),
      loading: document.getElementById('loadingIndicator'),
      detail: document.getElementById('productDetail'),
    };

    if (elements.mainImage) {
      elements.mainImage.src = product.image;
      elements.mainImage.alt = product.name || product.title;
    }
    if (elements.title) elements.title.textContent = product.name || product.title;
    if (elements.price) elements.price.textContent = product.price;
    if (elements.description) elements.description.textContent = product.description || 'High-quality product with excellent features and design.';
    if (elements.loading) elements.loading.classList.add('hidden');
    if (elements.detail) elements.detail.classList.remove('hidden');
  },

  showError(message) {
    const elements = {
      loading: document.getElementById('loadingIndicator'),
      errorText: document.getElementById('errorText'),
      errorMessage: document.getElementById('errorMessage'),
    };

    if (elements.loading) elements.loading.classList.add('hidden');
    if (elements.errorText) elements.errorText.textContent = message;
    if (elements.errorMessage) elements.errorMessage.classList.remove('hidden');
  },

  addToCart() {
    if (!this.currentProduct) return alert('Product not loaded');

    const quantity = parseInt(document.getElementById('quantity')?.textContent || 1);
    cartManager.addItem(this.currentProduct, this.selectedVariant, this.selectedSize, quantity);
  },

  buyNow() {
    if (!this.currentProduct) return;

    const checkoutItem = {
      ...this.currentProduct,
      variant: this.selectedVariant,
      size: this.selectedSize,
      quantity: parseInt(document.getElementById('quantity')?.textContent || 1),
    };

    sessionStorage.setItem('checkoutItems', JSON.stringify([checkoutItem]));
    window.location.href = 'checkout.html';
  },
};

//for recommend detail product//
function addToCartFromRecommended(productId) {
  event.preventDefault();
  event.stopPropagation();

  const product = searchManager.allProducts.find((p) => p.id === productId);
  if (product) {
    cartManager.addItem(product);
  }
}

// Initialize managers
const cartManager = new CartManager();
const searchManager = new SearchManager();

// API URL
async function loadHomePageData() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data = await response.json();
    searchManager.allProducts = data;

    const isLandingPage = window.location.pathname.includes('landingpage.html') || window.location.pathname.includes('index.html') || window.location.pathname === '/';

    // Display products (first 12)
    data.slice(0, 20).forEach((product, index) => {
      const id = index + 1;
      const elements = {
        img: document.getElementById(`img_${id}`),
        title: document.getElementById(`title_${id}`),
        price: document.getElementById(`price_${id}`),
        card: document.getElementById(`card_${id}`),
      };

      if (elements.img) elements.img.src = product.image;
      if (elements.title) elements.title.textContent = product.name || product.title;
      if (elements.price) elements.price.textContent = product.price;
      if (elements.card) {
        elements.card.style.display = 'block';

        // Store product ID on card for reference
        elements.card.dataset.productId = product.id;

        // Hanya di landing page kita ubah behavior link
        if (isLandingPage) {
          const link = elements.card.querySelector('a');
          if (link) {
            link.removeAttribute('href');
            link.style.cursor = 'pointer';
            link.addEventListener('click', (e) => {
              e.preventDefault();
              // Tampilkan popup sign in untuk landing page
              if (typeof togglePopup === 'function') {
                togglePopup(true);
              }
            });
          }
        }
      }
    });
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}

// Global Functions
function updateQuantity(change) {
  const quantityElement = document.getElementById('quantity');
  if (!quantityElement) return;
  const newQuantity = Math.max(1, parseInt(quantityElement.textContent) + change);
  quantityElement.textContent = newQuantity;
}

function addToCartFromCard(productId) {
  let product;
  if (searchManager.isSearchActive && searchManager.filteredProducts.length > 0) {
    product = searchManager.filteredProducts[productId - 1];
  } else {
    product = {
      id: productId,
      title: document.getElementById(`title_${productId}`).textContent,
      price: document.getElementById(`price_${productId}`).textContent,
      image: document.getElementById(`img_${productId}`).src,
    };
  }
  if (product) cartManager.addItem(product);
}

function addToCartFromSearch(index) {
  const isLandingPage = window.location.pathname.includes('landingpage.html') || window.location.pathname.includes('index.html') || window.location.pathname === '/';

  if (isLandingPage && typeof togglePopup === 'function') {
    togglePopup(true);
    return;
  }

  if (searchManager.filteredProducts[index]) {
    cartManager.addItem(searchManager.filteredProducts[index]);
  }
}

const buyNow = () => ProductDetail.buyNow();
const goBack = () => {
  const previousUrl = document.referrer;
  if (previousUrl.includes('checkout.html')) {
    window.location.href = 'home.html';
  } else {
    window.history.back();
  }
};
const openCart = () => (window.location.href = 'cart.html');

// Initialize Page
document.addEventListener('DOMContentLoaded', function () {
  cartManager.updateCartCounter();
  searchManager.loadAllProducts();

  const cartIcon = document.querySelector('.cursor-pointer');
  if (cartIcon) cartIcon.addEventListener('click', openCart);

  const currentPage = window.location.pathname.split('/').pop();
  const pageActions = {
    'product-detail.html': () => ProductDetail.fetchAndDisplay(),
    'detail.html': () => ProductDetail.fetchAndDisplay(),
    'cart.html': () => {},
    'home.html': loadHomePageData,
    'landingpage.html': loadHomePageData,
    'index.html': loadHomePageData,
    '': loadHomePageData,
  };

  if (pageActions[currentPage]) pageActions[currentPage]();
});

// Global exports for landing page compatibility
Object.assign(window, {
  updateQuantity,
  buyNow,
  goBack,
  openCart,
  ProductDetail,
  cartManager,
  searchManager,
  addToCartFromCard,
  addToCartFromSearch,
  addToCartFromRecommended,
});

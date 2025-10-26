// Enhanced JavaScript for Motos Díaz e-commerce functionality
document.addEventListener('DOMContentLoaded', function() {
    // State management
    const state = {
        cart: JSON.parse(localStorage.getItem('motosDiazCart')) || [],
        wishlist: JSON.parse(localStorage.getItem('motosDiazWishlist')) || [],
        mobileMenuOpen: false
    };

    // DOM Elements
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const searchBar = document.querySelector('.search-bar');
    const cartCount = document.querySelector('.cart-count');
    const addToCartButtons = document.querySelectorAll('.btn-primary');
    const wishlistButtons = document.querySelectorAll('.btn-outline .fa-heart');
    const productCards = document.querySelectorAll('.product-card');
    const categoryCards = document.querySelectorAll('.category-card');

    // Initialize
    init();

    function init() {
        updateCartCount();
        setupEventListeners();
        loadWishlistState();
        setupSearchFunctionality();
        setupSmoothScrolling();
    }

    function setupEventListeners() {
        // Mobile menu toggle
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);

        // Close mobile menu when clicking outside
        document.addEventListener('click', closeMobileMenuOnClickOutside);

        // Add to cart functionality
        addToCartButtons.forEach(button => {
            button.addEventListener('click', handleAddToCart);
        });

        // Wishlist functionality
        wishlistButtons.forEach(button => {
            button.addEventListener('click', handleWishlistToggle);
        });

        // Product card interactions
        productCards.forEach(card => {
            card.addEventListener('click', handleProductCardClick);
        });

        // Category card interactions
        categoryCards.forEach(card => {
            card.addEventListener('click', handleCategoryCardClick);
        });

        // Keyboard navigation
        document.addEventListener('keydown', handleKeyboardNavigation);
    }

    // Mobile Menu Functionality
    function toggleMobileMenu() {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        
        if (state.mobileMenuOpen) {
            navLinks.style.display = 'flex';
            navLinks.classList.add('active');
            mobileMenuBtn.innerHTML = '<i class="fas fa-times"></i>';
            document.body.style.overflow = 'hidden';
        } else {
            navLinks.style.display = 'none';
            navLinks.classList.remove('active');
            mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            document.body.style.overflow = '';
        }
    }

    function closeMobileMenuOnClickOutside(e) {
        if (state.mobileMenuOpen && 
            !navLinks.contains(e.target) && 
            !mobileMenuBtn.contains(e.target)) {
            toggleMobileMenu();
        }
    }

    // Cart Management
    function handleAddToCart(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const productCard = e.target.closest('.product-card');
        const productId = productCard.dataset.productId || generateProductId(productCard);
        const productName = productCard.querySelector('h3').textContent;
        const productPrice = parseFloat(productCard.querySelector('.product-price').textContent.replace('$', '').replace('.', ''));
        const productImage = productCard.querySelector('.product-img i').className;
        
        // Check if product is in stock
        const stockElement = productCard.querySelector('.product-stock');
        if (stockElement.querySelector('.out-of-stock')) {
            showNotification('Este producto está agotado', 'error');
            return;
        }

        // Add to cart
        const existingItem = state.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            state.cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }

        // Save to localStorage
        localStorage.setItem('motosDiazCart', JSON.stringify(state.cart));
        
        // Update UI
        updateCartCount();
        showNotification('Producto agregado al carrito', 'success');
        
        // Add visual feedback
        addCartAnimation(e.target);
    }

    function updateCartCount() {
        const totalItems = state.cart.reduce((total, item) => total + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    function addCartAnimation(button) {
        button.classList.add('adding-to-cart');
        setTimeout(() => {
            button.classList.remove('adding-to-cart');
        }, 600);
    }

    // Wishlist Management
    function handleWishlistToggle(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = e.target.closest('.fa-heart');
        const productCard = button.closest('.product-card');
        const productId = productCard.dataset.productId || generateProductId(productCard);
        
        if (button.classList.contains('far')) {
            // Add to wishlist
            button.classList.remove('far');
            button.classList.add('fas');
            button.style.color = '#ef4444';
            
            state.wishlist.push(productId);
            showNotification('Agregado a favoritos', 'success');
        } else {
            // Remove from wishlist
            button.classList.remove('fas');
            button.classList.add('far');
            button.style.color = '';
            
            state.wishlist = state.wishlist.filter(id => id !== productId);
            showNotification('Eliminado de favoritos', 'info');
        }
        
        localStorage.setItem('motosDiazWishlist', JSON.stringify(state.wishlist));
    }

    function loadWishlistState() {
        wishlistButtons.forEach(button => {
            const productCard = button.closest('.product-card');
            const productId = productCard.dataset.productId || generateProductId(productCard);
            
            if (state.wishlist.includes(productId)) {
                button.classList.remove('far');
                button.classList.add('fas');
                button.style.color = '#ef4444';
            }
        });
    }

    // Navigation and Interactions
    function handleProductCardClick(e) {
        // Don't trigger if clicking interactive elements
        if (e.target.closest('button') || e.target.closest('a')) {
            return;
        }
        
        const productCard = e.currentTarget;
        const productName = productCard.querySelector('h3').textContent;
        
        // In a real implementation, this would navigate to product detail page
        showProductQuickView(productCard);
    }

    function handleCategoryCardClick(e) {
        if (e.target.closest('a')) {
            return;
        }
        
        const categoryCard = e.currentTarget;
        const categoryName = categoryCard.querySelector('h3').textContent;
        
        // In a real implementation, this would filter products by category
        showCategoryProducts(categoryName);
    }

    function setupSearchFunctionality() {
        const searchInput = searchBar?.querySelector('input');
        
        if (searchInput) {
            searchInput.addEventListener('input', debounce(function(e) {
                const searchTerm = e.target.value.trim();
                
                if (searchTerm.length > 2) {
                    performSearch(searchTerm);
                } else if (searchTerm.length === 0) {
                    clearSearch();
                }
            }, 300));
            
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    performSearch(this.value.trim());
                }
            });
        }
    }

    function performSearch(searchTerm) {
        // In a real implementation, this would call an API or filter products
        console.log('Searching for:', searchTerm);
        showNotification(`Buscando: "${searchTerm}"`, 'info');
        
        // Simulate search results
        productCards.forEach(card => {
            const productName = card.querySelector('h3').textContent.toLowerCase();
            const matches = productName.includes(searchTerm.toLowerCase());
            card.style.display = matches ? 'block' : 'none';
        });
    }

    function clearSearch() {
        productCards.forEach(card => {
            card.style.display = 'block';
        });
    }

    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Utility Functions
    function generateProductId(productCard) {
        return 'product-' + Array.from(productCards).indexOf(productCard);
    }

    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 1rem;
            max-width: 400px;
            animation: slideInRight 0.3s ease-out;
        `;

        // Close button
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 0.25rem;
        `;

        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        });

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-in';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);

        document.body.appendChild(notification);

        // Add keyframes for animation
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    function showProductQuickView(productCard) {
        const productName = productCard.querySelector('h3').textContent;
        const productPrice = productCard.querySelector('.product-price').textContent;
        const productImage = productCard.querySelector('.product-img').innerHTML;
        
        // In a real implementation, this would show a modal with product details
        showNotification(`Vista rápida: ${productName} - ${productPrice}`, 'info');
    }

    function showCategoryProducts(categoryName) {
        // In a real implementation, this would filter and show products for the category
        showNotification(`Mostrando productos de: ${categoryName}`, 'info');
    }

    function handleKeyboardNavigation(e) {
        // Escape key closes mobile menu
        if (e.key === 'Escape' && state.mobileMenuOpen) {
            toggleMobileMenu();
        }
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Add CSS for animations
    if (!document.querySelector('#motos-diaz-styles')) {
        const style = document.createElement('style');
        style.id = 'motos-diaz-styles';
        style.textContent = `
            .adding-to-cart {
                animation: bounce 0.6s ease;
            }
            
            @keyframes bounce {
                0%, 20%, 60%, 100% {
                    transform: translateY(0);
                }
                40% {
                    transform: translateY(-10px);
                }
                80% {
                    transform: translateY(-5px);
                }
            }
            
            .nav-links.active {
                display: flex !important;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: white;
                flex-direction: column;
                padding: 1rem;
                box-shadow: var(--shadow-lg);
                border-top: 1px solid var(--gray-200);
            }
            
            .product-card, .category-card {
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .product-card:hover, .category-card:hover {
                transform: translateY(-5px);
            }
        `;
        document.head.appendChild(style);
    }
});
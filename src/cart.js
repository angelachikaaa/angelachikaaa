 function addTestProduct() {
        const testProduct = {
            id: 999, name: "Dilan's Jacket", title: "Dilan's Jacket",
            price: "1.100 USD", image: "https://via.placeholder.com/150",
            variant: "Black", size: "L", quantity: 1
        };
        
        const cart = cartPageManager.getCartFromStorage();
        cart.push(testProduct);
        localStorage.setItem('cart', JSON.stringify(cart));
        cartPageManager.cart = cart;
        cartPageManager.init();
    }

    class CartPageManager {
        constructor() {
            this.cart = this.getCartFromStorage();
            this.selectedItems = [];
            this.initEventListeners();
        }

        initEventListeners() {
            document.getElementById('selectAll')?.addEventListener('change', () => this.toggleSelectAll());
            document.getElementById('checkoutButton')?.addEventListener('click', () => this.proceedToCheckout());
        }

        getCartFromStorage() {
            try {
                return JSON.parse(localStorage.getItem("cart")) || 
                       JSON.parse(sessionStorage.getItem("cart")) || [];
            } catch (error) {
                console.error("Error loading cart:", error);
                return [];
            }
        }

        saveCartToStorage() {
            try {
                localStorage.setItem("cart", JSON.stringify(this.cart));
            } catch (error) {
                sessionStorage.setItem("cart", JSON.stringify(this.cart));
            }
        }

        init() {
            this.renderCartItems();
            this.updateSummary();
        }

        renderCartItems() {
            const cartItemsContainer = document.getElementById("cartItems");
            const emptyCart = document.getElementById("emptyCart");
            const cartSummary = document.getElementById("cartSummary");
            
            if (this.cart.length === 0) {
                cartItemsContainer.innerHTML = "";
                emptyCart?.classList.toggle("hidden", false);
                cartSummary?.classList.toggle("hidden", true);
                return;
            }

            emptyCart?.classList.toggle("hidden", true);
            cartSummary?.classList.toggle("hidden", false);
            cartItemsContainer.innerHTML = this.cart.map((item, index) => this.createCartItem(item, index)).join("");
            this.updateSelectAllCheckbox();
            this.updateSummary();
        }

        createCartItem(item, index) {
            const productName = item.name || item.title || 'Product';
            const productPrice = item.price || '0 USD';
            const quantity = item.quantity || 1;
            
            // Calculate item subtotal
            const priceValue = parseFloat(productPrice.replace(/[^\d.-]/g, '')) || 0;
            const subtotal = (priceValue * quantity).toFixed(3); 
            
            return `
            <div class="cart-item-container">
                <div class="bg-white rounded-lg p-4">
                    <div class="flex items-center space-x-4">
                        <input type="checkbox" class="item-checkbox w-4 h-4" ${this.selectedItems.includes(index) ? 'checked' : ''} onchange="cartPageManager.toggleItemSelection(${index})">
                        <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${productName}" class="w-20 h-20 object-cover rounded-lg bg-gray-200" onerror="this.src='https://via.placeholder.com/80'">
                        <div class="flex-1">
                            <h3 class="font-bold text-lg text-gray-800">${productName}</h3>
                            <p class="text-gray-600">${item.variant || ''} ${item.size ? '| ' + item.size : ''}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-lg font-bold">${productPrice}</p>
                        </div>
                    </div>
                    
                    <div class="mt-4 flex items-center justify-between">
                        <div class="flex items-center space-x-2">
                            <button class="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100" onclick="cartPageManager.updateItemQuantity(${index}, -1)">
                                <i class="fas fa-minus text-xs"></i>
                            </button>
                            <span class="w-8 text-center font-semibold">${quantity}</span>
                            <button class="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100" onclick="cartPageManager.updateItemQuantity(${index}, 1)">
                                <i class="fas fa-plus text-xs"></i>
                            </button>
                        </div>
                        
                        <button class="text-red-500 hover:text-red-700" onclick="cartPageManager.removeItem(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Subtotal for this item -->
                <div class="mt-2 px-4 py-2 bg-gray-50 rounded-lg">
                    <div class="flex justify-between items-center">
                        <span class="font-medium">Subtotal:</span>
                        <span class="font-bold">${this.selectedItems.includes(index) ? subtotal + ' USD' : '0 USD'}</span>
                    </div>
                </div>
            </div>`;
        }

        updateItemQuantity(index, change) {
            const item = this.cart[index];
            if (item) {
                item.quantity = Math.max(1, (item.quantity || 1) + change);
                this.saveCartToStorage();
                this.renderCartItems();
                this.updateSummary();
            }
        }

        removeItem(index) {
            this.cart.splice(index, 1);
            this.selectedItems = this.selectedItems.filter(i => i !== index).map(i => i > index ? i - 1 : i);
            this.saveCartToStorage();
            this.renderCartItems();
            this.updateSummary();
        }

        toggleItemSelection(index) {
            this.selectedItems = this.selectedItems.includes(index) 
                ? this.selectedItems.filter(i => i !== index) 
                : [...this.selectedItems, index];
            this.updateSelectAllCheckbox();
            this.renderCartItems();
            this.updateSummary();
        }

        toggleSelectAll() {
            const selectAll = document.getElementById('selectAll');
            if (selectAll) {
                this.selectedItems = selectAll.checked 
                    ? [...Array(this.cart.length).keys()] 
                    : [];
                this.renderCartItems();
                this.updateSummary();
            }
        }

        updateSelectAllCheckbox() {
            const selectAll = document.getElementById('selectAll');
            if (selectAll) {
                selectAll.checked = this.selectedItems.length === this.cart.length && this.cart.length > 0;
            }
        }

        updateSummary() {
            let subtotal = 0;
            
            // Calculate total for selected items
            this.selectedItems.forEach(index => {
                const item = this.cart[index];
                if (item) {
                    const priceValue = parseFloat((item.price || '0').replace(/[^\d.-]/g, '')) || 0;
                    subtotal += priceValue * (item.quantity || 1);
                }
            });
            
            // Format the number to match your price format (e.g., 1.100 USD)
            const formattedSubtotal = subtotal.toLocaleString('en-US', {
                minimumFractionDigits: 3,
                maximumFractionDigits: 3
            });
            
            // Update the display
            document.getElementById('subtotalDisplay').textContent = formattedSubtotal + ' USD';
            document.getElementById('totalDisplay').textContent = formattedSubtotal + ' USD';
        }

        proceedToCheckout() {
            const selectedItems = this.selectedItems.map(i => this.cart[i]).filter(Boolean);
            if (selectedItems.length === 0) return alert("Please select at least one item to checkout.");
            try {
                sessionStorage.setItem("checkoutItems", JSON.stringify(selectedItems));
                window.location.href = "checkout.html";
            } catch (error) {
                alert("Error preparing checkout. Please try again.");
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        window.cartPageManager = new CartPageManager();
        cartPageManager.init();
    });
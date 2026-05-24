/**
 * Ness & Co. Homestead D2C Store Engine
 * State management, interactive configurators, and cart operations.
 */

class HomesteadStore {
  constructor() {
    this.state = {
      cart: [],
      shippingMode: 'delivery', // 'delivery' or 'pickup'
      shippingCost: 12.00,
      builder: {
        flockSize: 6,
        feedRequired: 4.2, // kg/month
        grain: 'soy-free',
        grainLabel: 'Whole Organic (Base)',
        grainPrice: 0.00,
        addons: {
          botanicals: false,
          mealworms: false,
          shells: false
        }
      }
    };

    this.init();
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.bindDOM();
      this.setupEventListeners();
      this.updateBuilder();
      this.renderCart();
    });
  }

  bindDOM() {
    // Nav Elements
    this.header = document.getElementById('mainHeader');
    this.cartTrigger = document.getElementById('cartTrigger');
    this.cartDrawer = document.getElementById('cartDrawer');
    this.cartCloseBtn = document.getElementById('cartCloseBtn');
    this.drawerBackdrop = document.getElementById('drawerBackdrop');
    this.cartCount = document.getElementById('cartCount');
    this.cartItemsList = document.getElementById('cartItemsList');
    
    // Configurator Elements
    this.flockSlider = document.getElementById('flockSlider');
    this.flockCountDisplay = document.getElementById('flockCountDisplay');
    this.feedRequiredDisplay = document.getElementById('feedRequiredDisplay');
    this.grainOptions = document.querySelectorAll('.card-option');
    this.addonOptions = document.querySelectorAll('.checkbox-option');
    this.summaryList = document.getElementById('summaryList');
    this.builderTotalPrice = document.getElementById('builderTotalPrice');
    this.addBuilderToCartBtn = document.getElementById('addBuilderToCart');
    
    // Cart Pricing & Checkout Elements
    this.cartSubtotal = document.getElementById('cartSubtotal');
    this.cartShipping = document.getElementById('cartShipping');
    this.cartGrandTotal = document.getElementById('cartGrandTotal');
    this.checkoutBtn = document.getElementById('checkoutBtn');
    this.checkoutModal = document.getElementById('checkoutModal');
    this.successCloseBtn = document.getElementById('successCloseBtn');
    this.shipDelivery = document.getElementById('shipDelivery');
    this.shipPickup = document.getElementById('shipPickup');
  }

  setupEventListeners() {
    // Header styling on scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        this.header.classList.add('scrolled');
      } else {
        this.header.classList.remove('scrolled');
      }
    });

    // Cart Drawer Toggle
    this.cartTrigger.addEventListener('click', () => this.toggleCart(true));
    this.cartCloseBtn.addEventListener('click', () => this.toggleCart(false));
    this.drawerBackdrop.addEventListener('click', () => this.toggleCart(false));

    // Configurator flock slider
    this.flockSlider.addEventListener('input', (e) => {
      this.state.builder.flockSize = parseInt(e.target.value);
      this.state.builder.feedRequired = parseFloat((this.state.builder.flockSize * 0.7).toFixed(1));
      this.updateBuilder();
    });

    // Configurator grain premium selectors
    this.grainOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        const card = e.currentTarget;
        this.grainOptions.forEach(opt => opt.classList.remove('active'));
        card.classList.add('active');

        this.state.builder.grain = card.dataset.grain;
        this.state.builder.grainLabel = card.querySelector('span').innerText;
        this.state.builder.grainPrice = parseFloat(card.dataset.price);
        this.updateBuilder();
      });
    });

    // Configurator botanicals & booster selectors
    this.addonOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        const opt = e.currentTarget;
        opt.classList.toggle('active');
        const addonType = opt.dataset.addon;
        this.state.builder.addons[addonType] = opt.classList.contains('active');
        this.updateBuilder();
      });
    });

    // Add configurator custom box to cart
    this.addBuilderToCartBtn.addEventListener('click', () => {
      this.addBuilderBoxToCart();
    });

    // Checkout modal actions
    this.checkoutBtn.addEventListener('click', () => {
      if (this.state.cart.length === 0) {
        alert('Your cart is empty. Add items before checking out.');
        return;
      }
      this.checkoutModal.classList.add('active');
      this.toggleCart(false);
    });

    this.successCloseBtn.addEventListener('click', () => {
      this.checkoutModal.classList.remove('active');
      this.clearCart();
    });
  }

  // Toggle cart drawer visibility
  toggleCart(isOpen) {
    if (isOpen) {
      this.cartDrawer.classList.add('active');
      this.drawerBackdrop.classList.add('active');
    } else {
      this.cartDrawer.classList.remove('active');
      this.drawerBackdrop.classList.remove('active');
    }
  }

  // Update Homestead Subscription Box Builder Calculations & UI
  updateBuilder() {
    // Set text display
    this.flockCountDisplay.innerText = `${this.state.builder.flockSize} Hens`;
    this.feedRequiredDisplay.innerText = `${this.state.builder.feedRequired} kg / month`;

    // Dynamic calculations
    // Base Box Cost = $15 initial setup + $4 per chicken (represents high-end organic grain logistics)
    const baseBoxCost = 15.00 + (this.state.builder.flockSize * 4.00);
    
    // Addon costs
    let addonTotal = 0;
    if (this.state.builder.addons.botanicals) addonTotal += 10.00;
    if (this.state.builder.addons.mealworms) addonTotal += 12.00;
    if (this.state.builder.addons.shells) addonTotal += 6.00;

    const totalConfiguratorCost = baseBoxCost + this.state.builder.grainPrice + addonTotal;
    this.state.builder.totalPrice = totalConfiguratorCost;
    
    // Update total cost text
    this.builderTotalPrice.innerText = `$${totalConfiguratorCost.toFixed(2)}`;

    // Render configuration list item summary
    this.renderBuilderSummary(baseBoxCost);
  }

  renderBuilderSummary(baseCost) {
    let summaryHTML = `
      <li class="summary-item">
        <span>Base Feed Box (${this.state.builder.feedRequired}kg)</span>
        <span>$${baseCost.toFixed(2)}</span>
      </li>
      <li class="summary-item">
        <span>Grain: ${this.state.builder.grainLabel}</span>
        <span>+$${this.state.builder.grainPrice.toFixed(2)}</span>
      </li>
    `;

    if (this.state.builder.addons.botanicals) {
      summaryHTML += `
        <li class="summary-item">
          <span>+ Organic Coop Botanicals</span>
          <span>+$10.00</span>
        </li>
      `;
    }
    if (this.state.builder.addons.mealworms) {
      summaryHTML += `
        <li class="summary-item">
          <span>+ BSFL Protein Mealworms</span>
          <span>+$12.00</span>
        </li>
      `;
    }
    if (this.state.builder.addons.shells) {
      summaryHTML += `
        <li class="summary-item">
          <span>+ Calcium Oyster Shells</span>
          <span>+$6.00</span>
        </li>
      `;
    }

    this.summaryList.innerHTML = summaryHTML;
  }

  // Add Custom Box item to cart
  addBuilderBoxToCart() {
    const bState = this.state.builder;
    const boxId = `custom-box-${bState.flockSize}-${bState.grain}-${Object.keys(bState.addons).filter(k => bState.addons[k]).join('-')}`;
    const boxName = `Flock Wellness Box (${bState.flockSize} Hens)`;
    
    let description = `${bState.grainLabel} Grain base (${bState.feedRequired}kg)`;
    const activeAddons = [];
    if (bState.addons.botanicals) activeAddons.push('Botanicals');
    if (bState.addons.mealworms) activeAddons.push('Mealworms');
    if (bState.addons.shells) activeAddons.push('Oyster Shells');
    
    if (activeAddons.length > 0) {
      description += ` with ${activeAddons.join(', ')}`;
    }

    this.addToCart(boxId, boxName, bState.totalPrice, 'assets/gourmet_hen_box.png', description);
    this.toggleCart(true);
  }

  // Cart Core Operations
  addToCart(id, name, price, img, desc = 'Flagship Homestead Selection') {
    const existingItem = this.state.cart.find(item => item.id === id);

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      this.state.cart.push({
        id,
        name,
        price,
        img,
        desc,
        qty: 1
      });
    }

    this.renderCart();
  }

  removeFromCart(id) {
    this.state.cart = this.state.cart.filter(item => item.id !== id);
    this.renderCart();
  }

  updateQuantity(id, change) {
    const item = this.state.cart.find(item => item.id === id);
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
      this.removeFromCart(id);
    } else {
      this.renderCart();
    }
  }

  clearCart() {
    this.state.cart = [];
    this.renderCart();
  }

  setShippingMode(mode) {
    this.state.shippingMode = mode;
    
    if (mode === 'pickup') {
      this.state.shippingCost = 0.00;
      this.shipPickup.classList.add('active');
      this.shipDelivery.classList.remove('active');
    } else {
      this.state.shippingCost = 12.00;
      this.shipDelivery.classList.add('active');
      this.shipPickup.classList.remove('active');
    }

    this.renderCartSummary();
  }

  // Render items inside the cart slide-out drawer
  renderCart() {
    // Update badge count
    const totalItems = this.state.cart.reduce((sum, item) => sum + item.qty, 0);
    this.cartCount.innerText = totalItems;

    if (this.state.cart.length === 0) {
      this.cartItemsList.innerHTML = `
        <div class="empty-cart-message">
          <p>Your cart is empty.</p>
          <p style="font-size: 0.85rem; margin-top: 0.5rem; opacity: 0.7;">Configure your flock box or catalog elixirs to get started.</p>
        </div>
      `;
    } else {
      let cartHTML = '';
      this.state.cart.forEach(item => {
        cartHTML += `
          <div class="cart-item">
            <img src="${item.img}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
              <div>
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-desc">${item.desc}</div>
              </div>
              <div class="cart-item-meta">
                <div class="cart-item-qty">
                  <button class="btn-qty" onclick="app.updateQuantity('${item.id}', -1)">-</button>
                  <span style="font-size: 0.9rem; font-weight: 500;">${item.qty}</span>
                  <button class="btn-qty" onclick="app.updateQuantity('${item.id}', 1)">+</button>
                </div>
                <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
              </div>
            </div>
          </div>
        `;
      });
      this.cartItemsList.innerHTML = cartHTML;
    }

    this.renderCartSummary();
  }

  renderCartSummary() {
    const subtotal = this.state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const grandTotal = subtotal + this.state.shippingCost;

    this.cartSubtotal.innerText = `$${subtotal.toFixed(2)}`;
    this.cartShipping.innerText = this.state.shippingCost === 0 ? 'FREE' : `$${this.state.shippingCost.toFixed(2)}`;
    this.cartGrandTotal.innerText = `$${grandTotal.toFixed(2)}`;
  }
}

// Instantiate globally to allow inline DOM onclick bindings
const app = new HomesteadStore();
window.app = app;

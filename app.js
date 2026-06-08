/**
 * Seiko SRPH89K1 Page Controller
 * Handles UI logic: tab switching, pincode check, collapses, and binds controls to WebGL watch parts
 */

document.addEventListener('DOMContentLoaded', () => {
    // UI elements
    const tabs = document.querySelectorAll('.tab-header-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const btnReadMore = document.getElementById('btnReadMore');
    const descCollapsible = document.getElementById('descCollapsible');
    const pincodeInput = document.getElementById('pincodeInput');
    const pincodeCheckBtn = document.getElementById('pincodeCheckBtn');
    const pincodeFeedback = document.getElementById('pincodeFeedback');
    const btnBuyNow = document.getElementById('btnBuyNow');
    const btnAddToCart = document.getElementById('btnAddToCart');
    const cartCountBadge = document.querySelector('.cart-count');

    // Canvas interactive controls
    const slider = document.getElementById('assemblySlider');
    const btnAssemble = document.getElementById('btnAssemble');
    const btnExplode = document.getElementById('btnExplode');

    // ==========================================================================
    // Dynamic Tab Switching System
    // ==========================================================================
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab header
            tab.classList.add('active');

            // Show corresponding tab content
            const targetContentId = tab.getAttribute('data-tab');
            const targetContent = document.getElementById(targetContentId);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // Collapsible Description Panel
    // ==========================================================================
    if (btnReadMore && descCollapsible) {
        btnReadMore.addEventListener('click', () => {
            const isExpanded = descCollapsible.classList.toggle('expanded');
            btnReadMore.innerText = isExpanded ? 'Read Less' : 'Read More';
        });
    }

    // ==========================================================================
    // Interactive Pincode Checker
    // ==========================================================================
    if (pincodeCheckBtn && pincodeInput && pincodeFeedback) {
        pincodeCheckBtn.addEventListener('click', performPincodeCheck);
        pincodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performPincodeCheck();
            }
        });
    }

    function performPincodeCheck() {
        const pin = pincodeInput.value.trim();
        
        // Clear previous state
        pincodeFeedback.className = 'pincode-feedback';
        pincodeFeedback.innerText = 'Checking availability...';

        // Perform standard 6-digit numeric validation
        setTimeout(() => {
            if (!/^\d{6}$/.test(pin)) {
                pincodeFeedback.classList.add('error');
                pincodeFeedback.innerText = '✕ Please enter a valid 6-digit pincode.';
                return;
            }

            // Simulated block: assume pincodes starting with '9' are remote and unserviceable
            if (pin.startsWith('9')) {
                pincodeFeedback.classList.add('error');
                pincodeFeedback.innerText = '✕ Sorry, this item is temporarily unserviceable at your pincode.';
            } else {
                pincodeFeedback.classList.add('success');
                pincodeFeedback.innerText = '✓ This item is serviceable to your pincode. Fast delivery available!';
            }
        }, 600); // 600ms latency to simulate API lookups
    }

    // ==========================================================================
    // Three.js Assembly Control Interfaces
    // ==========================================================================
    // Bind Explode Slider
    if (slider) {
        slider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            // Call the WebGL animation controller
            if (typeof animateExplosion === 'function') {
                animateExplosion(val, 0.15); // Fast response duration
            }

            // Sync toggle button active states
            if (val === 0) {
                btnAssemble.classList.add('active');
                btnExplode.classList.remove('active');
            } else if (val === 100) {
                btnAssemble.classList.remove('active');
                btnExplode.classList.add('active');
            } else {
                btnAssemble.classList.remove('active');
                btnExplode.classList.remove('active');
            }
        });
    }

    // Bind Assembly Trigger Button
    if (btnAssemble) {
        btnAssemble.addEventListener('click', () => {
            if (slider && typeof animateExplosion === 'function') {
                slider.value = 0;
                animateExplosion(0, 1.8);
                btnAssemble.classList.add('active');
                btnExplode.classList.remove('active');
                showToast('Initiating Magnetic Alignment... Watch Snapped.');
            }
        });
    }

    // Bind Explosion Trigger Button
    if (btnExplode) {
        btnExplode.addEventListener('click', () => {
            if (slider && typeof animateExplosion === 'function') {
                slider.value = 100;
                animateExplosion(100, 1.8);
                btnExplode.classList.add('active');
                btnAssemble.classList.remove('active');
                showToast('Gravitational Shield Deactivated... Watch Exploded.');
            }
        });
    }

    // ==========================================================================
    // Checkout Toast Notifications
    // ==========================================================================
    if (btnBuyNow) {
        btnBuyNow.addEventListener('click', () => {
            showToast('✓ Redirecting to Secure checkout window...');
            btnBuyNow.style.transform = 'scale(0.98)';
            setTimeout(() => btnBuyNow.style.transform = 'none', 150);
        });
    }

    if (btnAddToCart) {
        btnAddToCart.addEventListener('click', () => {
            showToast('✓ Seiko SRPH89K1 added to your shopping cart.');
            
            // Increment cart items badge count
            if (cartCountBadge) {
                let currentCount = parseInt(cartCountBadge.innerText) || 0;
                cartCountBadge.innerText = currentCount + 1;
                
                // Pulse animations
                cartCountBadge.style.transform = 'scale(1.4)';
                setTimeout(() => {
                    cartCountBadge.style.transform = 'none';
                }, 300);
            }
        });
    }

    // Shared toast component injector
    function showToast(message) {
        // Remove existing toast if visible
        const existingToast = document.querySelector('.premium-toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create elements
        const toast = document.createElement('div');
        toast.className = 'premium-toast';
        toast.innerHTML = `
            <span class="toast-indicator"></span>
            <span class="toast-message">${message}</span>
        `;

        // Style the toast container
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '70px',
            right: '30px',
            background: 'rgba(18, 18, 22, 0.95)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 10px rgba(16, 185, 129, 0.1)',
            borderRadius: '10px',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: '150',
            opacity: '0',
            transform: 'translateY(20px)',
            transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            fontFamily: 'var(--font-heading)',
            fontSize: '13px',
            fontWeight: '500',
            color: '#fff'
        });

        // Style indicator
        const indicator = toast.querySelector('.toast-indicator');
        Object.assign(indicator.style, {
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981'
        });

        document.body.appendChild(toast);

        // Slide in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, 50);

        // Auto fade out after 3.5 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    }
});

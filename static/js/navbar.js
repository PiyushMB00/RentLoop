document.addEventListener('DOMContentLoaded', () => {
    // Mobile Drawer Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const drawerClose = document.getElementById('drawer-close');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');

    const openDrawer = () => {
        mobileDrawer.classList.add('active');
        drawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
        mobileDrawer.classList.remove('active');
        drawerOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (mobileToggle) mobileToggle.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

    // View Switching (Home vs Bounty Board)
    const navSwitchers = document.querySelectorAll('.nav-switcher');
    const viewHome = document.getElementById('view-home');
    const viewBounty = document.getElementById('view-bounty');

    navSwitchers.forEach(switcher => {
        switcher.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = switcher.getAttribute('data-view');

            // Update active state on nav links
            navSwitchers.forEach(s => {
                if (s.getAttribute('data-view') === targetView) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });

            // Toggle views
            if (targetView === 'home') {
                viewHome.classList.add('active');
                viewBounty.classList.remove('active');
            } else if (targetView === 'bounty') {
                viewBounty.classList.add('active');
                viewHome.classList.remove('active');
            }

            // Close mobile drawer if open
            closeDrawer();
        });
    });

    // Modals Handling
    const postModal = document.getElementById('post-modal');
    const btnOpenPost = document.getElementById('btn-open-post-modal');
    const postModalClose = document.getElementById('post-modal-close');
    const postForm = document.getElementById('post-bounty-form');

    const fulfillModal = document.getElementById('fulfill-modal');
    const fulfillModalClose = document.getElementById('fulfill-modal-close');
    const fulfillForm = document.getElementById('fulfill-form');
    const fulfillItemTarget = document.getElementById('fulfill-item-target');

    const toast = document.getElementById('toast');

    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    if (btnOpenPost) {
        btnOpenPost.addEventListener('click', () => {
            postModal.classList.add('active');
        });
    }

    if (postModalClose) {
        postModalClose.addEventListener('click', () => {
            postModal.classList.remove('active');
        });
    }

    // Event delegation for Fulfill buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-fulfill')) {
            const itemName = e.target.getAttribute('data-item');
            fulfillItemTarget.textContent = `Fulfilling request for: "${itemName}"`;
            fulfillModal.classList.add('active');
        }
    });

    if (fulfillModalClose) {
        fulfillModalClose.addEventListener('click', () => {
            fulfillModal.classList.remove('active');
        });
    }

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === postModal) postModal.classList.remove('active');
        if (e.target === fulfillModal) fulfillModal.classList.remove('active');
    });

    // Handle Post Bounty Form Submission
    if (postForm) {
        postForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('bounty-title-input').value;
            const category = document.getElementById('bounty-cat-input').value;
            const locality = document.getElementById('bounty-loc-input').value;
            const budget = document.getElementById('bounty-budget-input').value;
            const duration = document.getElementById('bounty-duration-input').value;
            const escrow = document.getElementById('bounty-escrow-input').value;
            const notes = document.getElementById('bounty-notes-input').value;

            // Create new bounty card element
            const gridContainer = document.getElementById('bounty-grid-container');
            const card = document.createElement('div');
            card.className = 'bounty-card';
            card.innerHTML = `
                <div class="bounty-card-top">
                    <div class="bounty-badges">
                        <span class="badge-category">${category}</span>
                        <span class="badge-urgency urgent">Just Posted</span>
                    </div>
                    <span class="bounty-location">0.1 km • ${locality}</span>
                </div>
                <h3 class="bounty-card-title">${title}</h3>
                <p class="bounty-card-desc">${notes}</p>
                <div class="bounty-offer-box">
                    <div class="offer-rate">₹${budget}<span class="per-day">/day</span> • <span style="font-weight: 500; color: var(--slate-600);">${duration}</span></div>
                    <div class="offer-escrow">Up to ₹${escrow} Escrow</div>
                </div>
                <div class="bounty-card-footer">
                    <div class="requester-info">
                        <span>Posted by You • Just now</span>
                        <span class="kyc-badge">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="color: var(--emerald);"><polyline points="20 6 9 17 4 12"/></svg>
                            Verified KYC
                        </span>
                    </div>
                    <button class="btn-primary btn-fulfill" data-item="${title}">Fulfill Request</button>
                </div>
            `;

            gridContainer.prepend(card);
            postModal.classList.remove('active');
            postForm.reset();
            showToast('Rental Bounty Posted Successfully!');
        });
    }

    // Handle Fulfill Form Submission
    if (fulfillForm) {
        fulfillForm.addEventListener('submit', (e) => {
            e.preventDefault();
            fulfillModal.classList.remove('active');
            fulfillForm.reset();
            showToast('Offer Sent! Requester Notified');
        });
    }

    // ==========================================
    // MY RENTALS INTERACTIVITY LOGIC
    // ==========================================
    const rentalTabBtns = document.querySelectorAll('.rental-tab-btn');
    const rentalTabPanes = document.querySelectorAll('.rental-tab-pane');

    rentalTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            rentalTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            rentalTabPanes.forEach(pane => {
                pane.classList.remove('active');
            });

            if (targetTab === 'renting') {
                document.getElementById('pane-renting').classList.add('active');
            } else if (targetTab === 'lending') {
                document.getElementById('pane-lending').classList.add('active');
            } else if (targetTab === 'history') {
                document.getElementById('pane-history').classList.add('active');
            }
        });
    });

    // OTP Handover & Return Verification Modals
    const otpModal = document.getElementById('otp-modal');
    const otpModalClose = document.getElementById('otp-modal-close');
    const btnSimulateHandover = document.getElementById('btn-simulate-handover');

    const returnModal = document.getElementById('return-modal');
    const returnModalClose = document.getElementById('return-modal-close');
    const returnForm = document.getElementById('return-form');
    const returnItemTitle = document.getElementById('return-item-title');

    let activeRentalCardId = null;
    let activeEscrowAmount = 1500;

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-show-otp')) {
            otpModal.classList.add('active');
        }

        if (e.target.classList.contains('btn-verify-return')) {
            activeRentalCardId = e.target.getAttribute('data-id');
            const itemName = e.target.getAttribute('data-item');
            activeEscrowAmount = parseInt(e.target.getAttribute('data-escrow')) || 1500;
            returnItemTitle.textContent = `Verifying Return for: "${itemName}"`;
            returnModal.classList.add('active');
        }
    });

    if (otpModalClose) otpModalClose.addEventListener('click', () => otpModal.classList.remove('active'));
    if (returnModalClose) returnModalClose.addEventListener('click', () => returnModal.classList.remove('active'));

    window.addEventListener('click', (e) => {
        if (e.target === otpModal) otpModal.classList.remove('active');
        if (e.target === returnModal) returnModal.classList.remove('active');
    });

    if (btnSimulateHandover) {
        btnSimulateHandover.addEventListener('click', () => {
            otpModal.classList.remove('active');
            // Transition Bosch drill from Awaiting Pickup to Active
            const statusBadge = document.getElementById('status-badge-2');
            if (statusBadge) {
                statusBadge.textContent = 'Active • Due 08 Dec';
                statusBadge.className = 'badge-urgency weekend';
            }
            const btnOtp = document.querySelector('#rental-card-2 .btn-show-otp');
            if (btnOtp) {
                btnOtp.textContent = 'Verify Return & Release Escrow';
                btnOtp.className = 'btn-primary btn-verify-return';
                btnOtp.setAttribute('data-id', '2');
                btnOtp.setAttribute('data-item', 'Bosch Cordless Drill 12V');
                btnOtp.setAttribute('data-escrow', '1500');
            }
            showToast('Handover Confirmed via OTP! Rental Active.');
        });
    }

    if (returnForm) {
        returnForm.addEventListener('submit', (e) => {
            e.preventDefault();
            returnModal.classList.remove('active');

            if (activeRentalCardId) {
                const card = document.getElementById(`rental-card-${activeRentalCardId}`);
                if (card) {
                    const statusBadge = document.getElementById(`status-badge-${activeRentalCardId}`);
                    if (statusBadge) {
                        statusBadge.textContent = 'Completed • Escrow Refunded';
                        statusBadge.style.background = '#E0F2FE';
                        statusBadge.style.color = '#0369A1';
                    }
                    const escrowText = document.getElementById(`escrow-text-${activeRentalCardId}`);
                    if (escrowText) {
                        escrowText.textContent = '₹1,500 (100% Refunded)';
                    }
                    const actionsDiv = card.querySelector('.mgmt-actions');
                    if (actionsDiv) {
                        actionsDiv.innerHTML = '<span style="font-size: 13px; font-weight: 600; color: var(--emerald); text-align: center;">Closed & Settled</span>';
                    }
                }
            }

            // Update KPI Escrow Amount
            const escrowKPI = document.getElementById('kpi-escrow-amount');
            if (escrowKPI) {
                escrowKPI.textContent = '₹1,500'; // reduced by 1500
            }
            const activeKPI = document.getElementById('kpi-active-count');
            if (activeKPI) {
                activeKPI.textContent = '1 Ongoing';
            }

            showToast('Escrow Released & Refunded to Your Account!');
        });
    }
});

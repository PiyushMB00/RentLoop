document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('bounty-grid-container');
    const searchInput = document.getElementById('bounty-search-input');
    const distanceSelect = document.getElementById('filter-distance');
    const sortSelect = document.getElementById('sort-bounties');
    const toast = document.getElementById('toast');

    let selectedCategory = 'All';

    // Sync Navbar Auth State from localStorage
    const session = JSON.parse(localStorage.getItem('rentloop_auth_session_v1') || 'null');
    const authBtn = document.getElementById('nav-auth-btn');
    if (session && authBtn) {
        authBtn.textContent = `${session.name} (${session.locality}) • Logout`;
        authBtn.href = '#';
        authBtn.style.background = '#F8FAFC';
        authBtn.style.color = '#1E293B';
        authBtn.style.border = '1px solid #E2E8F0';
        authBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('rentloop_auth_session_v1');
            window.location.reload();
        });
    }

    function showToast(msg) {
        toast.textContent = msg;
        toast.style.display = 'block';
        clearTimeout(toast._t);
        toast._t = setTimeout(() => { toast.style.display = 'none'; }, 3000);
    }

    function filterAndSortCards() {
        const query = (searchInput?.value || '').toLowerCase().trim();
        const maxDist = distanceSelect?.value || 'all';
        const sortBy = sortSelect?.value || 'urgent';
        const cards = Array.from(gridContainer.querySelectorAll('.bounty-card'));

        cards.forEach(card => {
            const cat = card.dataset.cat;
            const dist = parseFloat(card.dataset.distance || '0');
            const text = card.textContent.toLowerCase();

            const matchCat = selectedCategory === 'All' || cat === selectedCategory;
            const matchDist = maxDist === 'all' || dist <= parseFloat(maxDist);
            const matchQuery = !query || text.includes(query);

            card.style.display = (matchCat && matchDist && matchQuery) ? 'flex' : 'none';
        });

        cards.sort((a, b) => {
            if (sortBy === 'budget') {
                return parseFloat(b.dataset.budget || '0') - parseFloat(a.dataset.budget || '0');
            }
            return parseInt(a.dataset.urgency || '2') - parseInt(b.dataset.urgency || '2');
        }).forEach(card => gridContainer.appendChild(card));
    }

    // Category Pills
    document.querySelectorAll('#bounty-category-pills .filter-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('#bounty-category-pills .filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            selectedCategory = pill.dataset.cat;
            filterAndSortCards();
        });
    });

    if (searchInput) searchInput.addEventListener('input', filterAndSortCards);
    if (distanceSelect) distanceSelect.addEventListener('change', filterAndSortCards);
    if (sortSelect) sortSelect.addEventListener('change', filterAndSortCards);

    // Post Bounty Modal
    const postModal = document.getElementById('post-modal');
    document.getElementById('btn-open-post-modal').addEventListener('click', () => {
        postModal.style.display = 'flex';
    });
    document.getElementById('post-modal-close').addEventListener('click', () => {
        postModal.style.display = 'none';
    });

    document.getElementById('post-bounty-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('bounty-title-input').value.trim();
        const cat = document.getElementById('bounty-cat-input').value;
        const loc = document.getElementById('bounty-loc-input').value.trim();
        const budget = document.getElementById('bounty-budget-input').value;
        const duration = document.getElementById('bounty-duration-input').value.trim();
        const escrow = document.getElementById('bounty-escrow-input').value;
        const urgencyType = document.getElementById('bounty-urgency-input').value;
        const notes = document.getElementById('bounty-notes-input').value.trim();

        const urgencyLabels = { urgent: 'Needed Today', weekend: 'This Weekend', flexible: 'Flexible' };
        const posterName = session ? session.name : 'You (Pune)';

        const newCard = document.createElement('div');
        newCard.className = 'bounty-card';
        newCard.dataset.cat = cat;
        newCard.dataset.distance = '0.5';
        newCard.dataset.budget = budget;
        newCard.dataset.urgency = urgencyType === 'urgent' ? '1' : (urgencyType === 'weekend' ? '2' : '3');

        newCard.innerHTML = `
            <div class="bounty-card-top">
                <div class="bounty-badges">
                    <span class="badge-category">${cat}</span>
                    <span class="badge-urgency ${urgencyType}">${urgencyLabels[urgencyType]}</span>
                </div>
                <span class="bounty-location">0.5 km • ${loc}</span>
            </div>
            <h3 class="bounty-card-title">${title}</h3>
            <p class="bounty-card-desc">${notes}</p>
            <div class="bounty-offer-box">
                <div class="offer-rate">₹${budget}<span class="per-day">/day</span> • <span class="offer-dur">${duration}</span></div>
                <div class="offer-escrow">Up to ₹${escrow} Escrow</div>
            </div>
            <div class="bounty-card-footer">
                <div class="requester-info">
                    <span>Posted by ${posterName}</span>
                    <span class="kyc-badge">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Verified KYC
                    </span>
                </div>
                <button type="button" class="btn-primary btn-fulfill" data-item="${title}">Fulfill Request</button>
            </div>
        `;

        gridContainer.prepend(newCard);
        postModal.style.display = 'none';
        e.target.reset();
        showToast('Bounty Posted! Neighbors within 3 km notified.');
    });

    // Fulfill Request Modal (Event Delegation for existing + new cards)
    const fulfillModal = document.getElementById('fulfill-modal');
    const fulfillTarget = document.getElementById('fulfill-item-target');

    gridContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-fulfill');
        if (!btn) return;
        fulfillTarget.textContent = `Request: ${btn.dataset.item}`;
        fulfillModal.style.display = 'flex';
    });

    document.getElementById('fulfill-modal-close').addEventListener('click', () => {
        fulfillModal.style.display = 'none';
    });

    document.getElementById('fulfill-form').addEventListener('submit', (e) => {
        e.preventDefault();
        fulfillModal.style.display = 'none';
        e.target.reset();
        showToast('Offer Sent! Requester Notified.');
    });
});
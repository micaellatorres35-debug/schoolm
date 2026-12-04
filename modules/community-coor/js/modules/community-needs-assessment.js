let cnaCommunityData = [];

function cnaInitPage() {
    const root = document.getElementById('cnaRoot');
    if (!root || root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const tabs = root.querySelectorAll('.cna-tab');
    const panels = root.querySelectorAll('.cna-panel');
    const searchInput = root.querySelector('#cnaCommunitySearch');
    const tableBody = root.querySelector('#cnaCommunityTableBody');
    const summaryText = root.querySelector('#cnaSummaryText');
    const modal = root.querySelector('#cnaModal');
    const modalContent = root.querySelector('#cnaModalContent');
    const totalCommunitiesValue = root.querySelector('#cnaTotalCommunities');

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function renderTable(records) {
        if (!tableBody) return;

        if (!records.length) {
            tableBody.innerHTML = '<tr><td colspan="3" class="cna-empty-row">No records found.</td></tr>';
            if (summaryText) summaryText.textContent = 'Showing 0 records · Page 1 of 1';
            return;
        }

        tableBody.innerHTML = records.map(record => {
            const status = String(record.status || '');
            const statusClass = status.toLowerCase() === 'selected'
                ? 'cna-status cna-status-selected'
                : status.toLowerCase() === 'proposed'
                    ? 'cna-status cna-status-proposed'
                    : 'cna-status';

            return `
                <tr data-id="${escapeHtml(record.id)}">
                    <td class="cna-community-name">${escapeHtml(record.community)}</td>
                    <td class="cna-focus-area">${escapeHtml(record.focusArea)}</td>
                    <td><span class="${statusClass}">${escapeHtml(status)}</span></td>
                </tr>
            `;
        }).join('');

        if (summaryText) summaryText.textContent = `Showing ${records.length} record${records.length === 1 ? '' : 's'} · Page 1 of 1`;
    }

    function filterCommunityRecords() {
        if (!searchInput) return;
        const keyword = searchInput.value.trim().toLowerCase();
        const filtered = cnaCommunityData.filter(record => {
            const haystack = `${record.community} ${record.focusArea} ${record.location}`.toLowerCase();
            return !keyword || haystack.includes(keyword);
        });

        renderTable(filtered);
    }

    async function loadCommunities() {
        if (!tableBody) return;

        tableBody.innerHTML = '<tr><td colspan="3" class="cna-empty-row">Loading communities...</td></tr>';
        if (summaryText) summaryText.textContent = 'Loading communities...';
        if (totalCommunitiesValue) totalCommunitiesValue.textContent = '0';

        try {
            const response = await fetch('api/get_communities.php', { credentials: 'same-origin' });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Unable to load communities.');
            }

            cnaCommunityData = (Array.isArray(result.data) ? result.data : []).map(row => {
                const locationParts = [row.barangay, row.municipality].filter(part => part !== null && String(part).trim() !== '');
                return {
                    id: row.community_id,
                    community: row.community_name,
                    status: row.status,
                    location: locationParts.join(', '),
                    focusArea: row.remarks,
                    ...row
                };
            });

            const totalCommunities = cnaCommunityData.filter(record =>
                record.community !== null && String(record.community).trim() !== ''
            ).length;
            if (totalCommunitiesValue) totalCommunitiesValue.textContent = String(totalCommunities);

            filterCommunityRecords();
        } catch (error) {
            cnaCommunityData = [];
            if (totalCommunitiesValue) totalCommunitiesValue.textContent = '0';
            tableBody.innerHTML = `<tr><td colspan="3" class="cna-empty-row">Error: ${escapeHtml(error.message || 'Unable to load communities.')}</td></tr>`;
            if (summaryText) summaryText.textContent = 'Unable to load community records';
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterCommunityRecords);
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.cnaTab;
            tabs.forEach(item => item.classList.toggle('active', item === tab));
            panels.forEach(panel => {
                panel.classList.toggle('active', panel.dataset.cnaPanel === target);
            });
        });
    });

    function openCommunityModal(selected) {
        if (!selected || !modal || !modalContent) return;

        modalContent.innerHTML = `
            <div class="cna-modal-item"><strong>Community:</strong> ${escapeHtml(selected.community)}</div>
            <div class="cna-modal-item"><strong>Focus Area:</strong> ${escapeHtml(selected.focusArea)}</div>
            <div class="cna-modal-item"><strong>Location:</strong> ${escapeHtml(selected.location)}</div>
            <div class="cna-modal-item"><strong>Status:</strong> ${escapeHtml(selected.status)}</div>
        `;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
    }

    const viewDetailsBtn = root.querySelector('#cnaViewDetailsBtn');
    if (viewDetailsBtn) {
        viewDetailsBtn.addEventListener('click', () => {
            openCommunityModal(cnaCommunityData[0]);
        });
    }

    root.addEventListener('click', event => {
        const closeTarget = event.target.closest('[data-cna-close="modal"]');
        if (closeTarget && modal) {
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');
        }

        const rowTarget = event.target.closest('tr[data-id]');
        if (rowTarget && modal && modalContent) {
            const communityId = rowTarget.dataset.id;
            const selected = cnaCommunityData.find(item => String(item.id) === String(communityId));
            openCommunityModal(selected);
        }
    });

    loadCommunities();
}

window.addEventListener('page:loaded', function (event) {
    if (event.detail && event.detail.page === 'community-needs-assessment') {
        cnaInitPage();
    }
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        if (document.getElementById('cnaRoot')) {
            cnaInitPage();
        }
    });
} else if (document.getElementById('cnaRoot')) {
    cnaInitPage();
}

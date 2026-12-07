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
    const addModal = root.querySelector('#cnaAddModal');
    const addForm = root.querySelector('#cnaAddForm');
    const addSaveBtn = root.querySelector('#cnaAddSaveBtn');
    const addError = root.querySelector('#cnaAddError');
    const addBtn = root.querySelector('#cnaAddBtn');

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
            const statusClass = `cna-status cna-status-${status.toLowerCase()}`;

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

    function closeAddModal() {
        if (!addModal) return;
        addModal.classList.remove('is-open');
        addModal.setAttribute('aria-hidden', 'true');
    }

    if (addBtn && addModal) {
        addBtn.addEventListener('click', () => {
            if (addForm) addForm.reset();
            if (addError) {
                addError.textContent = '';
                addError.hidden = true;
            }
            addModal.classList.add('is-open');
            addModal.setAttribute('aria-hidden', 'false');
        });
    }

    if (addForm) {
        addForm.addEventListener('submit', async event => {
            event.preventDefault();

            if (addError) {
                addError.textContent = '';
                addError.hidden = true;
            }

            if (addSaveBtn) {
                addSaveBtn.disabled = true;
                addSaveBtn.textContent = 'Saving...';
            }

            try {
                const response = await fetch('api/add_community.php', {
                    method: 'POST',
                    body: new FormData(addForm),
                    credentials: 'same-origin'
                });
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'Unable to add community.');
                }

                closeAddModal();
                await loadCommunities();
            } catch (error) {
                if (addError) {
                    addError.textContent = error.message || 'Unable to add community.';
                    addError.hidden = false;
                }
            } finally {
                if (addSaveBtn) {
                    addSaveBtn.disabled = false;
                    addSaveBtn.textContent = 'Save Community';
                }
            }
        });
    }

    function openCommunityModal(selected) {
        if (!selected || !modal || !modalContent) return;

        const displayValue = value => {
            if (value === null || value === undefined || String(value).trim() === '') return '—';
            return escapeHtml(value);
        };

        const location = [selected.barangay, selected.municipality, selected.province, selected.region]
            .filter(part => part !== null && part !== undefined && String(part).trim() !== '')
            .join(', ');

        modalContent.innerHTML = `
            <div class="cna-modal-item"><strong>Community:</strong> ${displayValue(selected.community)}</div>
            <div class="cna-modal-item"><strong>Barangay:</strong> ${displayValue(selected.barangay)}</div>
            <div class="cna-modal-item"><strong>Location:</strong> ${displayValue(location)}</div>
            <div class="cna-modal-item"><strong>Population:</strong> ${displayValue(formatNumber(selected.population))}</div>
            <div class="cna-modal-item"><strong>Household Count:</strong> ${displayValue(formatNumber(selected.household_count))}</div>
            <div class="cna-modal-item"><strong>Address:</strong> ${displayValue(selected.address)}</div>
            <div class="cna-modal-item"><strong>Contact Person:</strong> ${displayValue(selected.contact_person)}</div>
            <div class="cna-modal-item"><strong>Contact Number:</strong> ${displayValue(selected.contact_number)}</div>
            <div class="cna-modal-item"><strong>Email:</strong> ${displayValue(selected.email)}</div>
            <div class="cna-modal-item"><strong>Date Registered:</strong> ${displayValue(formatDate(selected.date_registered))}</div>
            <div class="cna-modal-item"><strong>Status:</strong>
                <span class="cna-status-edit">
                    <select id="cnaStatusSelect">
                        <option value="Selected"${selected.status === 'Selected' ? ' selected' : ''}>Selected</option>
                        <option value="Proposed"${selected.status === 'Proposed' ? ' selected' : ''}>Proposed</option>
                        <option value="Inactive"${selected.status === 'Inactive' ? ' selected' : ''}>Inactive</option>
                    </select>
                    <button type="button" id="cnaStatusSaveBtn" class="cna-secondary-btn">Update</button>
                    <small id="cnaStatusMsg" class="cna-status-msg"></small>
                </span>
            </div>
            <div class="cna-modal-item"><strong>Remarks:</strong> ${displayValue(selected.remarks)}</div>
        `;

        const statusSelect = modalContent.querySelector('#cnaStatusSelect');
        const statusSaveBtn = modalContent.querySelector('#cnaStatusSaveBtn');
        const statusMsg = modalContent.querySelector('#cnaStatusMsg');

        if (statusSelect && statusSaveBtn && statusMsg) {
            statusSaveBtn.addEventListener('click', async () => {
                statusSaveBtn.disabled = true;
                statusMsg.textContent = '';
                statusMsg.className = 'cna-status-msg';

                const formData = new FormData();
                formData.append('community_id', String(selected.id));
                formData.append('status', statusSelect.value);

                try {
                    const response = await fetch('api/update_community_status.php', {
                        method: 'POST',
                        body: formData,
                        credentials: 'same-origin'
                    });
                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(result.message || 'Unable to update status.');
                    }

                    selected.status = statusSelect.value;
                    filterCommunityRecords();
                    statusMsg.textContent = 'Status updated.';
                    statusMsg.className = 'cna-status-msg is-success';
                } catch (error) {
                    statusMsg.textContent = error.message || 'Unable to update status.';
                    statusMsg.className = 'cna-status-msg is-error';
                } finally {
                    statusSaveBtn.disabled = false;
                }
            });
        }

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

        const closeAddTarget = event.target.closest('[data-cna-close="add-modal"]');
        if (closeAddTarget) {
            closeAddModal();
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

function formatNumber(value) {
        if (value === null || value === undefined || String(value).trim() === '') return '—';
        const number = Number(String(value).replace(/,/g, ''));
        return Number.isFinite(number)
            ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(number)
            : '—';
    }

    function formatDate(value) {
        if (value === null || value === undefined || String(value).trim() === '') return '—';

        const dateString = String(value).trim();
        const dateOnlyMatch = dateString.match(/^([0-9]{4})-([0-9]{2})-([0-9]{2})/);
        if (dateOnlyMatch) {
            const [, year, month, day] = dateOnlyMatch;
            const date = new Date(Number(year), Number(month) - 1, Number(day));
            if (!Number.isNaN(date.getTime())) {
                return new Intl.DateTimeFormat('en-US', {
                    month: 'long', day: 'numeric', year: 'numeric'
                }).format(date);
            }
        }

        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '—';
        return new Intl.DateTimeFormat('en-US', {
            month: 'long', day: 'numeric', year: 'numeric'
        }).format(date);
    }

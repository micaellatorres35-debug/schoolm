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

        const closeAssessmentTarget = event.target.closest('[data-cna-close="assessment-modal"]');
        if (closeAssessmentTarget && assessmentModal) {
            assessmentModal.classList.remove('is-open');
            assessmentModal.setAttribute('aria-hidden', 'true');
        }

        const closeDetailsTarget = event.target.closest('[data-cna-close="assessment-details"]');
        if (closeDetailsTarget && assessmentDetailsModal) {
            assessmentDetailsModal.classList.remove('is-open');
            assessmentDetailsModal.setAttribute('aria-hidden', 'true');
        }

        const closeDeleteTarget = event.target.closest('[data-cna-close="assessment-delete"]');
        if (closeDeleteTarget && assessmentDeleteModal) {
            assessmentDeleteModal.classList.remove('is-open');
            assessmentDeleteModal.setAttribute('aria-hidden', 'true');
            deletingAssessmentId = null;
        }

        const actionButton = event.target.closest('[data-cna-action]');
        if (actionButton) {
            const recordId = actionButton.dataset.assessmentId;
            const record = assessmentRecords.find(item => String(item.id) === String(recordId));
            if (record) {
                if (actionButton.dataset.cnaAction === 'view') openAssessmentDetails(record);
                if (actionButton.dataset.cnaAction === 'edit') openAssessmentModal(record);
                if (actionButton.dataset.cnaAction === 'delete') {
                    deletingAssessmentId = record.id;
                    assessmentDeleteModal.classList.add('is-open');
                    assessmentDeleteModal.setAttribute('aria-hidden', 'false');
                }
            }
            return;
        }
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.cnaTab;
            tabs.forEach(item => item.classList.toggle('active', item === tab));
            panels.forEach(panel => panel.classList.toggle('active', panel.dataset.cnaPanel === tabName));
        });
    });

    const assessmentPanel = root.querySelector('[data-cna-panel="assessment"]');
    const assessmentTableBody = root.querySelector('#cnaAssessmentTableBody');
    const assessmentModal = root.querySelector('#cnaAssessmentModal');
    const assessmentForm = root.querySelector('#cnaAssessmentForm');
    const assessmentError = root.querySelector('#cnaAssessmentError');
    const assessmentSaveBtn = root.querySelector('#cnaAssessmentSaveBtn');
    const assessmentDetailsModal = root.querySelector('#cnaAssessmentDetailsModal');
    const assessmentDetailsContent = root.querySelector('#cnaAssessmentDetailsContent');
    const assessmentDeleteModal = root.querySelector('#cnaAssessmentDeleteModal');
    const assessmentDeleteConfirm = root.querySelector('#cnaAssessmentDeleteConfirm');
    const assessmentStorageKey = 'cnaAssessments';
    let assessmentRecords = [];
    let editingAssessmentId = null;
    let deletingAssessmentId = null;

    const sampleAssessments = [
        { id: 101, community_id: null, community_name: 'Barangay San Roque', assessment_title: 'Health and Livelihood Needs Survey', assessment_date: '2026-12-04', assessment_method: 'Survey', conducted_by: 'Community Extension Team', status: 'Ongoing', summary_findings: 'Residents reported access and livelihood concerns.', recommended_programs: 'Community Health and Livelihood Program', suggested_activities: 'Health screening and skills training', expected_outcomes: 'Improved health awareness and household income', general_remarks: 'Coordinate with barangay officials.', needs: [
            { focus_area: 'Health', identified_need: 'Limited maternal health checkups', description: 'Few residents can access regular maternal services.', affected_population: 'Pregnant and postpartum residents', beneficiaries: 180, priority: 'High', existing_resources: 'Barangay health center', proposed_intervention: 'Mobile maternal health consultation' },
            { focus_area: 'Livelihood', identified_need: 'Food processing skills', description: 'Households need income-generating skills.', affected_population: 'Out-of-school youth and unemployed adults', beneficiaries: 120, priority: 'Medium', existing_resources: 'Community hall', proposed_intervention: 'Food processing and entrepreneurship training' },
            { focus_area: 'Education', identified_need: 'Tutorial support', description: 'Learners need additional academic assistance.', affected_population: 'Elementary pupils', beneficiaries: 95, priority: 'Low', existing_resources: 'Public school', proposed_intervention: 'Volunteer tutorial sessions' }
        ]},
        { id: 102, community_id: null, community_name: 'Barangay Mabini', assessment_title: 'Disaster Preparedness Consultation', assessment_date: '2026-11-22', assessment_method: 'Community Consultation', conducted_by: 'Extension Coordinators', status: 'Draft', summary_findings: 'Emergency supplies and evacuation drills need improvement.', recommended_programs: 'Disaster Preparedness Program', suggested_activities: 'First aid training and evacuation drills', expected_outcomes: 'Safer and more prepared households', general_remarks: 'Coordinate with the DRRM office.', needs: [
            { focus_area: 'Disaster Preparedness', identified_need: 'Emergency response training', description: 'Volunteers need disaster response skills.', affected_population: 'Barangay volunteers', beneficiaries: 75, priority: 'High', existing_resources: 'Evacuation center', proposed_intervention: 'First aid and incident command training' },
            { focus_area: 'Infrastructure', identified_need: 'Clear evacuation signage', description: 'Evacuation routes are poorly marked.', affected_population: 'Residents and visitors', beneficiaries: 220, priority: 'Medium', existing_resources: 'Municipal signage support', proposed_intervention: 'Install evacuation route signs' },
            { focus_area: 'Health', identified_need: 'Emergency medical kits', description: 'Response teams lack complete medical kits.', affected_population: 'Emergency response volunteers', beneficiaries: 50, priority: 'High', existing_resources: 'Barangay health center', proposed_intervention: 'Procure and distribute first aid kits' }
        ]},
        { id: 103, community_id: null, community_name: 'Barangay Poblacion', assessment_title: 'Environmental and Infrastructure Assessment', assessment_date: '2026-10-18', assessment_method: 'Observation', conducted_by: 'Research and Extension Office', status: 'Completed', summary_findings: 'Waste management and drainage require priority action.', recommended_programs: 'Environmental Management Program', suggested_activities: 'Cleanup drives and drainage rehabilitation', expected_outcomes: 'Cleaner environment and reduced flooding', general_remarks: 'Schedule quarterly monitoring.', needs: [
            { focus_area: 'Environment', identified_need: 'Waste segregation facilities', description: 'Households lack adequate sorting bins.', affected_population: 'Community households', beneficiaries: 300, priority: 'High', existing_resources: 'Existing collection team', proposed_intervention: 'Install sorting stations and conduct orientation' },
            { focus_area: 'Infrastructure', identified_need: 'Drainage maintenance', description: 'Blocked canals cause localized flooding.', affected_population: 'Nearby residents', beneficiaries: 260, priority: 'Medium', existing_resources: 'Municipal engineering office', proposed_intervention: 'Organize cleanup and maintenance schedule' },
            { focus_area: 'Agriculture', identified_need: 'Composting training', description: 'Organic waste can support household gardens.', affected_population: 'Home gardeners', beneficiaries: 140, priority: 'Low', existing_resources: 'Agricultural technician', proposed_intervention: 'Conduct composting demonstrations' }
        ]},
        { id: 104, community_id: null, community_name: 'Barangay Riverside', assessment_title: 'Social Welfare Community Review', assessment_date: '2026-09-30', assessment_method: 'Interview', conducted_by: 'Guidance and Community Team', status: 'Completed', summary_findings: 'Families requested social support and youth activities.', recommended_programs: 'Social Welfare and Youth Development Program', suggested_activities: 'Family counseling and youth workshops', expected_outcomes: 'Stronger family support networks', general_remarks: 'Monitor vulnerable households.', needs: [
            { focus_area: 'Social Welfare', identified_need: 'Family counseling services', description: 'Families experience limited access to support services.', affected_population: 'At-risk families', beneficiaries: 90, priority: 'High', existing_resources: 'Social welfare volunteers', proposed_intervention: 'Conduct scheduled family counseling' },
            { focus_area: 'Education', identified_need: 'Youth learning hub', description: 'Youth need a safe study and skills venue.', affected_population: 'Teenage students', beneficiaries: 110, priority: 'Medium', existing_resources: 'Barangay hall', proposed_intervention: 'Establish weekend learning sessions' }
        ]},
        { id: 105, community_id: null, community_name: 'Barangay Greenfield', assessment_title: 'Agricultural Extension Assessment', assessment_date: '2026-08-15', assessment_method: 'Focus Group Discussion', conducted_by: 'Agriculture Extension Team', status: 'Ongoing', summary_findings: 'Farmers seek technology and market support.', recommended_programs: 'Agricultural Productivity Program', suggested_activities: 'Crop training and market linkage', expected_outcomes: 'Higher productivity and market access', general_remarks: 'Include smallholder farmers.', needs: [
            { focus_area: 'Agriculture', identified_need: 'Climate-smart farming', description: 'Farmers need adaptation techniques.', affected_population: 'Smallholder farmers', beneficiaries: 160, priority: 'High', existing_resources: 'Agricultural office', proposed_intervention: 'Demonstrate climate-smart crop practices' },
            { focus_area: 'Livelihood', identified_need: 'Market linkage', description: 'Farmers have limited access to buyers.', affected_population: 'Farm households', beneficiaries: 135, priority: 'Medium', existing_resources: 'Farmers association', proposed_intervention: 'Organize market matching sessions' },
            { focus_area: 'Environment', identified_need: 'Water conservation', description: 'Irrigation sources need conservation practices.', affected_population: 'Irrigated farms', beneficiaries: 125, priority: 'Medium', existing_resources: 'Irrigation association', proposed_intervention: 'Train farmers on water-saving methods' }
        ]}
    ];

    function loadAssessmentRecords() {
        try {
            const stored = localStorage.getItem(assessmentStorageKey);
            assessmentRecords = stored ? JSON.parse(stored) : sampleAssessments;
            if (!Array.isArray(assessmentRecords)) assessmentRecords = sampleAssessments;
        } catch (error) {
            assessmentRecords = sampleAssessments;
        }
        try { localStorage.setItem(assessmentStorageKey, JSON.stringify(assessmentRecords)); } catch (error) {}
    }

    function saveAssessmentRecords() {
        try { localStorage.setItem(assessmentStorageKey, JSON.stringify(assessmentRecords)); } catch (error) {}
    }

    function getNeeds(record) { return Array.isArray(record.needs) ? record.needs : []; }
    function getBeneficiaries(record) { return getNeeds(record).reduce((sum, need) => sum + (Number(need.beneficiaries) || 0), 0); }
    function getFocusAreas(record) { const areas = getNeeds(record).map(need => need.focus_area).filter(Boolean); return [...new Set(areas)].join(', ') || '—'; }
    function getPriority(record) { const priorities = getNeeds(record).map(need => need.priority); return priorities.includes('High') ? 'High' : priorities.includes('Medium') ? 'Medium' : priorities.includes('Low') ? 'Low' : '—'; }

    function updateAssessmentDashboard() {
        const totalNeeds = assessmentRecords.reduce((sum, record) => sum + getNeeds(record).length, 0);
        const highNeeds = assessmentRecords.reduce((sum, record) => sum + getNeeds(record).filter(need => need.priority === 'High').length, 0);
        const beneficiaries = assessmentRecords.reduce((sum, record) => sum + getBeneficiaries(record), 0);
        const totalAssessments = root.querySelector('#cnaTotalAssessments');
        const totalNeedsValue = root.querySelector('#cnaTotalNeeds');
        const highNeedsValue = root.querySelector('#cnaHighNeeds');
        const totalBeneficiaries = root.querySelector('#cnaTotalBeneficiaries');
        if (totalAssessments) totalAssessments.textContent = String(assessmentRecords.length);
        if (totalNeedsValue) totalNeedsValue.textContent = String(totalNeeds);
        if (highNeedsValue) highNeedsValue.textContent = String(highNeeds);
        if (totalBeneficiaries) totalBeneficiaries.textContent = formatNumber(beneficiaries);
    }

    function renderAssessmentTable(records) {
        if (!assessmentTableBody) return;
        if (!records.length) {
            assessmentTableBody.innerHTML = '<tr><td colspan="8" class="cna-empty-row">No assessment records found.</td></tr>';
            root.querySelector('#cnaAssessmentSummary').textContent = 'Showing 0 records';
            updateAssessmentDashboard();
            return;
        }

        assessmentTableBody.innerHTML = records.map(record => {
            const priority = getPriority(record);
            const status = String(record.status || 'Draft');
            return `<tr data-assessment-id="${escapeHtml(record.id)}">
                <td class="cna-community-name">${escapeHtml(record.community_name)}</td>
                <td>${escapeHtml(record.assessment_title)}</td>
                <td>${escapeHtml(getFocusAreas(record))}</td>
                <td>${escapeHtml(formatDate(record.assessment_date))}</td>
                <td><span class="cna-priority cna-priority-${priority.toLowerCase()}">${escapeHtml(priority)}</span></td>
                <td>${escapeHtml(formatNumber(getBeneficiaries(record)))}</td>
                <td><span class="cna-assessment-status cna-assessment-status-${status.toLowerCase()}">${escapeHtml(status)}</span></td>
                <td><div class="cna-action-buttons">
                    <button type="button" class="cna-action-btn" data-cna-action="view" data-assessment-id="${escapeHtml(record.id)}">View Details</button>
                    <button type="button" class="cna-action-btn" data-cna-action="edit" data-assessment-id="${escapeHtml(record.id)}">Edit Assessment</button>
                    <button type="button" class="cna-action-btn cna-action-danger" data-cna-action="delete" data-assessment-id="${escapeHtml(record.id)}">Delete Assessment</button>
                </div></td>
            </tr>`;
        }).join('');
        root.querySelector('#cnaAssessmentSummary').textContent = `Showing ${records.length} record${records.length === 1 ? '' : 's'}`;
        updateAssessmentDashboard();
    }

    function filterAssessmentRecords() {
        const keyword = (root.querySelector('#cnaAssessmentSearch')?.value || '').trim().toLowerCase();
        const focus = root.querySelector('#cnaAssessmentFocusFilter')?.value || '';
        const priority = root.querySelector('#cnaAssessmentPriorityFilter')?.value || '';
        const status = root.querySelector('#cnaAssessmentStatusFilter')?.value || '';
        const from = root.querySelector('#cnaAssessmentDateFrom')?.value || '';
        const to = root.querySelector('#cnaAssessmentDateTo')?.value || '';
        const filtered = assessmentRecords.filter(record => {
            const textMatch = !keyword || `${record.community_name} ${record.assessment_title}`.toLowerCase().includes(keyword);
            const focusMatch = !focus || getNeeds(record).some(need => need.focus_area === focus);
            const priorityMatch = !priority || getNeeds(record).some(need => need.priority === priority);
            const statusMatch = !status || record.status === status;
            const dateMatch = (!from || record.assessment_date >= from) && (!to || record.assessment_date <= to);
            return textMatch && focusMatch && priorityMatch && statusMatch && dateMatch;
        });
        renderAssessmentTable(filtered);
    }

    function needTemplate(need = {}) {
        const focusOptions = ['Health','Education','Livelihood','Environment','Agriculture','Disaster Preparedness','Infrastructure','Social Welfare','Others'];
        const priorityOptions = ['High','Medium','Low'];
        return `<div class="cna-need-card">
            <div class="cna-need-card-header"><strong>Community Need</strong><button type="button" class="cna-remove-need" aria-label="Remove need">Remove</button></div>
            <div class="cna-form-grid">
                <label class="cna-form-field"><span>Focus Area <em>*</em></span><select name="focus_area" required><option value="">Select focus area</option>${focusOptions.map(value => `<option${need.focus_area === value ? ' selected' : ''}>${escapeHtml(value)}</option>`).join('')}</select></label>
                <label class="cna-form-field"><span>Identified Need <em>*</em></span><input type="text" name="identified_need" value="${escapeHtml(need.identified_need || '')}" required></label>
                <label class="cna-form-field cna-form-field-full"><span>Description of the Problem</span><textarea name="description" rows="2">${escapeHtml(need.description || '')}</textarea></label>
                <label class="cna-form-field"><span>Affected Population</span><input type="text" name="affected_population" value="${escapeHtml(need.affected_population || '')}"></label>
                <label class="cna-form-field"><span>Number of Beneficiaries</span><input type="number" name="beneficiaries" min="0" step="1" value="${escapeHtml(need.beneficiaries || '')}"></label>
                <label class="cna-form-field"><span>Priority Level <em>*</em></span><select name="priority" required><option value="">Select priority</option>${priorityOptions.map(value => `<option${need.priority === value ? ' selected' : ''}>${escapeHtml(value)}</option>`).join('')}</select></label>
                <label class="cna-form-field cna-form-field-full"><span>Existing Community Resources</span><textarea name="existing_resources" rows="2">${escapeHtml(need.existing_resources || '')}</textarea></label>
                <label class="cna-form-field cna-form-field-full"><span>Proposed Intervention</span><textarea name="proposed_intervention" rows="2">${escapeHtml(need.proposed_intervention || '')}</textarea></label>
            </div>
        </div>`;
    }

    function addNeedCard(need) {
        root.querySelector('#cnaNeedsContainer').insertAdjacentHTML('beforeend', needTemplate(need));
    }

    function populateAssessmentCommunities(selectedId, selectedName) {
        const select = root.querySelector('#cnaAssessmentCommunity');
        const available = cnaCommunityData.filter(item => item.community && item.id !== null && item.id !== undefined);
        if (!available.length) {
            select.innerHTML = '<option value="">No communities available. Add a community first.</option>';
            select.disabled = true;
            assessmentSaveBtn.disabled = true;
            return;
        }
        select.disabled = false;
        assessmentSaveBtn.disabled = false;
        select.innerHTML = '<option value="">Select community</option>' + available.map(item => `<option value="${escapeHtml(item.id)}"${String(item.id) === String(selectedId) ? ' selected' : ''}>${escapeHtml(item.community)}</option>`).join('');
        if (selectedId === null && selectedName) {
            const match = available.find(item => item.community === selectedName);
            if (match) select.value = String(match.id);
        }
    }

    function openAssessmentModal(record = null) {
        if (!assessmentModal || !assessmentForm) return;
        editingAssessmentId = record ? record.id : null;
        assessmentForm.reset();
        root.querySelector('#cnaAssessmentModalTitle').textContent = record ? 'Edit Assessment' : 'Add Assessment';
        assessmentSaveBtn.textContent = record ? 'Save Changes' : 'Save Assessment';
        assessmentError.hidden = true;
        assessmentError.textContent = '';
        populateAssessmentCommunities(record ? record.community_id : null, record ? record.community_name : '');

        if (record) {
            ['assessment_title','assessment_date','assessment_method','conducted_by','status','summary_findings','recommended_programs','suggested_activities','expected_outcomes','general_remarks'].forEach(field => {
                if (assessmentForm.elements[field]) assessmentForm.elements[field].value = record[field] || '';
            });
        }
        const container = root.querySelector('#cnaNeedsContainer');
        container.innerHTML = '';
        const needs = record && getNeeds(record).length ? getNeeds(record) : [{}];
        needs.forEach(need => addNeedCard(need));
        assessmentModal.classList.add('is-open');
        assessmentModal.setAttribute('aria-hidden', 'false');
    }

    function closeAssessmentModal() { assessmentModal.classList.remove('is-open'); assessmentModal.setAttribute('aria-hidden', 'true'); }

    function collectAssessmentNeeds() {
        return [...root.querySelectorAll('#cnaNeedsContainer .cna-need-card')].map(card => ({
            focus_area: card.querySelector('[name="focus_area"]')?.value || '',
            identified_need: card.querySelector('[name="identified_need"]')?.value.trim() || '',
            description: card.querySelector('[name="description"]')?.value.trim() || '',
            affected_population: card.querySelector('[name="affected_population"]')?.value.trim() || '',
            beneficiaries: Number(card.querySelector('[name="beneficiaries"]')?.value || 0),
            priority: card.querySelector('[name="priority"]')?.value || '',
            existing_resources: card.querySelector('[name="existing_resources"]')?.value.trim() || '',
            proposed_intervention: card.querySelector('[name="proposed_intervention"]')?.value.trim() || ''
        }));
    }

    function openAssessmentDetails(record) {
        const needsHtml = getNeeds(record).map((need, index) => `<div class="cna-detail-section"><h4>Identified Need ${index + 1}</h4>
            <div class="cna-modal-item"><strong>Focus Area:</strong><span>${escapeHtml(need.focus_area)}</span></div>
            <div class="cna-modal-item"><strong>Identified Need:</strong><span>${escapeHtml(need.identified_need)}</span></div>
            <div class="cna-modal-item"><strong>Description:</strong><span>${escapeHtml(need.description)}</span></div>
            <div class="cna-modal-item"><strong>Affected Population:</strong><span>${escapeHtml(need.affected_population)}</span></div>
            <div class="cna-modal-item"><strong>Beneficiaries:</strong><span>${escapeHtml(formatNumber(need.beneficiaries))}</span></div>
            <div class="cna-modal-item"><strong>Priority Level:</strong><span>${escapeHtml(need.priority)}</span></div>
            <div class="cna-modal-item"><strong>Existing Resources:</strong><span>${escapeHtml(need.existing_resources)}</span></div>
            <div class="cna-modal-item"><strong>Proposed Intervention:</strong><span>${escapeHtml(need.proposed_intervention)}</span></div></div>`).join('');
        assessmentDetailsContent.innerHTML = `
            <div class="cna-modal-item"><strong>Community Name:</strong><span>${escapeHtml(record.community_name)}</span></div>
            <div class="cna-modal-item"><strong>Assessment Title:</strong><span>${escapeHtml(record.assessment_title)}</span></div>
            <div class="cna-modal-item"><strong>Assessment Date:</strong><span>${escapeHtml(formatDate(record.assessment_date))}</span></div>
            <div class="cna-modal-item"><strong>Assessment Method:</strong><span>${escapeHtml(record.assessment_method)}</span></div>
            <div class="cna-modal-item"><strong>Conducted By:</strong><span>${escapeHtml(record.conducted_by)}</span></div>
            <div class="cna-modal-item"><strong>Status:</strong><span>${escapeHtml(record.status)}</span></div>${needsHtml}
            <div class="cna-detail-section"><h4>Assessment Summary</h4>
            <div class="cna-modal-item"><strong>Summary of Findings:</strong><span>${escapeHtml(record.summary_findings)}</span></div>
            <div class="cna-modal-item"><strong>Recommended Programs:</strong><span>${escapeHtml(record.recommended_programs)}</span></div>
            <div class="cna-modal-item"><strong>Suggested Activities:</strong><span>${escapeHtml(record.suggested_activities)}</span></div>
            <div class="cna-modal-item"><strong>Expected Outcomes:</strong><span>${escapeHtml(record.expected_outcomes)}</span></div>
            <div class="cna-modal-item"><strong>General Remarks:</strong><span>${escapeHtml(record.general_remarks)}</span></div></div>`;
        assessmentDetailsModal.classList.add('is-open');
        assessmentDetailsModal.setAttribute('aria-hidden', 'false');
    }

    root.querySelector('#cnaAddAssessmentBtn').addEventListener('click', () => openAssessmentModal());
    root.querySelector('#cnaAddNeedBtn').addEventListener('click', () => addNeedCard());

    ['cnaAssessmentSearch','cnaAssessmentFocusFilter','cnaAssessmentPriorityFilter','cnaAssessmentStatusFilter','cnaAssessmentDateFrom','cnaAssessmentDateTo'].forEach(id => {
        const control = root.querySelector(`#${id}`);
        if (control) control.addEventListener(id === 'cnaAssessmentSearch' ? 'input' : 'change', filterAssessmentRecords);
    });

    const needsContainer = root.querySelector('#cnaNeedsContainer');
    needsContainer.addEventListener('click', event => {
        const removeButton = event.target.closest('.cna-remove-need');
        if (!removeButton) return;
        const cards = needsContainer.querySelectorAll('.cna-need-card');
        if (cards.length <= 1) {
            assessmentError.textContent = 'At least one identified need is required.';
            assessmentError.hidden = false;
            return;
        }
        removeButton.closest('.cna-need-card').remove();
    });

    assessmentForm.addEventListener('submit', event => {
        event.preventDefault();
        const needs = collectAssessmentNeeds();
        const invalidNeed = needs.find(need => !need.focus_area || !need.identified_need || !need.priority);
        const communitySelect = root.querySelector('#cnaAssessmentCommunity');
        const community = cnaCommunityData.find(item => String(item.id) === String(communitySelect.value));
        if (!community || !assessmentForm.elements.assessment_title.value.trim() || !assessmentForm.elements.assessment_date.value || !assessmentForm.elements.assessment_method.value || !needs.length || invalidNeed) {
            assessmentError.textContent = 'Please complete the required assessment fields.';
            assessmentError.hidden = false;
            return;
        }
        const record = {
            id: editingAssessmentId || Date.now(), community_id: community.id, community_name: community.community,
            assessment_title: assessmentForm.elements.assessment_title.value.trim(), assessment_date: assessmentForm.elements.assessment_date.value,
            assessment_method: assessmentForm.elements.assessment_method.value, conducted_by: assessmentForm.elements.conducted_by.value.trim(),
            status: assessmentForm.elements.status.value, summary_findings: assessmentForm.elements.summary_findings.value.trim(),
            recommended_programs: assessmentForm.elements.recommended_programs.value.trim(), suggested_activities: assessmentForm.elements.suggested_activities.value.trim(),
            expected_outcomes: assessmentForm.elements.expected_outcomes.value.trim(), general_remarks: assessmentForm.elements.general_remarks.value.trim(), needs
        };
        if (editingAssessmentId) {
            const index = assessmentRecords.findIndex(item => String(item.id) === String(editingAssessmentId));
            if (index >= 0) assessmentRecords[index] = record;
        } else assessmentRecords.unshift(record);
        saveAssessmentRecords();
        closeAssessmentModal();
        filterAssessmentRecords();
    });

    assessmentDeleteConfirm.addEventListener('click', () => {
        assessmentRecords = assessmentRecords.filter(record => String(record.id) !== String(deletingAssessmentId));
        saveAssessmentRecords();
        assessmentDeleteModal.classList.remove('is-open');
        assessmentDeleteModal.setAttribute('aria-hidden', 'true');
        deletingAssessmentId = null;
        filterAssessmentRecords();
    });

    loadCommunities();
    loadAssessmentRecords();
    filterAssessmentRecords();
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

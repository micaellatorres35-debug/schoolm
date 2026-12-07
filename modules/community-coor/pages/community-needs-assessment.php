<div class="module-header">
    <h1>Community Needs Assessment</h1>
    <p>Manage community profiles, identify local needs, and monitor community engagement activities.</p>
</div>

<div id="cnaRoot" class="cna-page">
    <div class="cna-shell">
        <section class="cna-stats" aria-label="Community statistics">
            <div class="cna-stat-card">
                <div class="cna-stat-label">Total Communities</div>
                <div class="cna-stat-value" id="cnaTotalCommunities">0</div>
                <div class="cna-stat-meta">Registered communities</div>
            </div>
            <div class="cna-stat-card">
                <div class="cna-stat-label">Total Assessments</div>
                <div class="cna-stat-value">24</div>
                <div class="cna-stat-meta">Assessment records</div>
            </div>
            <div class="cna-stat-card">
                <div class="cna-stat-label">Identified Issues</div>
                <div class="cna-stat-value">18</div>
                <div class="cna-stat-meta">Community concerns</div>
            </div>
            <div class="cna-stat-card">
                <div class="cna-stat-label">Total Beneficiaries</div>
                <div class="cna-stat-value">350</div>
                <div class="cna-stat-meta">Assessed individuals</div>
            </div>
        </section>

        <nav class="cna-tabs" aria-label="Community needs assessment tabs">
            <button class="cna-tab active" type="button" data-cna-tab="records">Community Records</button>
            <button class="cna-tab" type="button" data-cna-tab="assessment">Needs Assessment</button>
            <button class="cna-tab" type="button" data-cna-tab="engagement">Community Engagement</button>
        </nav>

        <section class="cna-panel active" data-cna-panel="records">
            <div class="cna-section-header">
                <div>
                    <h2 class="cna-panel-title">Community Records</h2>
                    <p class="cna-panel-subtitle">Community Profiling and Target Community Identification</p>
                </div>
                <button id="cnaAddBtn" class="cna-primary-btn" type="button">+ Add Community</button>
            </div>

            <div class="cna-search-wrap">
                <input id="cnaCommunitySearch" class="cna-search-input" type="text" placeholder="Search community name or location..." aria-label="Search community">
            </div>

            <div class="cna-table-wrap">
                <table class="cna-table" aria-label="Community records table">
                    <thead>
                        <tr>
                            <th>Community</th>
                            <th>Focus Area</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="cnaCommunityTableBody"></tbody>
                </table>
            </div>

            <div class="cna-footer">
                <div id="cnaSummaryText" class="cna-summary">Showing 3 sample records · Page 1 of 1</div>
                <button id="cnaViewDetailsBtn" class="cna-secondary-btn" type="button">View sample details</button>
            </div>
            <p class="cna-note">Illustrative UI only. Sample records and counts are not actual database data.</p>
        </section>

        <section class="cna-panel" data-cna-panel="assessment">
            <div class="cna-empty-panel">
                <h3>Needs Assessment</h3>
                <p>Sample assessment insights will appear here.</p>
            </div>
        </section>

        <section class="cna-panel" data-cna-panel="engagement">
            <div class="cna-empty-panel">
                <h3>Community Engagement</h3>
                <p>Sample community engagement activity data will appear here.</p>
            </div>
        </section>

        <div id="cnaModal" class="cna-modal" aria-hidden="true">
            <div class="cna-modal-backdrop" data-cna-close="modal"></div>
            <div class="cna-modal-card" role="dialog" aria-modal="true" aria-labelledby="cnaModalTitle">
                <button class="cna-modal-close" type="button" data-cna-close="modal" aria-label="Close">×</button>
                <div class="cna-modal-body">
                    <h3 id="cnaModalTitle">Community Details</h3>
                    <p class="cna-modal-copy">Sample data view for community planning and engagement activities.</p>
                    <div id="cnaModalContent" class="cna-modal-content"></div>
                </div>
            </div>
        </div>

        <div id="cnaAddModal" class="cna-modal" aria-hidden="true">
            <div class="cna-modal-backdrop" data-cna-close="add-modal"></div>
            <div class="cna-modal-card cna-add-modal-card" role="dialog" aria-modal="true" aria-labelledby="cnaAddModalTitle">
                <button class="cna-modal-close" type="button" data-cna-close="add-modal" aria-label="Close">×</button>
                <div class="cna-modal-body">
                    <h3 id="cnaAddModalTitle">Add Community</h3>
                    <p class="cna-modal-copy">Register a new community profile.</p>

                    <div id="cnaAddError" class="cna-form-error" role="alert" hidden></div>

                    <form id="cnaAddForm">
                        <div class="cna-form-grid">
                            <label class="cna-form-field cna-form-field-full">
                                <span>Community Name <em>*</em></span>
                                <input type="text" name="community_name" required>
                            </label>

                            <label class="cna-form-field">
                                <span>Barangay</span>
                                <input type="text" name="barangay">
                            </label>

                            <label class="cna-form-field">
                                <span>Municipality</span>
                                <input type="text" name="municipality">
                            </label>

                            <label class="cna-form-field">
                                <span>Province</span>
                                <input type="text" name="province">
                            </label>

                            <label class="cna-form-field">
                                <span>Region</span>
                                <input type="text" name="region">
                            </label>

                            <label class="cna-form-field">
                                <span>Population</span>
                                <input type="number" name="population" min="0" step="1">
                            </label>

                            <label class="cna-form-field">
                                <span>Household Count</span>
                                <input type="number" name="household_count" min="0" step="1">
                            </label>

                            <label class="cna-form-field cna-form-field-full">
                                <span>Address</span>
                                <input type="text" name="address">
                            </label>

                            <label class="cna-form-field">
                                <span>Contact Person</span>
                                <input type="text" name="contact_person">
                            </label>

                            <label class="cna-form-field">
                                <span>Contact Number</span>
                                <input type="text" name="contact_number">
                            </label>

                            <label class="cna-form-field">
                                <span>Email</span>
                                <input type="email" name="email">
                            </label>

                            <label class="cna-form-field">
                                <span>Date Registered</span>
                                <input type="date" name="date_registered">
                            </label>

                            <label class="cna-form-field cna-form-field-full">
                                <span>Status</span>
                                <select name="status">
                                    <option value="Proposed">Proposed</option>
                                    <option value="Selected">Selected</option>
                                </select>
                            </label>

                            <label class="cna-form-field cna-form-field-full">
                                <span>Remarks</span>
                                <textarea name="remarks" rows="3"></textarea>
                            </label>
                        </div>

                        <div class="cna-form-actions">
                            <button type="button" class="cna-secondary-btn" data-cna-close="add-modal">Cancel</button>
                            <button id="cnaAddSaveBtn" type="submit" class="cna-primary-btn">Save Community</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

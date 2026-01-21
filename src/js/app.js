/**
 * Quick Price Modification Dashboard
 * Split Lease - Main Application JavaScript
 */

(function() {
    'use strict';

    // State Management
    const state = {
        listings: [],
        filteredListings: [],
        filters: {
            rentalType: '',
            listingName: '',
            host: '',
            borough: '',
            hood: '',
            dateFrom: null,
            dateTo: null
        },
        sort: {
            field: 'createdAt',
            direction: 'desc'
        },
        selectedListingForDelete: null
    };

    // DOM Elements
    const elements = {
        // Filters
        filterRentalType: document.getElementById('filterRentalType'),
        filterListingName: document.getElementById('filterListingName'),
        filterHost: document.getElementById('filterHost'),
        filterBorough: document.getElementById('filterBorough'),
        filterHood: document.getElementById('filterHood'),
        clearAllFilters: document.getElementById('clearAllFilters'),

        // Sort & Date
        sortDirection: document.getElementById('sortDirection'),
        dateFrom: document.getElementById('dateFrom'),
        dateTo: document.getElementById('dateTo'),

        // Table
        listingsBody: document.getElementById('listingsBody'),
        resultsCount: document.getElementById('resultsCount'),

        // Modals
        deleteModal: document.getElementById('deleteModal'),
        activeWarningModal: document.getElementById('activeWarningModal'),
        listingToDelete: document.getElementById('listingToDelete'),

        // Modal Buttons
        closeModal: document.getElementById('closeModal'),
        cancelDelete: document.getElementById('cancelDelete'),
        confirmDelete: document.getElementById('confirmDelete'),
        closeActiveModal: document.getElementById('closeActiveModal'),
        cancelActiveDelete: document.getElementById('cancelActiveDelete'),
        deactivateFirst: document.getElementById('deactivateFirst'),
        deleteAnyway: document.getElementById('deleteAnyway'),

        // Bulk Actions
        updateAllPrices: document.getElementById('updateAllPrices'),

        // Toast Container
        toastContainer: document.getElementById('toastContainer')
    };

    // Utility Functions
    function formatCurrency(amount) {
        if (amount === null || amount === undefined) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    function formatDate(date) {
        if (!date) return '-';
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    }

    function formatNumber(num, decimals = 2) {
        if (num === null || num === undefined) return '-';
        return Number(num).toFixed(decimals);
    }

    // Toast Notifications
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
        `;
        elements.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    // Filter & Sort Functions
    function applyFilters() {
        let filtered = [...state.listings];

        // Rental Type filter
        if (state.filters.rentalType) {
            filtered = filtered.filter(l => l.rentalType === state.filters.rentalType);
        }

        // Listing Name search
        if (state.filters.listingName) {
            const searchTerm = state.filters.listingName.toLowerCase();
            filtered = filtered.filter(l => l.name.toLowerCase().includes(searchTerm));
        }

        // Host search
        if (state.filters.host) {
            const searchTerm = state.filters.host.toLowerCase();
            filtered = filtered.filter(l => l.hostEmail.toLowerCase().includes(searchTerm));
        }

        // Borough filter
        if (state.filters.borough) {
            filtered = filtered.filter(l => l.borough === state.filters.borough);
        }

        // Neighborhood filter
        if (state.filters.hood) {
            filtered = filtered.filter(l => l.locationHood === state.filters.hood);
        }

        // Date range filter
        if (state.filters.dateFrom) {
            const fromDate = new Date(state.filters.dateFrom);
            filtered = filtered.filter(l => new Date(l.createdAt) >= fromDate);
        }

        if (state.filters.dateTo) {
            const toDate = new Date(state.filters.dateTo);
            toDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter(l => new Date(l.createdAt) <= toDate);
        }

        state.filteredListings = filtered;
        applySorting();
    }

    function applySorting() {
        const { field, direction } = state.sort;

        state.filteredListings.sort((a, b) => {
            let aVal = a[field];
            let bVal = b[field];

            if (field === 'createdAt') {
                aVal = new Date(aVal).getTime();
                bVal = new Date(bVal).getTime();
            }

            if (direction === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        renderListings();
    }

    // Render Functions
    function renderListings() {
        const tbody = elements.listingsBody;
        tbody.innerHTML = '';

        if (state.filteredListings.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="19" class="empty-state">
                        <div class="empty-state-icon">&#128269;</div>
                        <div class="empty-state-title">No listings found</div>
                        <div class="empty-state-description">Try adjusting your filters or search criteria</div>
                    </td>
                </tr>
            `;
            elements.resultsCount.textContent = '0';
            return;
        }

        state.filteredListings.forEach(listing => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="col-sticky">
                    <span class="listing-name" title="${listing.name}">${listing.name}</span>
                </td>
                <td>
                    <span class="status-badge ${listing.active ? 'status-active' : 'status-inactive'}">
                        ${listing.active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    <select class="rental-type-select" data-id="${listing.id}" onchange="window.app.changeRentalType('${listing.id}', this.value)">
                        ${window.mockData.rentalTypes.map(type => `
                            <option value="${type.value}" ${type.value === listing.rentalType ? 'selected' : ''}>
                                ${type.label}
                            </option>
                        `).join('')}
                    </select>
                </td>
                <td>${listing.hostEmail}</td>
                <td>${listing.boroughLabel}</td>
                <td>${listing.locationHood}</td>
                <td class="price-cell">${formatNumber(listing.unitMarkup)}</td>
                <td class="price-cell">${formatCurrency(listing.weeklyHostRate)}</td>
                <td class="price-cell">${formatCurrency(listing.monthlyHostRate)}</td>
                <td class="price-cell">${formatCurrency(listing.nightlyRate5)}</td>
                <td class="price-cell">${formatCurrency(listing.nightlyRate4)}</td>
                <td class="price-cell">${formatCurrency(listing.nightlyRate3)}</td>
                <td class="price-cell">${formatCurrency(listing.nightlyRate2)}</td>
                <td class="price-cell">${formatCurrency(listing.cleaningCost)}</td>
                <td class="price-cell">${formatCurrency(listing.damageDeposit)}</td>
                <td class="price-cell">${listing.priceOverride ? formatCurrency(listing.priceOverride) : '-'}</td>
                <td><span class="unique-id" title="${listing.id}">${listing.id.substring(0, 8)}...</span></td>
                <td>${formatDate(listing.createdAt)}</td>
                <td class="col-actions">
                    <div class="action-buttons">
                        <button class="btn btn-small btn-secondary" onclick="window.app.visitListing('${listing.id}')" title="Visit Listing">
                            View
                        </button>
                        ${!listing.active ? `
                            <button class="btn btn-small btn-success" onclick="window.app.activateListing('${listing.id}')" title="Activate Listing">
                                Activate
                            </button>
                        ` : ''}
                        <button class="btn btn-small btn-danger" onclick="window.app.deleteListing('${listing.id}')" title="Delete Listing">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });

        elements.resultsCount.textContent = state.filteredListings.length;
    }

    function updateNeighborhoodOptions() {
        const borough = state.filters.borough;
        const hoodSelect = elements.filterHood;

        hoodSelect.innerHTML = '<option value="">All Neighborhoods</option>';

        if (borough && window.mockData.neighborhoodsByBorough[borough]) {
            const neighborhoods = window.mockData.neighborhoodsByBorough[borough];
            neighborhoods.forEach(hood => {
                const option = document.createElement('option');
                option.value = hood;
                option.textContent = hood;
                hoodSelect.appendChild(option);
            });
        }
    }

    // Modal Functions
    function showDeleteModal(listing) {
        state.selectedListingForDelete = listing;
        elements.listingToDelete.textContent = listing.name;

        if (listing.active) {
            elements.activeWarningModal.classList.add('active');
        } else {
            elements.deleteModal.classList.add('active');
        }
    }

    function hideModals() {
        elements.deleteModal.classList.remove('active');
        elements.activeWarningModal.classList.remove('active');
        state.selectedListingForDelete = null;
    }

    function performDelete() {
        if (!state.selectedListingForDelete) return;

        const listingId = state.selectedListingForDelete.id;
        const listingName = state.selectedListingForDelete.name;

        // Remove from listings array
        state.listings = state.listings.filter(l => l.id !== listingId);

        hideModals();
        applyFilters();
        showToast(`Listing "${listingName}" has been deleted.`, 'success');
    }

    // Event Handlers
    function setupEventListeners() {
        // Filter inputs
        elements.filterRentalType.addEventListener('change', (e) => {
            state.filters.rentalType = e.target.value;
            applyFilters();
        });

        elements.filterListingName.addEventListener('input', debounce((e) => {
            state.filters.listingName = e.target.value;
            applyFilters();
        }, 300));

        elements.filterHost.addEventListener('input', debounce((e) => {
            state.filters.host = e.target.value;
            applyFilters();
        }, 300));

        elements.filterBorough.addEventListener('change', (e) => {
            state.filters.borough = e.target.value;
            state.filters.hood = '';
            elements.filterHood.value = '';
            updateNeighborhoodOptions();
            applyFilters();
        });

        elements.filterHood.addEventListener('change', (e) => {
            state.filters.hood = e.target.value;
            applyFilters();
        });

        // Date filters
        elements.dateFrom.addEventListener('change', (e) => {
            state.filters.dateFrom = e.target.value;
            applyFilters();
        });

        elements.dateTo.addEventListener('change', (e) => {
            state.filters.dateTo = e.target.value;
            applyFilters();
        });

        // Sort toggle
        elements.sortDirection.addEventListener('click', () => {
            const newDirection = state.sort.direction === 'desc' ? 'asc' : 'desc';
            state.sort.direction = newDirection;

            elements.sortDirection.dataset.direction = newDirection;
            elements.sortDirection.innerHTML = `
                <span class="sort-icon">${newDirection === 'desc' ? '&#8595;' : '&#8593;'}</span>
                ${newDirection === 'desc' ? 'Newest First' : 'Oldest First'}
            `;

            applySorting();
        });

        // Clear all filters
        elements.clearAllFilters.addEventListener('click', () => {
            state.filters = {
                rentalType: '',
                listingName: '',
                host: '',
                borough: '',
                hood: '',
                dateFrom: null,
                dateTo: null
            };

            elements.filterRentalType.value = '';
            elements.filterListingName.value = '';
            elements.filterHost.value = '';
            elements.filterBorough.value = '';
            elements.filterHood.value = '';
            elements.dateFrom.value = '';
            elements.dateTo.value = '';

            updateNeighborhoodOptions();
            applyFilters();
            showToast('All filters cleared', 'info');
        });

        // Reset buttons
        document.querySelectorAll('.btn-reset').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.reset;
                const targetElement = document.getElementById(targetId);

                if (targetElement) {
                    targetElement.value = '';

                    // Map element ID to filter key
                    const filterMap = {
                        'filterRentalType': 'rentalType',
                        'filterListingName': 'listingName',
                        'filterHost': 'host',
                        'filterBorough': 'borough',
                        'filterHood': 'hood'
                    };

                    const filterKey = filterMap[targetId];
                    if (filterKey) {
                        state.filters[filterKey] = '';

                        if (targetId === 'filterBorough') {
                            state.filters.hood = '';
                            elements.filterHood.value = '';
                            updateNeighborhoodOptions();
                        }

                        applyFilters();
                    }
                }
            });
        });

        // Delete Modal
        elements.closeModal.addEventListener('click', hideModals);
        elements.cancelDelete.addEventListener('click', hideModals);
        elements.confirmDelete.addEventListener('click', performDelete);

        // Active Warning Modal
        elements.closeActiveModal.addEventListener('click', hideModals);
        elements.cancelActiveDelete.addEventListener('click', hideModals);
        elements.deleteAnyway.addEventListener('click', performDelete);
        elements.deactivateFirst.addEventListener('click', () => {
            if (state.selectedListingForDelete) {
                const listing = state.listings.find(l => l.id === state.selectedListingForDelete.id);
                if (listing) {
                    listing.active = false;
                    hideModals();
                    applyFilters();
                    showToast(`Listing "${listing.name}" has been deactivated.`, 'warning');
                }
            }
        });

        // Bulk update
        elements.updateAllPrices.addEventListener('click', () => {
            showToast('Price update initiated for all listings. This may take a moment...', 'info');
            setTimeout(() => {
                showToast('All listing prices have been updated successfully!', 'success');
            }, 2000);
        });

        // Modal backdrop click
        elements.deleteModal.addEventListener('click', (e) => {
            if (e.target === elements.deleteModal) hideModals();
        });
        elements.activeWarningModal.addEventListener('click', (e) => {
            if (e.target === elements.activeWarningModal) hideModals();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                hideModals();
            }
        });
    }

    // Debounce utility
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

    // Public API (exposed for inline event handlers)
    window.app = {
        visitListing: (id) => {
            const listing = state.listings.find(l => l.id === id);
            showToast(`Navigating to listing: ${listing?.name || id}`, 'info');
            // In production: window.location.href = `/listing/${id}`;
        },

        activateListing: (id) => {
            const listing = state.listings.find(l => l.id === id);
            if (listing) {
                listing.active = true;
                applyFilters();
                showToast(`Listing "${listing.name}" is now active.`, 'success');
            }
        },

        deleteListing: (id) => {
            const listing = state.listings.find(l => l.id === id);
            if (listing) {
                showDeleteModal(listing);
            }
        },

        changeRentalType: (id, newType) => {
            const listing = state.listings.find(l => l.id === id);
            if (listing) {
                const typeLabel = window.mockData.rentalTypes.find(t => t.value === newType)?.label || newType;
                listing.rentalType = newType;
                listing.rentalTypeLabel = typeLabel;
                showToast(`Rental type updated to "${typeLabel}"`, 'success');
            }
        }
    };

    // Initialize Application
    function init() {
        // Load mock data
        state.listings = window.mockData.listings;
        state.filteredListings = [...state.listings];

        // Load global pricing config
        const config = window.mockData.globalPricingConfig;
        document.getElementById('overallMarkup').value = config.overallSiteMarkup;
        document.getElementById('weeklyMarkup').value = config.weeklyMarkup;
        document.getElementById('unusedNightsDiscount').value = config.unusedNightsDiscount;
        document.getElementById('fullTimeDiscount').value = config.fullTimeDiscount;

        // Setup event listeners
        setupEventListeners();

        // Initial render
        renderListings();

        console.log('Quick Price Dashboard initialized with', state.listings.length, 'listings');
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

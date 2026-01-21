/**
 * Mock Data for Quick Price Modification Dashboard
 * Split Lease - Development Testing Data
 */

// Neighborhoods by Borough
const neighborhoodsByBorough = {
    manhattan: [
        'Upper East Side', 'Upper West Side', 'Midtown', 'Chelsea',
        'Greenwich Village', 'SoHo', 'Tribeca', 'Lower East Side',
        'Harlem', 'Washington Heights', 'Financial District', 'East Village'
    ],
    brooklyn: [
        'Williamsburg', 'DUMBO', 'Park Slope', 'Brooklyn Heights',
        'Bushwick', 'Greenpoint', 'Bed-Stuy', 'Crown Heights',
        'Prospect Heights', 'Cobble Hill', 'Fort Greene', 'Sunset Park'
    ],
    queens: [
        'Astoria', 'Long Island City', 'Flushing', 'Jackson Heights',
        'Forest Hills', 'Sunnyside', 'Ridgewood', 'Bayside',
        'Jamaica', 'Rockaway Beach', 'Elmhurst', 'Woodside'
    ],
    bronx: [
        'Riverdale', 'Fordham', 'Pelham Bay', 'Mott Haven',
        'Kingsbridge', 'Hunts Point', 'Morrisania', 'Tremont'
    ],
    staten_island: [
        'St. George', 'Stapleton', 'Tottenville', 'Great Kills',
        'New Dorp', 'Rosebank', 'Port Richmond', 'Eltingville'
    ]
};

// Rental Types
const rentalTypes = [
    { value: 'entire_place', label: 'Entire Place' },
    { value: 'private_room', label: 'Private Room' },
    { value: 'shared_room', label: 'Shared Room' },
    { value: 'studio', label: 'Studio' },
    { value: 'apartment', label: 'Apartment' }
];

// Generate unique ID
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Generate random date within range
function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Generate random price
function randomPrice(min, max) {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// Generate mock listings
function generateMockListings(count = 25) {
    const listings = [];
    const hostEmails = [
        'john.host@email.com', 'sarah.landlord@gmail.com', 'mike.property@yahoo.com',
        'emma.rentals@outlook.com', 'david.homes@email.com', 'lisa.apartments@gmail.com',
        'james.spaces@yahoo.com', 'anna.living@outlook.com', 'chris.lease@email.com',
        'maria.rooms@gmail.com'
    ];

    const listingPrefixes = [
        'Cozy', 'Sunny', 'Modern', 'Spacious', 'Charming', 'Elegant',
        'Luxurious', 'Bright', 'Quiet', 'Stylish', 'Beautiful', 'Amazing'
    ];

    const listingSuffixes = [
        'Studio', 'Apartment', 'Loft', 'Flat', 'Suite', 'Space',
        'Room', 'Place', 'Unit', 'Home', 'Residence', 'Dwelling'
    ];

    const boroughs = Object.keys(neighborhoodsByBorough);

    for (let i = 0; i < count; i++) {
        const borough = boroughs[Math.floor(Math.random() * boroughs.length)];
        const neighborhoods = neighborhoodsByBorough[borough];
        const neighborhood = neighborhoods[Math.floor(Math.random() * neighborhoods.length)];
        const rentalType = rentalTypes[Math.floor(Math.random() * rentalTypes.length)];
        const prefix = listingPrefixes[Math.floor(Math.random() * listingPrefixes.length)];
        const suffix = listingSuffixes[Math.floor(Math.random() * listingSuffixes.length)];

        const weeklyRate = randomPrice(500, 2000);
        const monthlyRate = weeklyRate * 3.5;

        listings.push({
            id: generateUUID(),
            name: `${prefix} ${suffix} in ${neighborhood}`,
            active: Math.random() > 0.2, // 80% active
            rentalType: rentalType.value,
            rentalTypeLabel: rentalType.label,
            hostEmail: hostEmails[Math.floor(Math.random() * hostEmails.length)],
            borough: borough,
            boroughLabel: borough.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            locationHood: neighborhood,
            unitMarkup: randomPrice(1.0, 1.5),
            weeklyHostRate: weeklyRate,
            monthlyHostRate: monthlyRate,
            nightlyRate5: randomPrice(80, 300),
            nightlyRate4: randomPrice(90, 320),
            nightlyRate3: randomPrice(100, 350),
            nightlyRate2: randomPrice(120, 400),
            cleaningCost: randomPrice(50, 200),
            damageDeposit: randomPrice(200, 1000),
            priceOverride: Math.random() > 0.7 ? randomPrice(100, 500) : null,
            receptivityOverride: Math.random() > 0.8 ? Math.floor(Math.random() * 100) : null,
            createdAt: randomDate(new Date(2023, 0, 1), new Date())
        });
    }

    // Sort by creation date (newest first by default)
    listings.sort((a, b) => b.createdAt - a.createdAt);

    return listings;
}

// Global Pricing Configuration
const globalPricingConfig = {
    overallSiteMarkup: 15,
    weeklyMarkup: 10,
    unusedNightsDiscount: 5,
    fullTimeDiscount: 20
};

// ZAT Price Configuration
const zatConfig = {
    active: true,
    lastUpdated: new Date(2024, 11, 15),
    configName: 'Default Pricing Strategy',
    version: '2.1.0'
};

// Export data
window.mockData = {
    listings: generateMockListings(25),
    neighborhoodsByBorough,
    rentalTypes,
    globalPricingConfig,
    zatConfig,
    generateMockListings
};

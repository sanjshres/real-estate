console.log("Property Finance Analyzer loaded on page.");

// Function to try and extract basic property details from common sites
function extractPropertyData() {
    const url = window.location.href;
    const data = {
        price: 0,
        hoa: 0,
        taxAnnual: 0,
    };

    try {
        if (url.includes('zillow.com')) {
            // Very rough scraper for Zillow - classes change often
            const priceText = document.querySelector('[data-testid="price"] span')?.innerText || '';
            if (priceText) {
                data.price = Number(priceText.replace(/[^0-9]/g, ''));
            }
        }
        // Realtor / Redfin would have their own basic selectors here
    } catch (err) {
        console.error("Failed to scrape data", err);
    }

    return data;
}

// Add a floating button on the page
function injectFloatingButton() {
    const btn = document.createElement('button');
    btn.innerText = 'Analyze 💰';
    btn.style.position = 'fixed';
    btn.style.bottom = '20px';
    btn.style.right = '20px';
    btn.style.zIndex = '999999';
    btn.style.padding = '12px 20px';
    btn.style.background = '#3b82f6';
    btn.style.color = 'white';
    btn.style.border = 'none';
    btn.style.borderRadius = '30px';
    btn.style.fontWeight = 'bold';
    btn.style.fontSize = '16px';
    btn.style.cursor = 'pointer';
    btn.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';

    btn.onclick = () => {
        // We send a message to popup if it's open, but actually a floating button
        // usually opens its own UI or saves directly. 
        // For MV3, the popup must be clicked by the user at the extension bar.
        // Instead, this button will alert the user to click the extension icon.
        alert('Property data ready! Click the Property Finance Analyzer extension icon in your toolbar to calculate and save.');
    };

    document.body.appendChild(btn);
}

// Listen for popup asking for data
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scrape_property') {
        const data = extractPropertyData();
        sendResponse(data);
    }
});

// Avoid duplicate injection
if (!window.__pfaInjected) {
    window.__pfaInjected = true;
    injectFloatingButton();
}

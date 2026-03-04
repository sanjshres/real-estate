/**
 * Pure financial calculation functions
 */

/**
 * Calculate monthly principal & interest payment (standard amortization formula)
 * @param {number} loanAmount - Loan amount in dollars
 * @param {number} annualRatePct - Annual interest rate in percent (e.g. 6.2)
 * @param {number} termYears - Loan term in years
 * @returns {number} Monthly P&I payment
 */
function calcPrincipalAndInterest(loanAmount, annualRatePct, termYears) {
    const r = annualRatePct / 100 / 12;
    const n = termYears * 12;
    if (r === 0) return loanAmount / n;
    return loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/**
 * Build full amortization schedule
 * @returns {Array} Array of {month, payment, principal, interest, balance}
 */
function calcAmortization(loanAmount, annualRatePct, termYears) {
    const r = annualRatePct / 100 / 12;
    const n = termYears * 12;
    const monthlyPayment = calcPrincipalAndInterest(loanAmount, annualRatePct, termYears);
    let balance = loanAmount;
    const schedule = [];

    for (let month = 1; month <= n; month++) {
        const interest = balance * r;
        const principal = monthlyPayment - interest;
        balance = Math.max(0, balance - principal);
        schedule.push({
            month,
            year: Math.ceil(month / 12),
            payment: round2(monthlyPayment),
            principal: round2(principal),
            interest: round2(interest),
            balance: round2(balance),
        });
    }
    return schedule;
}

/**
 * Calculate front-end and back-end DTI
 * @param {number} totalHousingPayment - Monthly PITI + HOA
 * @param {number} grossMonthlyIncome
 * @param {number} otherMonthlyDebt - Car loans, student loans, credit cards, etc.
 * @returns {{ frontEnd: number, backEnd: number, frontBand: string, backBand: string }}
 */
function calcDTI(totalHousingPayment, grossMonthlyIncome, otherMonthlyDebt = 0) {
    const frontEnd = grossMonthlyIncome > 0 ? (totalHousingPayment / grossMonthlyIncome) * 100 : 0;
    const backEnd = grossMonthlyIncome > 0
        ? ((totalHousingPayment + otherMonthlyDebt) / grossMonthlyIncome) * 100
        : 0;

    return {
        frontEnd: round2(frontEnd),
        backEnd: round2(backEnd),
        frontBand: dtiApprovalBand(frontEnd),
        backBand: dtiApprovalBand(backEnd),
    };
}

function dtiApprovalBand(pct) {
    if (pct <= 28) return 'excellent';
    if (pct <= 36) return 'good';
    if (pct <= 43) return 'caution';
    return 'high-risk';
}

/**
 * Full property calculation
 * @param {Object} input
 * @returns {Object} result with breakdown, amortization, dti
 */
function calcProperty(input) {
    const {
        price,
        downPct,
        rate,
        hoa = 0,
        insurance = 0,
        taxAnnual = 0,
        loanTermYears = 30,
        income = 0,
        otherDebt = 0,
    } = input;

    const downAmount = price * (downPct / 100);
    const loanAmount = price - downAmount;
    const pi = calcPrincipalAndInterest(loanAmount, rate, loanTermYears);
    const monthlyTax = taxAnnual / 12;
    const total = pi + monthlyTax + hoa + insurance;

    const grossMonthly = income / 12;
    const dti = calcDTI(total, grossMonthly, otherDebt);

    const amortization = calcAmortization(loanAmount, rate, loanTermYears);

    // Build yearly summary for charts
    const yearlyAmort = [];
    for (let y = 1; y <= loanTermYears; y++) {
        const yearSlice = amortization.filter(m => m.year === y);
        yearlyAmort.push({
            year: y,
            principalPaid: round2(yearSlice.reduce((s, m) => s + m.principal, 0)),
            interestPaid: round2(yearSlice.reduce((s, m) => s + m.interest, 0)),
            balance: yearSlice[yearSlice.length - 1]?.balance ?? 0,
        });
    }

    return {
        price,
        downPct,
        downAmount: round2(downAmount),
        loanAmount: round2(loanAmount),
        rate,
        loanTermYears,
        monthlyBreakdown: {
            principalAndInterest: round2(pi),
            tax: round2(monthlyTax),
            hoa,
            insurance,
            total: round2(total),
        },
        dti,
        yearlyAmortization: yearlyAmort,
    };
}

/**
 * Rent vs Own projection
 */
function calcRentVsOwn(input) {
    const {
        price,
        downPct,
        rate,
        hoa = 0,
        insurance = 0,
        taxAnnual = 0,
        loanTermYears = 30,
        currentRent,
        rentEscalationPct = 3,
        appreciationPct = 3,
        holdingYears = 10,
    } = input;

    const result = calcProperty({ price, downPct, rate, hoa, insurance, taxAnnual, loanTermYears });
    const monthlyOwn = result.monthlyBreakdown.total;
    const downAmount = result.downAmount;

    const projection = [];
    let cumulativeRentCost = 0;
    let cumulativeOwnCost = downAmount; // opportunity cost of down payment
    let currentMonthRent = currentRent;
    let homeValue = price;

    for (let y = 1; y <= holdingYears; y++) {
        const yearlyRent = currentMonthRent * 12;
        cumulativeRentCost += yearlyRent;
        currentMonthRent *= (1 + rentEscalationPct / 100);

        cumulativeOwnCost += monthlyOwn * 12;
        homeValue *= (1 + appreciationPct / 100);

        const equity = homeValue - (result.yearlyAmortization[y - 1]?.balance ?? result.loanAmount);

        projection.push({
            year: y,
            cumulativeRentCost: round2(cumulativeRentCost),
            cumulativeOwnCost: round2(cumulativeOwnCost),
            homeValue: round2(homeValue),
            equity: round2(equity),
            netOwnCost: round2(cumulativeOwnCost - equity),
        });
    }

    // Find breakeven year (net own cost < cumulative rent cost)
    const breakevenYear = projection.find(p => p.netOwnCost <= p.cumulativeRentCost)?.year ?? null;

    return { projection, breakevenYear };
}

function round2(n) {
    return Math.round(n * 100) / 100;
}

module.exports = { calcPrincipalAndInterest, calcAmortization, calcDTI, calcProperty, calcRentVsOwn };

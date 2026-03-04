import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PaymentCalculator({ loadedProperty, onClearLoaded }) {
    const [formData, setFormData] = useState({
        price: 580000,
        downPct: 20,
        rate: 6.2,
        hoa: 500,
        insurance: 100,
        taxAnnual: 10668,
        loanTermYears: 30,
        income: 190000,
        otherDebt: 0
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [extData, setExtData] = useState({ image: null, url: null });

    useEffect(() => {
        if (loadedProperty) {
            setFormData({
                price: loadedProperty.price || 0,
                downPct: loadedProperty.downPct || 20,
                rate: loadedProperty.rate || 6.2,
                hoa: loadedProperty.hoa || 0,
                insurance: loadedProperty.insurance || 100,
                taxAnnual: loadedProperty.taxAnnual || 0,
                loanTermYears: loadedProperty.loanTermYears || 30,
                income: loadedProperty.income || 190000,
                otherDebt: loadedProperty.otherDebt || 0
            });
            setExtData({
                image: loadedProperty.image || null,
                url: loadedProperty.url || null
            });
            onClearLoaded(); // Clear so it doesn't overwrite if user types
            setResult(null); // Clear old results
        }
    }, [loadedProperty, onClearLoaded]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    };

    const handleCalculate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('http://localhost:3001/api/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });
            if (!res.ok) throw new Error('Failed to calculate');
            const data = await res.json();
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!result) return;
        try {
            const res = await fetch('http://localhost:3001/api/properties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, label: `Property ($${formData.price})`, image: extData.image, url: extData.url }),
            });
            if (!res.ok) throw new Error('Failed to save property scenario');
            alert('Saved successfully!');
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="calculator-container">
            <div className="grid-2">
                <div className="glass-panel">
                    <h2 className="text-2xl mb-4">Property Inputs</h2>
                    <form onSubmit={handleCalculate}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Property Price ($)</label>
                                <input type="number" className="form-control" name="price" value={formData.price} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Down Payment (%)</label>
                                <input type="number" step="0.1" className="form-control" name="downPct" value={formData.downPct} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Interest Rate (%)</label>
                                <input type="number" step="0.01" className="form-control" name="rate" value={formData.rate} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Loan Term (Years)</label>
                                <select className="form-control" name="loanTermYears" value={formData.loanTermYears} onChange={handleChange}>
                                    <option value={15}>15 Years</option>
                                    <option value={20}>20 Years</option>
                                    <option value={30}>30 Years</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Annual Property Tax ($)</label>
                                <input type="number" className="form-control" name="taxAnnual" value={formData.taxAnnual} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Monthly HOA ($)</label>
                                <input type="number" className="form-control" name="hoa" value={formData.hoa} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Monthly Insurance ($)</label>
                                <input type="number" className="form-control" name="insurance" value={formData.insurance} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Annual Gross Income ($)</label>
                                <input type="number" className="form-control" name="income" value={formData.income} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Other Monthly Debt ($)</label>
                            <input type="number" className="form-control" name="otherDebt" value={formData.otherDebt} onChange={handleChange} />
                        </div>
                        <button type="submit" className="btn" disabled={loading}>
                            {loading ? 'Calculating...' : 'Calculate Payment'}
                        </button>
                    </form>
                    {error && <p className="text-danger mt-4">{error}</p>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {(extData.image || extData.url) && (
                        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                            {extData.image && (
                                <img src={extData.image} alt="Listing Thumbnail" style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                            )}
                            {extData.url && (
                                <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center' }}>
                                    <a href={extData.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold text-lg">
                                        View Listing ↗
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                    {result ? (
                        <div className="glass-panel result-panel">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl">Payment Breakdown</h2>
                                <button onClick={handleSave} className="btn" style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--secondary)' }}>
                                    Save Scenario
                                </button>
                            </div>

                            <div className="payment-summary text-center mb-4 p-4" style={{ background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius)' }}>
                                <p className="text-muted mb-2">Total Monthly Payment</p>
                                <p className="text-4xl text-success font-bold">${result.monthlyBreakdown.total.toLocaleString()}</p>
                                <p className="text-muted mt-2">Loan Amount: ${result.loanAmount.toLocaleString()} ({result.downPct}% down)</p>
                            </div>

                            <div className="breakdown-list mb-4">
                                <div className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                    <span className="text-muted">Principal & Interest</span>
                                    <span className="font-bold">${result.monthlyBreakdown.principalAndInterest.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                    <span className="text-muted">Property Tax</span>
                                    <span className="font-bold">${result.monthlyBreakdown.tax.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                    <span className="text-muted">HOA Fees</span>
                                    <span className="font-bold">${result.monthlyBreakdown.hoa.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                    <span className="text-muted">Home Insurance</span>
                                    <span className="font-bold">${result.monthlyBreakdown.insurance.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="dti-section mb-4">
                                <h3 className="text-xl mb-2">Debt-to-Income (DTI) Ratio</h3>
                                <div className="grid-2">
                                    <div className={`p-3 rounded text-center bg-opacity-20 ${result.dti.frontBand === 'excellent' ? 'bg-success' : result.dti.frontBand === 'high-risk' ? 'bg-danger' : 'bg-warning'}`}>
                                        <p className="text-muted font-bold text-sm">Front-End (Housing)</p>
                                        <p className="text-2xl">{result.dti.frontEnd}%</p>
                                        <p className="text-xs uppercase">{result.dti.frontBand}</p>
                                    </div>
                                    <div className={`p-3 rounded text-center bg-opacity-20 ${result.dti.backBand === 'excellent' ? 'bg-success' : result.dti.backBand === 'high-risk' ? 'bg-danger' : 'bg-warning'}`}>
                                        <p className="text-muted font-bold text-sm">Back-End (Total Debt)</p>
                                        <p className="text-2xl">{result.dti.backEnd}%</p>
                                        <p className="text-xs uppercase">{result.dti.backBand}</p>
                                    </div>
                                </div>
                            </div>

                            {result.yearlyAmortization && (
                                <div className="amortization-chart mt-4" style={{ height: '200px' }}>
                                    <h3 className="text-sm text-muted mb-2 text-center">Amortization (Balance over time)</h3>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={result.yearlyAmortization}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                            <XAxis dataKey="year" stroke="var(--text-muted)" />
                                            <YAxis stroke="var(--text-muted)" tickFormatter={(val) => `$${val / 1000}k`} />
                                            <Tooltip contentStyle={{ background: 'var(--bg-dark)', border: '1px solid var(--border)' }} />
                                            <Area type="monotone" dataKey="balance" stroke="var(--primary)" fill="var(--primary-glow)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="glass-panel flex items-center justify-center flex-col text-center" style={{ flex: 1, minHeight: '300px' }}>
                            <div className="text-4xl mb-4 opacity-50">🏠</div>
                            <h3 className="text-xl text-muted">Enter property details and calculate to see the full breakdown and DTI impact.</h3>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

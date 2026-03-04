import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function RentVsOwn() {
    const [formData, setFormData] = useState({
        price: 580000,
        downPct: 20,
        rate: 6.2,
        hoa: 500,
        insurance: 100,
        taxAnnual: 10668,
        loanTermYears: 30,
        currentRent: 3500,
        rentEscalationPct: 3,
        appreciationPct: 3,
        holdingYears: 15
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    };

    const handleCalculate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/api/rent-vs-own', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            setResult(data);
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rent-vs-own-container">
            <div className="grid-2">
                <div className="glass-panel">
                    <h2 className="text-2xl mb-4">Rent vs Own Assumpions</h2>
                    <form onSubmit={handleCalculate} className="grid-2">
                        <div className="form-group">
                            <label>Property Price ($)</label>
                            <input type="number" className="form-control" name="price" value={formData.price} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Current Rent ($)</label>
                            <input type="number" className="form-control" name="currentRent" value={formData.currentRent} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Down Payment (%)</label>
                            <input type="number" step="0.1" className="form-control" name="downPct" value={formData.downPct} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Interest Rate (%)</label>
                            <input type="number" step="0.01" className="form-control" name="rate" value={formData.rate} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Annual Property Tax ($)</label>
                            <input type="number" className="form-control" name="taxAnnual" value={formData.taxAnnual} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label>Monthly HOA ($)</label>
                            <input type="number" className="form-control" name="hoa" value={formData.hoa} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label>Rent Increase / Year (%)</label>
                            <input type="number" step="0.1" className="form-control" name="rentEscalationPct" value={formData.rentEscalationPct} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label>Home Appreciation / Yr (%)</label>
                            <input type="number" step="0.1" className="form-control" name="appreciationPct" value={formData.appreciationPct} onChange={handleChange} />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Analysis Horizon (Years)</label>
                            <input type="number" className="form-control" name="holdingYears" value={formData.holdingYears} onChange={handleChange} />
                        </div>
                        <button type="submit" className="btn" style={{ gridColumn: '1 / -1' }} disabled={loading}>
                            {loading ? 'Projecting...' : 'Compare Rent vs Own'}
                        </button>
                    </form>
                </div>

                <div className="glass-panel">
                    <h2 className="text-2xl mb-4">Financial Projection</h2>
                    {result ? (
                        <div className="results-wrapper">
                            <div className="mb-6 text-center">
                                <h3 className="text-xl">
                                    Breakeven Point:
                                    <span className={result.breakevenYear ? "text-success font-bold ml-2" : "text-danger font-bold ml-2"}>
                                        {result.breakevenYear ? `Year ${result.breakevenYear}` : 'Never'}
                                    </span>
                                </h3>
                                <p className="text-sm text-muted">
                                    Year when Net Cost of Owning dips below Cumulative Cost of Renting.
                                </p>
                            </div>

                            <div style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={result.projection}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                        <XAxis dataKey="year" stroke="var(--text-muted)" />
                                        <YAxis stroke="var(--text-muted)" tickFormatter={(val) => `$${val / 1000}k`} />
                                        <Tooltip
                                            contentStyle={{ background: 'var(--bg-dark)', border: '1px solid var(--border)' }}
                                            formatter={(value) => [`$${value.toLocaleString()}`, undefined]}
                                        />
                                        <Legend />
                                        <Line type="monotone" dataKey="cumulativeRentCost" name="Cost to Rent" stroke="var(--danger)" strokeWidth={3} dot={false} />
                                        <Line type="monotone" dataKey="netOwnCost" name="Net Cost to Own (incl equity)" stroke="var(--success)" strokeWidth={3} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-4 p-4 text-sm" style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius)' }}>
                                <p className="mb-2"><strong>At Year {formData.holdingYears}:</strong></p>
                                <p className="text-danger">Money burned on rent: <strong>${result.projection[result.projection.length - 1].cumulativeRentCost.toLocaleString()}</strong></p>
                                <p className="text-success mt-1">Value of home equity: <strong>${result.projection[result.projection.length - 1].equity.toLocaleString()}</strong></p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center flex-col text-center" style={{ height: '100%', minHeight: '300px' }}>
                            <div className="text-4xl mb-4 opacity-50">📈</div>
                            <h3 className="text-xl text-muted">Run the projection to see over what time horizon buying becomes more favorable than renting.</h3>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

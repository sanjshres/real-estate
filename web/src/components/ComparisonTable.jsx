import { useEffect, useState } from 'react';

export default function ComparisonTable() {
    const [savedProperties, setSavedProperties] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [comparisonData, setComparisonData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetch('http://localhost:3001/api/properties')
            .then(res => res.json())
            .then(data => setSavedProperties(data))
            .catch(console.error);
    }, []);

    const handleCompare = async () => {
        if (selectedIds.length < 2) return alert('Select at least 2 properties to compare.');

        setLoading(true);
        const propertiesToCompare = savedProperties.filter(p => selectedIds.includes(p.id));

        try {
            const res = await fetch('http://localhost:3001/api/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ properties: propertiesToCompare }),
            });
            const data = await res.json();
            setComparisonData(data);
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(x => x !== id));
        } else {
            if (selectedIds.length >= 4) return alert('Max 4 properties can be compared at once.');
            setSelectedIds([...selectedIds, id]);
        }
    };

    return (
        <div className="comparison-container glass-panel">
            <div className="mb-6">
                <h3 className="text-xl mb-4">Select properties to compare (2-4):</h3>
                {savedProperties.length === 0 ? (
                    <p className="text-muted">No saved properties to compare.</p>
                ) : (
                    <div className="flex gap-4 flex-wrap mb-4">
                        {savedProperties.map(p => (
                            <label
                                key={p.id}
                                className={`p-3 border rounded cursor-pointer transition ${selectedIds.includes(p.id) ? 'border-primary bg-primary bg-opacity-10' : 'border-border'}`}
                                style={{ borderColor: selectedIds.includes(p.id) ? 'var(--primary)' : 'var(--border)' }}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedIds.includes(p.id)}
                                    onChange={() => toggleSelect(p.id)}
                                    className="mr-2"
                                />
                                {p.label || `Prop $${p.price}`}
                            </label>
                        ))}
                    </div>
                )}
                <button
                    onClick={handleCompare}
                    className="btn"
                    disabled={loading || selectedIds.length < 2}
                    style={{ width: 'auto' }}
                >
                    {loading ? 'Comparing...' : 'Run Comparison'}
                </button>
            </div>

            {comparisonData && (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '2rem' }}>
                        <thead>
                            <tr>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>Metric</th>
                                {comparisonData.map((col, i) => (
                                    <th key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
                                        <div className="text-lg text-primary">{col.label}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>Price</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>${col.price.toLocaleString()}</td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>Down Payment</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
                                        ${col.downAmount.toLocaleString()} ({col.downPct}%)
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>Interest Rate</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>{col.rate}%</td>
                                ))}
                            </tr>
                            <tr style={{ background: 'rgba(59, 130, 246, 0.05)' }}>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>Monthly Total</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center', fontSize: '1.25rem', color: 'var(--success)', fontWeight: 'bold' }}>
                                        ${col.monthlyBreakdown.total.toLocaleString()}
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>Principal & Interest</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>${col.monthlyBreakdown.principalAndInterest.toLocaleString()}</td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>Front-End DTI</td>
                                {comparisonData.map((col, i) => (
                                    <td key={i} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
                                        <span className={col.dti.frontBand === 'excellent' ? 'text-success' : col.dti.frontBand === 'high-risk' ? 'text-danger' : 'text-warning'}>
                                            {col.dti.frontEnd}%
                                        </span>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

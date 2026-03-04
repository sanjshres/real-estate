import { useEffect, useState } from 'react';

export default function SavedProperties({ onLoadProperty }) {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProperties = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/properties');
            const data = await res.json();
            setProperties(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

    const handleDelete = async (id) => {
        if (!confirm('Delete this scenario?')) return;
        try {
            await fetch(`http://localhost:3001/api/properties/${id}`, { method: 'DELETE' });
            fetchProperties();
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div className="text-center p-8">Loading properties...</div>;

    return (
        <div className="saved-properties">
            {properties.length === 0 ? (
                <div className="glass-panel text-center p-8">
                    <p className="text-muted text-xl">No properties saved yet.</p>
                    <p className="mt-2 text-sm text-muted">Use the calculator or chrome extension to save properties.</p>
                </div>
            ) : (
                <div className="grid-3">
                    {properties.map((p) => (
                        <div key={p.id} className="glass-panel" style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                            <button
                                onClick={() => handleDelete(p.id)}
                                className="btn btn-danger"
                                style={{ position: 'absolute', top: '10px', right: '10px', width: 'auto', padding: '0.2rem 0.5rem', background: 'var(--danger)', zIndex: 10 }}>
                                X
                            </button>
                            {p.image && (
                                <div style={{ margin: '-1.5rem -1.5rem 1rem -1.5rem', borderRadius: 'var(--radius) var(--radius) 0 0', overflow: 'hidden', height: '140px' }}>
                                    <img src={p.image} alt={p.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                            )}
                            <h3 className="text-xl font-bold mb-2">{p.label || `Property ($${p.price})`}</h3>

                            <div className="flex justify-between items-center mb-4">
                                <p className="text-muted text-sm">Saved: {new Date(p.savedAt).toLocaleDateString()}</p>
                                {p.url && (
                                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                                        View Listing ↗
                                    </a>
                                )}
                            </div>

                            <div className="mb-2">
                                <span className="text-muted">Price: </span>
                                <span className="font-bold">${p.price?.toLocaleString()}</span>
                            </div>
                            <div className="mb-2">
                                <span className="text-muted">Down: </span>
                                <span className="font-bold">{p.downPct}%</span>
                            </div>
                            <div className="mb-2">
                                <span className="text-muted">Rate: </span>
                                <span className="font-bold">{p.rate}%</span>
                            </div>

                            <div className="mt-auto pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                                <button onClick={() => onLoadProperty && onLoadProperty(p)} className="text-primary hover:underline font-bold text-sm" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                    Load into Calculator
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

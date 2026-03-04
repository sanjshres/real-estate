import { useState } from 'react'
import PaymentCalculator from './components/PaymentCalculator'
import ComparisonTable from './components/ComparisonTable'
import RentVsOwn from './components/RentVsOwn'
import SavedProperties from './components/SavedProperties'

function App() {
    const [activeTab, setActiveTab] = useState('calculator');
    const [loadedProperty, setLoadedProperty] = useState(null);

    const handleLoadProperty = (property) => {
        setLoadedProperty(property);
        setActiveTab('calculator');
    };

    return (
        <div className="app-container">
            <header>
                <h1>Property Finance Analyzer</h1>
                <p>Real-world numbers for real estate decisions</p>
            </header>

            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'calculator' ? 'active' : ''}`}
                    onClick={() => setActiveTab('calculator')}
                >
                    🏠 Calculator
                </button>
                <button
                    className={`tab-btn ${activeTab === 'compare' ? 'active' : ''}`}
                    onClick={() => setActiveTab('compare')}
                >
                    ⚖️ Compare
                </button>
                <button
                    className={`tab-btn ${activeTab === 'rentvsown' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rentvsown')}
                >
                    📊 Rent vs Own
                </button>
                <button
                    className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
                    onClick={() => setActiveTab('saved')}
                >
                    💾 Saved Scenarios
                </button>
            </div>

            <main>
                {activeTab === 'calculator' && (
                    <PaymentCalculator
                        loadedProperty={loadedProperty}
                        onClearLoaded={() => setLoadedProperty(null)}
                    />
                )}

                {activeTab === 'compare' && (
                    <ComparisonTable />
                )}

                {activeTab === 'rentvsown' && (
                    <RentVsOwn />
                )}

                {activeTab === 'saved' && (
                    <SavedProperties onLoadProperty={handleLoadProperty} />
                )}
            </main>
        </div>
    )
}

export default App

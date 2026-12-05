import React, { useState } from 'react';
import { useObservatory, getAdminKey, setAdminKey } from '../../data/analytics/useObservatory';
import { ObservatoryHeader } from './analytics/ObservatoryHeader';
import { AnalyticsKpis } from './analytics/AnalyticsKpis';
import { QueryActivity } from './analytics/QueryActivity';
import { SessionInspector } from './analytics/SessionInspector';

export const AnalyticsPage: React.FC = () => {
    const [keyVersion, setKeyVersion] = useState(0);
    const { overview, sessions, geography, acquisition, loading, error, needsKey } = useObservatory(keyVersion);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [keyInput, setKeyInput] = useState(getAdminKey());

    const saveKey = (e: React.FormEvent) => {
        e.preventDefault();
        setAdminKey(keyInput);
        setKeyVersion((v) => v + 1);
    };

    const handleClose = () => {
        if (window.location.search.includes('view=analytics')) {
            window.location.href = window.location.pathname;
        } else {
            window.location.href = '/';
        }
    };

    return (
        <div className="lv-page-wrapper">
            <div className="lv-page-inner">
                <ObservatoryHeader onClose={handleClose} />
                
                {needsKey ? (
                    <form className="lv-error" onSubmit={saveKey}>
                        <p>This dashboard is private. Enter your telemetry key (TWIN_ADMIN_KEY on the server); it is kept only in this browser.</p>
                        <input
                            type="password"
                            value={keyInput}
                            onChange={(e) => setKeyInput(e.target.value)}
                            placeholder="Telemetry key"
                            autoComplete="off"
                            style={{ padding: '6px 10px', marginRight: 8, minWidth: 260 }}
                        />
                        <button type="submit" style={{ padding: '6px 12px' }}>Open dashboard</button>
                        {getAdminKey() && <p style={{ marginTop: 8 }}>{error}</p>}
                    </form>
                ) : loading && !overview ? (
                    <div className="lv-loading">Loading telemetry...</div>
                ) : overview && sessions ? (
                    <div className="lv-content-flow">
                        <AnalyticsKpis 
                            overview={overview}
                            geography={geography}
                            acquisition={acquisition}
                        />
                        
                        <QueryActivity sessions={sessions} onRowClick={setSelectedSessionId} />

                        {selectedSessionId && (
                            <SessionInspector 
                               sessionId={selectedSessionId} 
                               onClose={() => setSelectedSessionId(null)} 
                            />
                        )}
                        
                        <div className="lv-footer-strip">
                            <span>TWIN/INTEL</span> PRIVATE OWNER DASHBOARD
                            <span className="lv-pull-right">LIVE DATA · NEVER SHARED</span>
                        </div>
                    </div>
                ) : (
                    <div className="lv-error">{error || 'Unable to load data.'}</div>
                )}
            </div>
        </div>
    );
};

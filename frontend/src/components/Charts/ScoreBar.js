import React from 'react';

/** Animated score bar for individual metric display */
export default function ScoreBar({ label, value = 0, color = 'var(--primary-light)' }) {
    const pct = Math.round(value * 100);
    return (
        <div className="score-bar">
            <div className="score-bar__header">
                <span>{label}</span>
                <span style={{ color, fontWeight: 700 }}>{pct}%</span>
            </div>
            <div className="score-bar__track">
                <div
                    className="score-bar__fill"
                    style={{ width: `${pct}%`, background: `linear-gradient(90deg, var(--primary-dark), ${color})` }}
                />
            </div>
        </div>
    );
}

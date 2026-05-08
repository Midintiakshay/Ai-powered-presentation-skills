import React from 'react';

/**
 * Real-time feedback tips panel.
 * Props:
 *   tips — array of coaching tip strings
 */
export default function FeedbackPanel({ tips = [] }) {
    if (!tips.length) {
        return (
            <div className="feedback-panel">
                <div className="feedback-tip" style={{ opacity: .5 }}>
                    💡 Start your session to receive live coaching tips…
                </div>
            </div>
        );
    }
    return (
        <div className="feedback-panel">
            {tips.map((tip, i) => (
                <div className="feedback-tip" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
                    {tip}
                </div>
            ))}
        </div>
    );
}

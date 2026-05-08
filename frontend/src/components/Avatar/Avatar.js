import React, { useEffect, useState } from 'react';

const FACES = {
    amazing: { emoji: '🤩', label: 'Amazing!', ring: 'ring-great' },
    great: { emoji: '😄', label: 'Great job!', ring: 'ring-great' },
    good: { emoji: '🙂', label: 'Good work!', ring: 'ring-good' },
    okay: { emoji: '😐', label: 'Keep going!', ring: 'ring-okay' },
    low: { emoji: '🤔', label: 'You can do it!', ring: 'ring-low' },
};

function getState(score) {
    if (score >= 0.88) return 'amazing';
    if (score >= 0.72) return 'great';
    if (score >= 0.57) return 'good';
    if (score >= 0.40) return 'okay';
    return 'low';
}

/**
 * Animated AI Avatar Coach
 * Props:
 *   score      — overall confidence score 0-1
 *   message    — override message string (optional)
 *   size       — 'sm' | 'md' (default 'md')
 */
export default function Avatar({ score = 0.7, message, size = 'md' }) {
    const [state, setState] = useState('good');
    const [anim, setAnim] = useState('');

    useEffect(() => {
        const next = getState(score);
        if (next !== state) {
            setAnim(next === 'amazing' ? 'amazing' : 'happy');
            setTimeout(() => setAnim(''), 600);
        }
        setState(next);
    }, [score]); // eslint-disable-line

    const face = FACES[state];
    const dim = size === 'sm' ? 90 : 140;
    const fontSize = size === 'sm' ? '2.2rem' : '3.5rem';

    return (
        <div className="avatar-wrap">
            <div
                className={`avatar-body ${anim}`}
                style={{
                    width: dim, height: dim,
                    background: `radial-gradient(circle at 40% 35%, rgba(124,58,237,.35), rgba(59,130,246,.25))`,
                    boxShadow: '0 8px 32px rgba(124,58,237,.25)',
                }}
            >
                <div className={`avatar-ring ${face.ring}`} />
                <span className="avatar-face" style={{ fontSize }}>{face.emoji}</span>
            </div>
            <div className="avatar-message">
                {message || face.label}
            </div>
        </div>
    );
}

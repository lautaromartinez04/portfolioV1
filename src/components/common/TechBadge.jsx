import React, { useState } from 'react';
import { skillsData } from '../../data/skillsData';

export const TechBadge = ({ tech }) => {
    const [isHovered, setIsHovered] = useState(false);

    // Lookup skill data
    const skill = skillsData.find(s => s.name.toLowerCase() === tech.toLowerCase());

    // Default fallback if skill not found
    const color = skill ? skill.color : '#cbd5e1';
    const Icon = skill ? skill.icon : null;

    // Determine readable text color for "Filled" state
    // If background is bright, text should be black. If dark, white.
    const isBright = ['#61DAFB', '#F7DF1E', '#E34F26', '#FFB13B', '#FF6384', '#009688', '#646CFF', '#3178C6'].includes(color);
    const contrastTextColor = isBright ? '#000' : '#fff';

    // State 1: Default (Outline-ish)
    // Border: Color
    // Text: Color
    // Background: Color (very low opacity, e.g., 10%)
    const defaultStyle = {
        borderColor: color,
        color: color,
        backgroundColor: `${color}1a`, // 10% opacity hex (~1a)
        boxShadow: `0 0 5px ${color}20`
    };

    // State 2: Hover (Filled)
    // Border: Color
    // Text: Contrast (White/Black)
    // Background: Color (100%)
    const hoverStyle = {
        borderColor: color,
        color: contrastTextColor,
        backgroundColor: color,
        boxShadow: `0 0 15px ${color}60`, // Stronger glow
        transform: 'translateY(-2px)'
    };

    const currentStyle = isHovered ? hoverStyle : defaultStyle;

    const baseStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.5rem 1rem',
        borderRadius: '50px',
        borderWidth: '1px',
        borderStyle: 'solid',
        fontSize: '0.9rem',
        fontWeight: '600',
        transition: 'all 0.3s ease',
        cursor: 'default',
        ...currentStyle
    };

    return (
        <span
            className="tech-badge"
            style={baseStyle}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Render icon if valid */}
            {React.isValidElement(Icon) && (
                <span style={{ fontSize: '1.1em', display: 'flex' }}>
                    {Icon}
                </span>
            )}
            {tech}
        </span>
    );
};

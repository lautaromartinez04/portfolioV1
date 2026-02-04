import React from 'react';
// Íconos de tecnologías
import { FaHtml5, FaCss3Alt, FaJs, FaReact, FaGitAlt, FaPython, FaPhp } from 'react-icons/fa';
import {
    SiMongodb,
    SiNodedotjs,
    SiMysql,
    SiBootstrap,
    SiJquery,
    SiFastapi,
    SiTypescript,
    SiArduino,
    SiChartdotjs,
    SiJson,
    SiSocketdotio,
    SiElectron,
    SiVite,
    SiTailwindcss
} from 'react-icons/si';

export const skillsData = [
    { id: 'html', icon: <FaHtml5 />, color: '#E34F26', name: 'HTML', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'react', icon: <FaReact />, color: '#61DAFB', name: 'React', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'css', icon: <FaCss3Alt />, color: '#1572B6', name: 'CSS', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'js', icon: <FaJs />, color: '#F7DF1E', name: 'JavaScript', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'ts', icon: <SiTypescript />, color: '#3178C6', name: 'TypeScript', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'php', icon: <FaPhp />, color: '#777BB4', name: 'PHP', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'git', icon: <FaGitAlt />, color: '#F05032', name: 'Git', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'mysql', icon: <SiMysql />, color: '#4479A1', name: 'MySQL', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'python', icon: <FaPython />, color: '#3776AB', name: 'Python', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'mongodb', icon: <SiMongodb />, color: '#47A248', name: 'MongoDB', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'node', icon: <SiNodedotjs />, color: '#339933', name: 'Node.js', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'bootstrap', icon: <SiBootstrap />, color: '#7952B3', name: 'Bootstrap', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'tailwind', icon: <SiTailwindcss />, color: '#38B2AC', name: 'Tailwind CSS', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'jquery', icon: <SiJquery />, color: '#0769AD', name: 'jQuery', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'chartjs', icon: <SiChartdotjs />, color: '#FF6384', name: 'Chart.js', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'arduino', icon: <SiArduino />, color: '#00979D', name: 'Arduino', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'json', icon: <SiJson />, color: '#FFB13B', name: 'JSON', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'socket', icon: <SiSocketdotio />, color: '#010101', name: 'Socket.io', background: 'rgba(255, 255, 255, 0.8)' },
    { id: 'fastapi', icon: <SiFastapi />, color: '#009688', name: 'FastAPI', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'electron', icon: <SiElectron />, color: '#47848F', name: 'Electron', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'vite', icon: <SiVite />, color: '#646CFF', name: 'Vite', background: 'rgba(0, 0, 0, 0.8)' },
    { id: 'express', icon: <SiNodedotjs />, color: '#000000', name: 'Express', background: 'rgba(255, 255, 255, 0.8)' } // Mocking express with Node icon for now or standard text
];

export const getSkillColor = (skillName) => {
    const skill = skillsData.find(s => s.name.toLowerCase() === skillName.toLowerCase());
    return skill ? skill.color : '#6c757d'; // Default grey
};

export const getSkillBackground = (skillName) => {
    const skill = skillsData.find(s => s.name.toLowerCase() === skillName.toLowerCase());
    return skill ? skill.background : 'rgba(255,255,255,0.1)';
};

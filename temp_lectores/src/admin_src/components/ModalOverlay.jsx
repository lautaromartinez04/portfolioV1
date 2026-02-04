import React from 'react';
import './ModalOverlay.css'; // We'll create this to ensure styles work

const ModalOverlay = ({ children, onClose }) => (
    <div onClick={onClose} className="modal-overlay">
        <div onClick={e => e.stopPropagation()} className="modal-content">
            {children}
        </div>
    </div>
);

export default ModalOverlay;

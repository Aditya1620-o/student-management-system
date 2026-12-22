import React, { useEffect, useRef } from 'react';

// Simple "Are you sure?" popup shown inside the app.
// Closes on Cancel, the Escape key, or a click outside the box.
const ConfirmDialog = ({ title, children, confirmLabel, onConfirm, onCancel }) => {
  const cancelRef = useRef(null);

  // Focus Cancel when the popup opens, so Enter never deletes by accident.
  useEffect(() => {
    cancelRef.current.focus();
  }, []);

  // Close with the Escape key.
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      {/* stopPropagation: clicks inside the box should not close it */}
      <div className="modal card" role="dialog" aria-modal="true" aria-labelledby="dialog-title"
        onClick={(e) => e.stopPropagation()}>
        <h2 id="dialog-title">{title}</h2>
        <p>{children}</p>
        <div className="modal-actions">
          <button ref={cancelRef} className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;

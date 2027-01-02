
import { useState } from "react";
import { AlertTriangle, X, Trash2 } from "lucide-react";

const ConfirmModal = ({ title, message, onClose, onConfirm }) => {
  const [closing, setClosing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (closing || loading) return;
    setClosing(true);
    setTimeout(onClose, 220);
  };

  const handleConfirm = async () => {
    setLoading(true);

    try {
      await onConfirm();
      setClosing(true);
      setTimeout(onClose, 220);
    } catch {
      setLoading(false);
    }
  };

  return (
    <div
      className={`modal-overlay ${closing ? "closing" : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={`reading-modal confirm-modal ${closing ? "closing" : ""}`}>
        <button
          type="button"
          className="close-button confirm-close"
          onClick={handleClose}
          aria-label="Close confirmation"
        >
          <X size={20} />
        </button>

        <div className="confirm-icon">
          <AlertTriangle size={27} />
        </div>

        <h2>{title || "Delete reading?"}</h2>
        <p className="confirm-message">
          {message || "Are you sure you want to delete this glucose reading? This action cannot be undone."}
        </p>

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="delete-confirm-button"
            onClick={handleConfirm}
            disabled={loading}
          >
            <Trash2 size={17} />
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

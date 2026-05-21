"use client";

import { Loader2 } from "@/lib/icons";

export function WidgetDeleteModal({
  open,
  widgetName,
  deleting,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  widgetName: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="dash-modal-root">
      <div
        className="dash-modal-backdrop"
        onClick={() => !deleting && onCancel()}
        aria-hidden
      />
      <div className="dash-modal dash-modal-sm" role="alertdialog">
        <div className="dash-modal-header">
          <div>
            <h2>Delete {widgetName}?</h2>
            <p>
              All conversations and knowledge documents will be removed. This
              cannot be undone.
            </p>
          </div>
        </div>
        <div className="dash-modal-footer-row">
          <button
            type="button"
            className="dash-outline-btn"
            disabled={deleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="dash-btn-danger"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? <Loader2 size={16} className="dash-spin" /> : null}
            Delete widget
          </button>
        </div>
      </div>
    </div>
  );
}

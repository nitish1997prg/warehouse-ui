
interface BaseProps {
  title: string;
  message: string;
}

interface ConfirmProps extends BaseProps {
  type: "confirm";
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

interface SuccessProps extends BaseProps {
  type: "success";
  onClose: () => void;
}

interface ErrorProps extends BaseProps {
  type: "error";
  busy?: boolean;
  onRetry: () => void;
  onCancel: () => void;
}

type UserActionDialogProps =
  | ConfirmProps
  | SuccessProps
  | ErrorProps;


export default function UserActionDialog(
  props: UserActionDialogProps
) {

  const icon =
    props.type === "success"
      ? "✓"
      : props.type === "error"
        ? "×"
        : "?";


  return (

    <div className="modal-backdrop">

      <section
        className={`feedback-dialog ${props.type}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-dialog-title"
        aria-describedby="feedback-dialog-message"
      >

        {/* Status icon */}

        <div
          className={`feedback-dialog-icon ${props.type}`}
          aria-hidden="true"
        >
          {icon}
        </div>


        {/* Message */}

        <h2 id="feedback-dialog-title">
          {props.title}
        </h2>

        <p id="feedback-dialog-message">
          {props.message}
        </p>


        {/* Confirmation buttons */}

        {props.type === "confirm" && (

          <div className="feedback-dialog-actions">

            <button
              type="button"
              className="secondary-button"
              onClick={props.onCancel}
              disabled={props.busy}
            >
              Cancel
            </button>

            <button
              type="button"
              className={
                props.confirmLabel.toLowerCase().includes("deactivate")
                  ? "danger-button"
                  : "primary-button"
              }
              onClick={props.onConfirm}
              disabled={props.busy}
            >
              {props.busy
                ? "Processing..."
                : props.confirmLabel}
            </button>

          </div>

        )}


        {/* Success button */}

        {props.type === "success" && (

          <div className="feedback-dialog-actions">

            <button
              type="button"
              className="primary-button"
              onClick={props.onClose}
            >
              Close
            </button>

          </div>

        )}


        {/* Error buttons */}

        {props.type === "error" && (

          <div className="feedback-dialog-actions">

            <button
              type="button"
              className="secondary-button"
              onClick={props.onCancel}
              disabled={props.busy}
            >
              Cancel
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={props.onRetry}
              disabled={props.busy}
            >
              {props.busy ? "Retrying..." : "Retry"}
            </button>

          </div>

        )}

      </section>

    </div>

  );

}

import ScrollTarget from "./ScrollTarget";
import { useEffect, useState } from "react";
import {
  MessageSquarePlus,
  Send,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  Info,
} from "lucide-react";

import styles from "../modules/GrievanceUpdateForm.module.css";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Rejected" },
];

function GrievanceUpdateForm({
  grievance,
  handleGrievanceUpdate,
  isSubmitting = false,
  isSubmitted = false,
  error = null,
}) {
  const [formData, setFormData] = useState({
    new_status: "",
    message: "",
  });

  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setFormData({
      new_status: grievance?.status ?? "",
      message: "",
    });
    setValidationError("");
  }, [grievance?.id, grievance?.status]);

  useEffect(() => {
    if (isSubmitted) {
      setFormData((prev) => ({
        ...prev,
        message: "",
      }));
    }
  }, [isSubmitted]);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    if (!formData.new_status) {
      setValidationError("Please select a status.");
      return;
    }

    if (!formData.message.trim()) {
      setValidationError("Please enter a progress message.");
      return;
    }

    handleGrievanceUpdate(grievance.id, {
      new_status: formData.new_status,
      message: formData.message.trim(),
    });
  }

  function handleReset() {
    setFormData({
      new_status: grievance?.status ?? "",
      message: "",
    });

    setValidationError("");
  }

  function formatStatus(value) {
    return value?.replaceAll("_", " ") ?? "Not available";
  }

  const statusChanged =
    formData.new_status !== grievance?.status;

  if (!grievance) return null;

  return (
    <section className={styles.container}>
      {/* Header */}

      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <MessageSquarePlus size={24} />
        </div>

        <div>
          <h2>Post Grievance Update</h2>
          <p>Record progress and keep residents informed.</p>
        </div>
      </div>

      {/* Status Preview */}

      <div className={styles.statusPreview}>
        <div className={styles.statusItem}>
          <span>Current Status</span>

          <div
            className={`${styles.badge} ${
              styles[grievance.status?.toLowerCase()] ?? ""
            }`}
          >
            {formatStatus(grievance.status)}
          </div>
        </div>

        <ArrowRight size={20} className={styles.arrowIcon} />

        <div className={styles.statusItem}>
          <span>New Status</span>

          <div
            className={`${styles.badge} ${
              styles[formData.new_status.toLowerCase()] ?? ""
            }`}
          >
            {formatStatus(formData.new_status)}
          </div>
        </div>
      </div>

      {/* Information */}

      <div className={styles.infoBox}>
        <Info size={19} />

        <p>
          {statusChanged
            ? "This update will change the grievance status and create a history record."
            : "You can post a progress update without changing the current status."}
        </p>
      </div>

      {/* Form */}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="new_status">
            Grievance Status
            <span className={styles.required}>*</span>
          </label>

          <select
            id="new_status"
            name="new_status"
            value={formData.new_status}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          >
            <option value="">Select status</option>

            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <small>
            Select the current or new status of this grievance.
          </small>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="message">
            Progress Message
            <span className={styles.required}>*</span>
          </label>

          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Describe the action taken, current progress, or reason for changing the grievance status..."
            rows={6}
            maxLength={1000}
            disabled={isSubmitting}
            required
          />

          <div className={styles.textareaFooter}>
            <small>This message will be visible to the resident.</small>

            <span>{formData.message.length}/1000</span>
          </div>
        </div>

        {/* Error */}

        {(validationError || error) && (<ScrollTarget targetKey={validationError || error}>
          <div className={styles.errorMessage} role="alert">
            <AlertCircle size={19} />
            <span>{validationError || error}</span>
          </div></ScrollTarget>
        )}

        {/* Success */}

        {isSubmitted && !error && (<ScrollTarget>
          <div className={styles.successMessage} role="status">
            <CheckCircle2 size={19} />
            <span>Grievance update posted successfully.</span>
          </div></ScrollTarget>
        )}

        {/* Actions */}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.resetButton}
            onClick={handleReset}
            disabled={isSubmitting}
          >
            <RotateCcw size={17} />
            Reset
          </button>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={18} className={styles.spinner} />
                Posting Update...
              </>
            ) : (
              <>
                <Send size={17} />
                Post Update
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

export default GrievanceUpdateForm;
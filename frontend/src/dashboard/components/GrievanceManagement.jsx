import { useEffect, useState } from "react";
import styles from "../modules/GrievanceManagement.module.css";

import {
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-react";

function GrievanceManagement({
  officialUsers = [],
  grievance,
  handleManageGrievance,
  isloading,
  error,
  setError,
 isSubmitted,
 setSubmitting,
 isSubmitting,
 setSubmitStatus

}) {
  const [manageData, setManagingData] = useState({
    priority: "",
    status: "",
    assigned_to_id: "",
  });
  console.log("ManageData", manageData);
  useEffect(() => {
    setManagingData({
      priority: grievance.priority ?? "",
      status: grievance.status ?? "",
      assigned_to_id: grievance.assigned_to?.id ?? "",
    });
  }, [grievance]);

  function handleOnChange(e) {
    const { name, value } = e.target;

    setManagingData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitStatus(false)
    setError("")
   
    const payload = {};

    if (manageData.status !== grievance.status) {
      payload.status = manageData.status;
    }

    if (manageData.priority !== grievance.priority) {
      payload.priority = manageData.priority;
    }

    const selectedUser =
      manageData.assigned_to_id === ""
        ? null
        : Number(manageData.assigned_to_id);

    const currentUser = grievance.assigned_to?.id ?? null;

    if (selectedUser !== currentUser) {
      payload.assigned_to = selectedUser;
    }

    if (Object.keys(payload).length === 0) {
        setError("No Changes selected.")
      return;
    }
    console.log(payload)
     setSubmitting(true)

    handleManageGrievance(grievance.id, payload);
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit}>
      <h2>Grievance Management</h2>
      {isSubmitting && (
  <section
    className={`${styles.feedback} ${styles.loading}`}
    role="status"
  >
    <LoaderCircle size={19} className={styles.spinner} />
    <span>Updating grievance. Please wait...</span>
  </section>
)}

{isSubmitted && (
  <section
    className={`${styles.feedback} ${styles.success}`}
    role="status"
  >
    <CheckCircle2 size={19} />
    <span>Grievance updated successfully!</span>
  </section>
)}

{error && (
  <section
    className={`${styles.feedback} ${styles.error}`}
    role="alert"
  >
    <AlertCircle size={19} />
    <span>{error}</span>
  </section>
)}
      <div>
        
        <label htmlFor="status">Status</label>

        <select
          name="status"
          id="status"
          value={manageData.status}
          onChange={handleOnChange}
          required
        >
          <option value="" disabled>
            Select status
          </option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div>
        <label htmlFor="priority">Priority</label>

        <select
          name="priority"
          id="priority"
          value={manageData.priority}
          onChange={handleOnChange}
          required
        >
          <option value="" disabled>
            Select priority
          </option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      <div>
        <label htmlFor="assign">Assign Official</label>

        <select
          name="assigned_to_id"
          id="assign"
          value={manageData.assigned_to_id}
          onChange={handleOnChange}
        >
          <option value="">Unassigned</option>

          {officialUsers.map((official) => (
            <option key={official.id} value={official.id}>
              {official.full_name}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" disabled={isSubmitting || !grievance.id}>
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}

export default GrievanceManagement;

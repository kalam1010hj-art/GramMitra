import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { AuthContext } from "../../../context/AuthProvider";
import ScrollTarget from "../../components/ScrollTarget";
import GrievanceEditForm from "../../components/GrievanceEditForm";
import GrievanceTimeline from "../../components/GrievanceTimeline";
import GrievanceHeader from "../../components/GrievanceHeader";
import GrievanceInformation from "../../components/GrievanceInformation";
import GrievanceManagement from "../../components/GrievanceManagement";
import ResidentInformation from "../../components/ResidentInformation";
import GrievanceSummary from "../../components/GrievanceSummary";
import GrievanceUpdateForm from "../../components/GrievanceUpdateForm";
import {
    getGrievance,
    patchGrievance,
    postGrievanceUpdate,
    deleteGrievance
} from "../../services/grievanceManagement";


import styles from "../../modules/ManageGrievanceDetails.module.css";

function ManageGrievanceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';

  const [grievance, setGrievance] = useState(null);
  const [officialUsers, setOfficials] = useState([]);

  // Fetching states
  const [isloading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Management form states
  const [error, setError] = useState(null);
  const [isSubmitted, setSubmitStatus] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);

  const [isUpdateSubmitting, setUpdateSubmitting] = useState(false);

const [isUpdateSubmitted, setUpdateSubmitted] = useState(false);

const [updateError, setUpdateError] = useState(null);

function handleGrievanceUpdate(id, data) {
    if (isSubmitting || isUpdateSubmitting || actionBusy) return;
    setUpdateSubmitting(true);
    setUpdateSubmitted(false);
    setUpdateError(null);
    return postGrievanceUpdate(id, data)
      .then(({ data }) => {
        setGrievance(prev => ({
          ...prev,
          status: data.current_status,
          resolved_at: data.resolved_at,
          updates: [data.update, ...(prev.updates ?? [])],
        }));
        setUpdateSubmitted(true);
      })
      .catch(err => setUpdateError(getErrorMessage(err)))
      .finally(() => setUpdateSubmitting(false));
  }

  useEffect(() => {
    fetchGrievanceDetails(id);
  }, [id]);

  // Common error handler
  function getErrorMessage(error) {
    if (error.response) {
      return (
        (typeof error.response.data?.detail === "string" ? error.response.data.detail : Object.values(error.response.data ?? {}).flat().filter(v => typeof v === "string").join(" ")) ||
        `Request failed (${error.response.status})`
      );
    }

    if (error.request) {
      return "Unable to reach the server.";
    }

    return "Something went wrong.";
  }

  // Fetch grievance details
  function fetchGrievanceDetails(id) {
    setLoading(true);
    setFetchError(null);

    getGrievance(id)
      .then((response) => {
        const data = response.data;

        setGrievance(data.grievances);
        setOfficials(data.official_users ?? []);
      })
      .catch((error) => {
        setFetchError(getErrorMessage(error));
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // Manage grievance
  function handleManageGrievance(id, data = {}) {
    if (isUpdateSubmitting || actionBusy) { setSubmitting(false); return; }
    if (Object.keys(data).length === 0) {
      setSubmitting(false);
      return;
    }

    setSubmitting(true);
    setSubmitStatus(false);
    setError(null);

    return patchGrievance(id, data)
      .then((response) => {
        const data = response.data;

        setGrievance(data.grievances);
        setOfficials(data.official_users ?? []);
        setSubmitStatus(true);
      })
      .catch((error) => {
        setError(getErrorMessage(error));
      })
      .finally(() => {
        setSubmitting(false);
      });
  }

  const busy = isSubmitting || isUpdateSubmitting || actionBusy;

  function handleEdit() {
    if (!isAdmin || busy) return;
    setActionError(null);
    setActionSuccess(null);
    setEditing(true);
  }

  function saveEdit(payload) {
    if (!isAdmin || busy) return;
    setActionBusy(true);
    setActionError(null);
    setActionSuccess(null);
    return patchGrievance(id, payload)
      .then(({ data }) => {
      setGrievance(data.grievances);
      setOfficials(data.official_users ?? []);
      setEditing(false);
      setActionSuccess("Complaint details saved.");
      })
      .catch(err => {
      setActionError(getErrorMessage(err));
    })
      .finally(() => {
      setActionBusy(false);
    });
  }

  function handleDelete() {
    if (!isAdmin || busy) return;
    if (!window.confirm("Permanently delete this grievance and all its updates? This cannot be undone.")) return;
    setActionBusy(true);
    setActionError(null);
    setActionSuccess(null);
    return deleteGrievance(id)
      .then(() => {
      navigate("/dashboard/grievances", { replace: true });
      })
      .catch(err => {
      setActionError(getErrorMessage(err));
    })
      .finally(() => {
      setActionBusy(false);
    });
  }

  // Initial loading
  if (isloading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading grievance details...</p>
      </div>
    );
  }

  // Fetch error
  if (fetchError) {
    return (
      <div className={styles.errorContainer}>
        <h2>Unable to load grievance</h2>
        <p>{fetchError}</p>

        <button onClick={() => fetchGrievanceDetails(id)}>
          Try Again
        </button>
      </div>
    );
  }

  // Grievance not available
  if (!grievance) {
    return (
      <div className={styles.errorContainer}>
        <h2>Grievance not found</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <GrievanceHeader
        grievance={grievance}
        isAdmin={isAdmin}
        disabled={busy}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {actionError && <ScrollTarget targetKey={actionError}><p role="alert">{actionError}</p></ScrollTarget>}
      {actionSuccess && <ScrollTarget targetKey={actionSuccess}><p role="status">{actionSuccess}</p></ScrollTarget>}
      {editing && isAdmin && (
        <ScrollTarget targetKey={grievance.id} focus><GrievanceEditForm key={grievance.id} grievance={grievance}
          onSave={saveEdit} onCancel={() => setEditing(false)} busy={busy} /></ScrollTarget>
      )}
      <div className={styles.contentGrid}>
        {/* Main Column */}
        <div className={styles.mainColumn}>

          <GrievanceInformation grievance={grievance} />

          <GrievanceSummary grievance={grievance} />

          <GrievanceUpdateForm
            grievance={grievance}
            handleGrievanceUpdate={handleGrievanceUpdate}
            isSubmitting={busy}
            isSubmitted={isUpdateSubmitted}
            error={updateError}
          />
          <GrievanceTimeline grievance={grievance} />

        </div>

        {/* Side Column */}
        <aside className={styles.sideColumn}>

          {isAdmin && <GrievanceManagement
            officialUsers={officialUsers}
            grievance={grievance}
            handleManageGrievance={handleManageGrievance}
            error={error}
            isloading={isloading}
            isSubmitted={isSubmitted}
            isSubmitting={busy}
            setSubmitting={setSubmitting}
            setSubmitStatus={setSubmitStatus}
            setError={setError}
          />}

          <ResidentInformation grievance={grievance} />

        </aside>
      </div>
    </div>
  );
}

export default ManageGrievanceDetails;
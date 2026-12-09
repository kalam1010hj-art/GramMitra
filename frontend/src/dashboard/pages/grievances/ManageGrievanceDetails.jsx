import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import GrievanceHeader from "../../components/GrievanceHeader";
import GrievanceInformation from "../../components/GrievanceInformation";
import GrievanceManagement from "../../components/GrievanceManagement";
import ResidentInformation from "../../components/ResidentInformation";
import GrievanceSummary from "../../components/GrievanceSummary";
import GrievanceUpdateForm from "../../components/GrievanceUpdateForm";
import {
    getGrievance,
    patchGrievance,
    postGrievanceUpdate
} from "../../services/grievanceManagement";
import {
  getGrievance,
  patchGrievance,
} from "../../services/grievanceManagement";

import styles from "../../modules/ManageGrievanceDetails.module.css";

function ManageGrievanceDetails() {
  const { id } = useParams();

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
  console.log("Grievance ID:", id);
  console.log("Update Data:", data);
}

  useEffect(() => {
    fetchGrievanceDetails(id);
  }, [id]);

  // Common error handler
  function getErrorMessage(error) {
    if (error.response) {
      return (
        error.response.data?.detail ??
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

  function handleEdit() {
    console.log("Edit grievance:", grievance.id);
  }

  function handleDelete() {
    console.log("Delete grievance:", grievance.id);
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
        isAdmin={true}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <div className={styles.contentGrid}>
        {/* Main Column */}
        <div className={styles.mainColumn}>

          <GrievanceInformation grievance={grievance} />

          <GrievanceSummary grievance={grievance} />

          {/* GrievanceUpdateForm - upcoming */}

          <div className={styles.mainColumn}>
  <GrievanceInformation grievance={grievance} />

  <GrievanceSummary grievance={grievance} />

  <GrievanceUpdateForm
    grievance={grievance}
    handleGrievanceUpdate={handleGrievanceUpdate}
    isSubmitting={isUpdateSubmitting}
    isSubmitted={isUpdateSubmitted}
    error={updateError}
  />

  {/* GrievanceTimeline - Upcoming */}
</div>

          {/* GrievanceTimeline - upcoming */}

        </div>

        {/* Side Column */}
        <aside className={styles.sideColumn}>

          <GrievanceManagement
            officialUsers={officialUsers}
            grievance={grievance}
            handleManageGrievance={handleManageGrievance}
            error={error}
            isloading={isloading}
            isSubmitted={isSubmitted}
            isSubmitting={isSubmitting}
            setSubmitting={setSubmitting}
            setSubmitStatus={setSubmitStatus}
            setError={setError}
          />

          <ResidentInformation grievance={grievance} />

        </aside>
      </div>
    </div>
  );
}

export default ManageGrievanceDetails;
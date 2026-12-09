import styles from "../../modules/ManageGrievances.module.css";
import StatCard from "../../components/StatCard";
import { useState, useEffect } from "react";
import getGrievanceList from "../../services/grievanceManagement";
import Loading from "../../../components/Loading";
import GrievanceTable from "../../components/GrievanceTable";
import GrievanceFilter from "../../components/GrievanceFilter";

import {
  MessageSquare,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  UserRoundX,
  ClipboardList,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  SearchX,
  ChevronLeft,

} from "lucide-react";

const INITIAL_FILTERS = {
  category: "",
  status: "",
  priority: "",
  search: "",
};

const INITIAL_STATS = {
  total: 0,
  pending: 0,
  in_progress: 0,
  resolved: 0,
  rejected: 0,
  un_assigned: 0,
};

const INITIAL_PAGINATION = {
  previous:null,
  next:null,
  count:0
}

function ManageGrievances() {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [grievances, setGrievances] = useState([]);
  const [filterData, setFilterData] = useState(INITIAL_FILTERS);
  const [error, setError] = useState("");
  const [isloading, setLoading] = useState(true);
  let [paginationData,setPaginationData] = useState(INITIAL_PAGINATION)
  const grievanceStats = [
     {
      label: "Total Grievances",
      value: stats.total,
      icon: MessageSquare,
      color: "blue",
      description: "All registered grievances",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "orange",
      description: "Awaiting action",
    },
    {
      label: "In Progress",
      value: stats.in_progress,
      icon: LoaderCircle,
      color: "purple",
      description: "Under review",
    },
    {
      label: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      color: "green",
      description: "Successfully resolved",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "red",
      description: "Rejected grievances",
    },
    {
      label: "Unassigned",
      value: stats.un_assigned,
      icon: UserRoundX,
      color: "gray",
      description: "Awaiting assignment",
    },
  ];

  useEffect(() => {
    fetchGrievances();
  }, []);

  // Fetch grievances
  function fetchGrievances(url,filters = {}) {
    setError("");
    setLoading(true);

    getGrievanceList(url,filters)
      .then((response) => {
        const data = response.data;
        console.log("response data",response.data)
        setStats(data.results.stats);
        setGrievances(data.results.grievances);
        setPaginationData({
          previous:data.previous,
          next:data.next,
          count:data.count
        })
      })
      .catch((error) => {
        if (error.response) {
          setError(
            typeof error.response.data?.detail === "string"
              ? error.response.data.detail
              : "Unable to retrieve grievances from the server."
          );
        } else if (error.request) {
          setError(
            "Unable to connect to the server. Check your internet connection."
          );
        } else {
          setError("Something went wrong. Please try again.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // Apply filters
  function handleSubmit(e) {
    e.preventDefault();

    if (isloading) return;

    fetchGrievances(undefined,filterData);
  }

  // Reset filters
  function handleResetFilter() {
    if (isloading) return;

    setFilterData(INITIAL_FILTERS);
    fetchGrievances(undefined,{});
  }

  const hasFilters = Object.values(filterData).some(
    (value) => value.trim() !== ""
  );

  return (
    <div className={styles.container}>
      {/* Breadcrumb */}

      <nav
        className={styles.breadcrumb}
        aria-label="Breadcrumb"
      >
        <span>Dashboard</span>

        <ChevronRight size={14} />

        <span className={styles.currentPage}>
          Grievances
        </span>
      </nav>

      {/* Page Header */}

      <header className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <h1>Manage Grievances</h1>

          <p>
            Review citizen complaints, track their progress
            and coordinate resolutions.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchGrievances(undefined,filterData)}
          disabled={isloading}
        >
          <RefreshCw
            size={16}
            className={isloading ? styles.spinning : ""}
          />

          Refresh
        </button>
      </header>

      {/* Statistics */}

      <section className={styles.summarySection}>
        <div className={styles.sectionHeader}>
          <h2>Overview</h2>

          <span>Grievance statistics</span>
        </div>

        <div className={styles.statsContainer}>
          {grievanceStats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      {/* Grievance Filters */}

      <section className={styles.filterSection}>
        <GrievanceFilter
          filterData={filterData}
          handleSubmit={handleSubmit}
          setFilterData={setFilterData}
          handleResetFilter={handleResetFilter}
          isloading={isloading}
        />
      </section>

      {/* Grievance Results */}

      <section
        className={styles.resultsSection}
        aria-busy={isloading}
      >
        {/* Loading State */}

        {isloading ? (
          <div
            className={styles.loadingState}
            role="status"
          >
            <Loading />

            <p>Loading grievances...</p>
          </div>
        ) : error ? (
          /* Error State */

          <div
            className={styles.errorState}
            role="alert"
          >
            <div className={styles.errorIcon}>
              <AlertCircle size={28} />
            </div>

            <h3>Couldn't load grievances</h3>

            <p>{error}</p>

            <button
              type="button"
              className={styles.retryButton}
              onClick={() => fetchGrievances(undefined,filterData)}
            >
              <RefreshCw size={15} />

              Try Again
            </button>
          </div>
        ) : grievances.length === 0 ? (
          /* Empty State */

          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              {hasFilters ? (
                <SearchX size={32} />
              ) : (
                <ClipboardList size={32} />
              )}
            </div>

            <h3>
              {hasFilters
                ? "No matching grievances"
                : "No grievances yet"}
            </h3>

            <p>
              {hasFilters
                ? "Try adjusting your search or clearing the selected filters."
                : "Grievances submitted by residents will appear here."}
            </p>

            {hasFilters && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={handleResetFilter}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          /* Grievance Table */

          <GrievanceTable grievances={grievances} />
        )}
      </section>
      {/* pagination section */}
      {/* Pagination Section */}

{!isloading && !error && grievances.length > 0 && (
  <div className={styles.paginationContainer}>

    <div className={styles.paginationInfo}>
      Showing <strong>{grievances.length}</strong> of{" "}
      <strong>{paginationData.count}</strong> grievances
    </div>

    <div className={styles.paginationActions}>

      <button
        type="button"
        className={styles.paginationButton}
        disabled={!paginationData.previous}
        onClick={() => fetchGrievances(paginationData.previous)}
      >
        <ChevronLeft size={18} />
        Previous
      </button>

      <button
        type="button"
        className={styles.paginationButton}
        disabled={!paginationData.next}
        onClick={() => fetchGrievances(paginationData.next)}
      >
        Next
        <ChevronRight size={18} />
      </button>

    </div>

  </div>
)}
    </div>
  );
}

export default ManageGrievances;
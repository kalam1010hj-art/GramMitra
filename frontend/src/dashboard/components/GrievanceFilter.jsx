import styles from "../modules/GrievanceFilter.module.css";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

function GrievanceFilter({
  filterData,
  setFilterData,
  handleSubmit,
 handleResetFilter,
  isloading,
}) {
  function handleFilterChange(e) {
    const { name, value } = e.target;

    setFilterData((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  }

  const activeFilters = Object.values(filterData).filter(
    (value) => value !== "",
  ).length;

  return (
    <section className={styles.filterPanel}>
      {/* Panel Header */}
      <div className={styles.panelHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <SlidersHorizontal size={20} />
          </div>

          <div>
            <h2>Filter Grievances</h2>
            <p>Find and manage grievances efficiently.</p>
          </div>
        </div>

        {activeFilters > 0 && (
          <span className={styles.filterBadge}>
            {activeFilters} Active Filters
          </span>
        )}
      </div>

      {/* Filter Form */}
      <form className={styles.filterForm} onSubmit={handleSubmit}>
        {/* Search */}
        <div className={styles.searchGroup}>
          <label htmlFor="grievanceSearch">Search Grievances</label>

          <div className={styles.searchWrapper}>
            

            <input
              type="search"
              id="grievanceSearch"
              name="search"
              placeholder="Search by title or reference ID..."
              value={filterData.search}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Dropdowns */}
        <div className={styles.filterGrid}>
          {/* Category */}
          <div className={styles.formGroup}>
            <label htmlFor="category">Category</label>

            <div className={styles.selectWrapper}>
              <select
                name="category"
                id="category"
                value={filterData.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                <option value="WATER">Water Supply</option>
                <option value="ELECTRICITY">Electricity</option>
                <option value="STREET_LIGHT">Street Lights</option>
                <option value="ROAD">Roads</option>
                <option value="SANITATION">Sanitation</option>
                <option value="DRAINAGE">Drainage</option>
                <option value="OTHER">Others</option>
              </select>

              <ChevronDown size={16} />
            </div>
          </div>

          {/* Status */}
          <div className={styles.formGroup}>
            <label htmlFor="status">Status</label>

            <div className={styles.selectWrapper}>
              <select
                name="status"
                id="status"
                value={filterData.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>

              <ChevronDown size={16} />
            </div>
          </div>

          {/* Priority */}
          <div className={styles.formGroup}>
            <label htmlFor="priority">Priority</label>

            <div className={styles.selectWrapper}>
              <select
                name="priority"
                id="priority"
                value={filterData.priority}
                onChange={handleFilterChange}
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>

              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.formActions}>
          <span className={styles.helperText}>
            Use filters to narrow down grievance results.
          </span>

          <div className={styles.actionButtons}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={handleResetFilter}
              disabled={isloading}
            >
              <RotateCcw size={16} />
              Clear Filters
            </button>

            <button
              type="submit"
              className={styles.searchButton}
              disabled={isloading}
              onClick={handleSubmit}
            >
              {isloading ? (
                <>
                  <LoaderCircle size={18} className={styles.spinner} />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={18} />
                  Apply Filters
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default GrievanceFilter;

import { useEffect, useState, useRef } from "react";

import {
  Megaphone,
  Search,
  CalendarDays,
  ExternalLink,
  ArrowUpRight,
  FileText,
  Bell,
  AlertCircle,
  Droplets,
  Zap,
  Calendar,
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  RefreshCw,
  WifiOff,
  LoaderCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import styles from "../modules/Notices.module.css";
import { getNotices } from "../services/notices";

// =====================================
// CATEGORY CONFIGURATION
// =====================================

const categoryConfig = {
  GENERAL: {
    label: "General",
    icon: Bell,
    color: "green",
  },
  EVENT: {
    label: "Event",
    icon: Calendar,
    color: "purple",
  },
  WATER: {
    label: "Water Supply",
    icon: Droplets,
    color: "blue",
  },
  ELECTRICITY: {
    label: "Electricity",
    icon: Zap,
    color: "orange",
  },
  IMPORTANT: {
    label: "Important",
    icon: AlertCircle,
    color: "red",
  },
};

// =====================================
// DATE FORMATTER
// =====================================

function formatDate(dateString) {
  if (!dateString) return "";

  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// =====================================
// NOTICE CARD
// =====================================

function NoticeCard({ notice }) {
  const config =
    categoryConfig[notice.category] || categoryConfig.GENERAL;

  const Icon = config.icon;

  return (
    <article
      className={`${styles.noticeCard} ${
        notice.is_important ? styles.importantCard : ""
      }`}
    >
      {notice.is_important && (
        <div className={styles.importantRibbon}>
          <Sparkles size={13} />
          Important Update
        </div>
      )}

      <div className={styles.cardTop}>
        <span
          className={`${styles.categoryBadge} ${styles[config.color]}`}
        >
          <Icon size={14} />
          {config.label}
        </span>

        <span className={styles.cardDate}>
          <CalendarDays size={14} />
          {formatDate(notice.created_at || notice.published_at)}
        </span>
      </div>

      <div className={styles.cardBody}>
        <h3>{notice.title}</h3>
        <p>{notice.description}</p>
      </div>

      <div className={styles.cardFooter}>
        <Link
          to={`/notices/${notice.id}`}
          className={styles.readMore}
        >
          Read Full Notice
          <ArrowUpRight size={17} />
        </Link>

        {notice.attachment && (
          <a
            href={notice.attachment}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.attachmentButton}
            title="View Attachment"
            aria-label={`View attachment for ${notice.title}`}
          >
            <ExternalLink size={17} />
          </a>
        )}
      </div>
    </article>
  );
}

// =====================================
// MAIN NOTICES PAGE
// =====================================

function Notices() {
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [notices, setNotices] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [paginationData, setPaginationData] = useState({
    next: null,
    previous: null,
    count: 0,
  });

  const [currentPage, setCurrentPage] = useState(1);

  const contentRef = useRef(null);
  const requestIdRef = useRef(0);

  // =====================================
  // FETCH NOTICES
  // =====================================

  function fetchNotices(url, searchValue, page = 1) {
    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setError("");

    getNotices(url, searchValue)
      .then((response) => {
        if (requestId !== requestIdRef.current) return;

        const data = response.data;

        setNotices(data.results);

        setPaginationData({
          next: data.next,
          previous: data.previous,
          count: data.count,
        });

        setCurrentPage(page);
      })
      .catch((error) => {
        if (requestId !== requestIdRef.current) return;

        setError(
          error.response?.data?.detail ||
            "Unable to retrieve notices. Please try again."
        );
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      });
  }

  // =====================================
  // INITIAL REQUEST
  // =====================================

  useEffect(() => {
    fetchNotices(undefined, undefined);

    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  // =====================================
  // SEARCH HANDLERS
  // =====================================

  function handleSubmit(e) {
    e.preventDefault();

    const query = search.trim();

    setActiveSearch(query);

    fetchNotices(undefined, query || undefined, 1);
  }

  function clearSearch() {
    setSearch("");
    setActiveSearch("");

    fetchNotices(undefined, undefined, 1);
  }

  // =====================================
  // PAGINATION HANDLER
  // =====================================

  function handlePagination(url, page) {
    if (!url || isLoading) return;

    fetchNotices(url, undefined, page);

    contentRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const importantCount = notices.filter(
    (notice) => notice.is_important
  ).length;

  return (
    <div className={styles.page}>
      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className={styles.hero}>
        <div className={styles.heroDecorationOne}></div>
        <div className={styles.heroDecorationTwo}></div>

        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <div className={styles.heroBadge}>
              <span className={styles.liveDot}></span>
              Official Village Updates
            </div>

            <h1>
              Village <span>Notice Board</span>
            </h1>

            <p>
              Stay connected with your village. Get the latest
              announcements, important updates, public notices
              and community information — all in one place.
            </p>

            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <div className={styles.statIcon}>
                  <FileText size={21} />
                </div>

                <div className={styles.statText}>
                  <strong>
                    {isLoading || error
                      ? "—"
                      : paginationData.count}
                  </strong>

                  <span>
                    {activeSearch
                      ? "Matching Notices"
                      : "Total Notices"}
                  </span>
                </div>
              </div>

              <div className={styles.statDivider}></div>

              <div className={styles.stat}>
                <div className={styles.statIcon}>
                  <Megaphone size={21} />
                </div>

                <div className={styles.statText}>
                  <strong>
                    {isLoading || error ? "—" : importantCount}
                  </strong>

                  <span>Important on This Page</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroIcon}>
              <Megaphone size={76} strokeWidth={1.4} />
            </div>

            <div className={styles.floatingBadge}>
              <Bell size={16} />
              Stay Informed
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className={styles.main}>
        <div
          className={styles.contentHeader}
          ref={contentRef}
        >
          <div className={styles.sectionTitle}>
            <span className={styles.eyebrow}>
              COMMUNITY ANNOUNCEMENTS
            </span>

            <h2>Latest Notices</h2>

            <p>
              Browse important information and announcements
              from your Gram Panchayat.
            </p>
          </div>

          {!isLoading && !error && (
            <div className={styles.noticeCount}>
              <FileText size={17} />
              {paginationData.count} Notices
            </div>
          )}
        </div>

        {/* =====================================
            SEARCH SECTION
        ===================================== */}

        <div className={styles.searchSection}>
          <form
            className={styles.searchForm}
            onSubmit={handleSubmit}
          >
            <div className={styles.searchWrapper}>
              <Search
                size={21}
                className={styles.searchIcon}
              />

              <input
                type="search"
                placeholder="Search notices..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search notices"
                autoComplete="off"
              />

              {(search || activeSearch) && (
                <button
                  type="button"
                  className={styles.clearSearch}
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className={styles.searchButton}
              disabled={isLoading}
            >
              <Search size={18} />
              <span>Search</span>
            </button>
          </form>

          {activeSearch && !isLoading && !error && (
            <div className={styles.searchResults}>
              <p>
                <strong>{paginationData.count}</strong>{" "}
                results for <strong>"{activeSearch}"</strong>
              </p>

              <button
                type="button"
                className={styles.clearFilterButton}
                onClick={clearSearch}
              >
                <X size={15} />
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* =====================================
            LOADING, ERROR AND NOTICE CARDS
        ===================================== */}

        <div
          className={styles.resultsContainer}
          aria-live="polite"
          aria-busy={isLoading}
        >
          {isLoading ? (
            <div className={styles.loadingState}>
              <LoaderCircle
                size={38}
                className={styles.spinner}
              />

              <h3>Loading Notices</h3>

              <p>Retrieving the latest village updates...</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <div className={styles.errorIcon}>
                <WifiOff size={32} />
              </div>

              <h3>Unable to Load Notices</h3>

              <p>{error}</p>

              <button
                type="button"
                className={styles.retryButton}
                onClick={() =>
                  fetchNotices(
                    undefined,
                    activeSearch || undefined,
                    1
                  )
                }
              >
                <RefreshCw size={17} />
                Try Again
              </button>
            </div>
          ) : notices.length > 0 ? (
            <div className={styles.noticeGrid}>
              {notices.map((notice) => (
                <NoticeCard
                  key={notice.id}
                  notice={notice}
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <Search size={34} />
              </div>

              <h3>No Notices Found</h3>

              <p>
                {activeSearch
                  ? `No notices match "${activeSearch}". Try a different keyword.`
                  : "There are no notices available at the moment."}
              </p>

              {activeSearch && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className={styles.resetButton}
                >
                  Clear Search
                  <ChevronRight size={17} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* =====================================
            PAGINATION
        ===================================== */}

        {!error && paginationData.count > 0 && (
          <section
            className={styles.pagination}
            aria-label="Notice pagination"
          >
            <button
              type="button"
              className={styles.paginationButton}
              disabled={
                !paginationData.previous || isLoading
              }
              onClick={() =>
                handlePagination(
                  paginationData.previous,
                  currentPage - 1
                )
              }
            >
              <ChevronLeft size={19} />
              Previous
            </button>

            <div className={styles.paginationInfo}>
              <strong>Page {currentPage}</strong>

              <span>
                {notices.length} notices on this page
              </span>

              <small>
                {paginationData.count} total{" "}
                {activeSearch ? "results" : "notices"}
              </small>
            </div>

            <button
              type="button"
              className={styles.paginationButton}
              disabled={!paginationData.next || isLoading}
              onClick={() =>
                handlePagination(
                  paginationData.next,
                  currentPage + 1
                )
              }
            >
              Next
              <ChevronRight size={19} />
            </button>
          </section>
        )}

        {/* =====================================
            BOTTOM INFORMATION
        ===================================== */}

        <div className={styles.infoBanner}>
          <div className={styles.infoIcon}>
            <Bell size={25} />
          </div>

          <div className={styles.infoText}>
            <h3>Never miss an important update</h3>

            <p>
              Visit the notice board regularly for the latest
              announcements from your village administration.
            </p>
          </div>

          <Link to="/" className={styles.homeLink}>
            Back to Home
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Notices;
import {
  Landmark,
  AlertCircle,
  ShieldAlert,
  SearchX,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Search,
  RotateCcw
} from "lucide-react";

import Loading from "../components/Loading";
import SchemeCard from "../components/SchemeCard";
import getSchemes from "../services/scheme";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { schemeCategories, normalizeCategory } from "../config/schemeCategories";
import styles from "../modules/Schemes.module.css";

function Schemes() {
  const [params, setParams] = useSearchParams();
  const selectedCategory = normalizeCategory(params.get("category"));
  const selectedSearch = params.get("search") || "";

  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [paginationData, setPaginationData] = useState({
    count: 0,
    previous: null,
    next: null
  });

  const [schemesData, setSchemeData] = useState([]);

  const [formData, setFormData] = useState({
    category: selectedCategory,
    search: selectedSearch
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function fetchSchemes(category = "", search = "", url) {

    setLoading(true);
    setError("");

    getSchemes(category, search, url)
      .then((response) => {
        const data = response.data;

        setSchemeData(data.results);

        setPaginationData({
          count: data.count,
          next: data.next,
          previous: data.previous
        });
      })
      .catch((error) => {

        if (error.response) {

          if (error.response.status === 403) {
            setError("You do not have permission to access these schemes.");
          } else if (error.response.status === 429) {
            setError("Too many requests. Please try again shortly.");
          } else if (error.response.status >= 500) {
            setError("The server is currently unavailable. Please try again later.");
          } else {
            setError(`Unable to load schemes. Error ${error.response.status}.`);
          }

        } else if (error.request) {
          setError("Unable to connect to the server. Check your internet connection.");
        } else {
          setError("Something went wrong. Please try again.");
        }

      })
      .finally(() => {
        setLoading(false);
      });
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Keep applied filters in the URL, including links from the homepage.
    const next = {};
    if (formData.category) next.category = formData.category;
    if (formData.search.trim()) next.search = formData.search.trim();
    setParams(next);
  }

  function handleReset() {
    setFormData({
      category: "",
      search: ""
    });

    setParams({});
  }

  // Back/forward navigation and home category links load the matching results.
  useEffect(() => {
    setFormData({ category: selectedCategory, search: selectedSearch });
    fetchSchemes(selectedCategory, selectedSearch);
  }, [selectedCategory, selectedSearch]);

  return (
    <main className={styles.page}>

      {/* Hero Section */}

      <section className={styles.hero}>

        <div className={styles.heroContent}>

          <div className={styles.eyebrow}>
            <Landmark size={16} />
            <span>GOVERNMENT INITIATIVES</span>
          </div>

          <h1>
            Government Schemes
            <span> Made Accessible.</span>
          </h1>

          <p className={styles.heroDescription}>
            Discover government welfare schemes, understand
            their benefits, check eligibility and find the
            support you deserve.
          </p>

        </div>

        <div className={styles.heroDecoration}>
          <div className={styles.heroIcon}>
            <Landmark size={64} strokeWidth={1.2} />
          </div>

          <div className={styles.decorationCircle}></div>
        </div>

      </section>


      {/* Filtering Section */}

      <section className={styles.filterSection}>

        <div className={styles.filterHeading}>
          <SlidersHorizontal size={19} />
          <h2>Find a Scheme</h2>
        </div>

        <form
          className={styles.filtering_container}
          onSubmit={handleSubmit}
        >

          <div className={styles.category}>

            <label htmlFor="category">Category</label>

            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">All Categories</option>
              {schemeCategories.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}
            </select>

          </div>

          <div className={styles.search}>

            <label htmlFor="search">Search Schemes</label>

            <div className={styles.searchInput}>

              <Search size={18} />

              <input
                id="search"
                type="text"
                name="search"
                placeholder="Search by scheme name..."
                value={formData.search}
                onChange={handleChange}
              />

            </div>

          </div>

          <div className={styles.filterActions}>

            <button
              type="submit"
              className={styles.formBtn}
              disabled={isLoading}
            >
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              className={styles.resetBtn}
              onClick={handleReset}
              disabled={isLoading}
            >
              <RotateCcw size={17} />
              Reset
            </button>

          </div>

        </form>

      </section>


      {/* Schemes Section */}

      <section
        className={styles.schemesSection}
        aria-busy={isLoading}
      >

        {isLoading ? (

          <div className={styles.loadingContainer}>
            <Loading />
          </div>

        ) : error ? (

          /* Error State */

          <div className={styles.errorState} role="alert">

            <div className={styles.errorIcon}>
              <AlertCircle size={32} />
            </div>

            <h3>Unable to load schemes</h3>

            <p>{error}</p>

          </div>

        ) : (

          <>

            <div className={styles.resultsHeader}>

              <h2>Available Schemes</h2>

              <span className={styles.resultCount}>
                {paginationData.count} schemes found
              </span>

            </div>

            {schemesData.length > 0 ? (

              <div className={styles.schemeGrid}>

                {schemesData.map((scheme) => (
                  <SchemeCard
                    key={scheme.id}
                    scheme={scheme}
                  />
                ))}

              </div>

            ) : (

              /* Empty State */

              <div className={styles.emptyState}>

                <div className={styles.emptyIcon}>
                  <SearchX size={36} />
                </div>

                <h3>No schemes found</h3>

                <p>
                  Try searching with a different keyword
                  or selecting another category.
                </p>

                <button
                  className={styles.resetBtn}
                  onClick={handleReset}
                >
                  <RotateCcw size={16} />
                  Clear Filters
                </button>

              </div>

            )}

            {/* Pagination */}

            {(paginationData.previous || paginationData.next) && (

              <nav
                className={styles.pagination}
                aria-label="Scheme pagination"
              >

                <button
                  disabled={!paginationData.previous}
                  onClick={() =>
                    fetchSchemes("", "", paginationData.previous)
                  }
                >
                  <ChevronLeft size={19} />
                  Previous
                </button>

                <span className={styles.paginationInfo}>
                  {schemesData.length} of {paginationData.count}
                  {" "}schemes
                </span>

                <button
                  disabled={!paginationData.next}
                  onClick={() =>
                    fetchSchemes("", "", paginationData.next)
                  }
                >
                  Next
                  <ChevronRight size={19} />
                </button>

              </nav>

            )}

          </>

        )}

      </section>

    </main>
  );
}

export default Schemes;
import { Link } from "react-router-dom";
import getGrievances from "../services/grievanceServices";
import GrievanceCard from "../components/GrievanceCard";
import Loading from "../components/Loading";
import {
  Plus,
  ArrowUpRight,
  MessageSquare,
  CheckCircle2,
  Clock3,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Search,
   SlidersHorizontal,
    ChevronLeft,
  ChevronRight,
  RotateCcw,
 

} from "lucide-react";


import styles from "../modules/Grievances.module.css";
import { useState, useEffect } from "react";

function Grievances() {
  let [grievances, setGrievances] = useState([]);
  let [error, setError] = useState("");
  let [loading, setLoading] = useState(true);
  let [paginationData, setPaginationData] = useState({
    next: null,
    previous: null,
    count: 0,
  });
  let [filterData,setfilterData] = useState({
    search:"",  
    category:"ALL"
  })
 


  // handle form change 
  function handleChange(e){
    let {name,value} = e.target
    setfilterData(prev=>{return {...prev,[name]:value}})
  }
function handleClearFilters() {
  if (loading) return;

  setfilterData({
    search: "",
    category: "ALL"
  });

  fetchGrievances("", "ALL");
}
  // handle from submit
function handleSubmit(e) {
  e.preventDefault();

  if (loading) return;

  fetchGrievances(
    filterData.search.trim(),
    filterData.category
  );
}
  // Sample data — replace with your API data later
  function fetchGrievances(search,category,url) {
    setLoading(true);
    setError("");
    getGrievances(search,category,url)
      .then((response) => {
        const data = response.data;
        console.log("response data:",response.data);
        setGrievances(data.results);
        setPaginationData({ 
          next: data.next,
          previous: data.previous,
          count: data.count
        });
      })
      .catch((error) => {
        if (error.response) {
          setError(`Server responsed with error '${error.message}'`);
        } else if (error.request) {
          setError(
            "Unable to connect server,please check your internet connectivity.",
          );
        } else {
          setError("Something went wrong.");
        }
      })
      .finally(()=>{
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchGrievances()
  }, []);
  return (
    <main className={styles.container}>
      {/* Hero Section */}

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <ShieldCheck size={16} />
            Citizen Grievance Portal
          </div>

          <h1>
            Your voice.
            <br />
            <span>Our responsibility.</span>
          </h1>

          <p>
            Report local issues, connect with village authorities, and
            contribute to building a better community.
          </p>

          <Link to="/grievances/create" className={styles.primaryButton}>
            <Plus size={19} />
            Raise a Grievance
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.iconCircle}>
            <MessageSquare size={70} strokeWidth={1.3} />
          </div>
        </div>
      </section>

      

      <section className={styles.grievances}>

  {/* Section Heading */}
  <div className={styles.sectionHeading}>
    <div>
      <h2>Community Grievances</h2>
      <p>Stay informed about reported issues and their progress.</p>
    </div>

    <div className={styles.countBadge}>
      <MessageSquare size={16} />
      {paginationData.count} Grievances
    </div>
  </div>

  {/* Search and Filters */}
  <form className={styles.filters} onSubmit={handleSubmit}>

    <div className={styles.searchBox}>
      {/* <Search size={20} /> */}

      <input
        type="search"
        name="search"
        value={filterData.search}
        placeholder="Search by title or reference ID..."
        aria-label="Search grievances"
        onChange={handleChange}
      />
    </div>

    <div className={styles.categoryBox}>
      <SlidersHorizontal size={18} />

      <select
        name="category"
        aria-label="Filter by category"
        value={filterData.category}
        onChange={handleChange}
      >
        <option value="ALL">All Categories</option>
        <option value="WATER">Water Supply</option>
        <option value="ELECTRICITY">Electricity</option>
        <option value="ROAD">Roads</option>
        <option value="DRAINAGE">Drainage</option>
        <option value="SANITATION">Sanitation</option>
        <option value="STREET_LIGHT">Street Lights</option>
        <option value="OTHER">Other</option>
      </select>
    </div>

    <button
      type="submit"
      className={styles.filterButton}
      disabled={loading}
    >
      <Search size={17} />
      Filter
    </button>

    <button
      type="button"
      className={styles.clearButton}
      onClick={handleClearFilters}
      disabled={loading}
    >
      <RotateCcw size={16} />
      Reset
    </button>

  </form>

  {/* Error */}
  {error && (
    <div className={styles.error} role="alert">
      {error}
    </div>
  )}

  {/* Grievance Cards */}
  {loading ? (
    <Loading />
  ) : grievances.length > 0 ? (
    <div className={styles.grid}>
      {grievances.map((grievance) => (
        <GrievanceCard
          key={grievance.id}
          grievance={grievance}
        />
      ))}
    </div>
  ) : !error && (
    <div className={styles.noGrievances}>
      <div className={styles.emptyIcon}>
        <MessageSquare size={32} />
      </div>

      <h3>No grievances found</h3>

      <p>Try changing your search or selecting another category.</p>

      <button
        className={styles.clearButton}
        onClick={handleClearFilters}
      >
        <RotateCcw size={16} />
        Clear Filters
      </button>
    </div>
  )}

  {/* Pagination */}
  {!loading && !error && grievances.length > 0 && (
    <div className={styles.pagination}>

      <div className={styles.paginationInfo}>
        Showing <strong>{grievances.length}</strong> of{" "}
        <strong>{paginationData.count}</strong> grievances
      </div>

      <div className={styles.paginationControls}>

        <button
          className={styles.paginationButton}
          disabled={!paginationData.previous || loading}
          onClick={() =>
            fetchGrievances(
              undefined,
              undefined,
              paginationData.previous
            )
          }
        >
          <ChevronLeft size={19} />
          Previous
        </button>

        <button
          className={styles.paginationButton}
          disabled={!paginationData.next || loading}
          onClick={() =>
            fetchGrievances(
              undefined,
              undefined,
              paginationData.next
            )
          }
        >
          Next
          <ChevronRight size={19} />
        </button>

      </div>
    </div>
  )}

</section>
    </main>
  );
}

export default Grievances;

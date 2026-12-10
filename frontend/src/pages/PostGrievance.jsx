import { useRef, useState, useEffect } from "react";
import styles from "../modules/PostGrievance.module.css";
import { postGrievance } from "../services/grievanceServices";

let INTIAL_DATA = {
  title: "",
  description: "",
  category: "",
  location: ""
};

function PostGrievance() {
  let [formData, setFormData] = useState(INTIAL_DATA);
  let [isSubmitting, setSubmitting] = useState(false);
  let [isSuccess, setSuccess] = useState(false);
  let [error, setError] = useState("");

  let imageRef = useRef(null);
  let errorRef = useRef(null);
  let successRef = useRef(null);

  useEffect(() => {
    if (error) {
      errorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }, [error]);

  useEffect(() => {
    if (isSuccess) {
      successRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }, [isSuccess]);

  function handleOnchage(e) {
    let { name, value } = e.target;

    setFormData((prev) => {
      return { ...prev, [name]: value };
    });
  }

  function handleSubmit(e) {
    setError("");
    e.preventDefault();

    if (
      formData.title.trim() === "" ||
      formData.description.trim() === ""
    ) {
      setError("Title or Description cannot be empty.");
      return;
    }

    let payLoad = new FormData();

    for (const [key, value] of Object.entries(formData)) {
      payLoad.append(key, value);
    }

    if (imageRef.current.files[0]) {
      payLoad.append("image", imageRef.current.files[0]);
    }

    setSubmitting(true);

    postGrievance(payLoad)
      .then((response) => {
        if (response.status === 201) {
          setFormData(INTIAL_DATA);
          imageRef.current.value = "";
          setSuccess(true);

          setTimeout(() => {
            setSuccess(false);
          }, 5000);
        }
      })
      .catch((error) => {
        if (error.response) {
          setError(`Server says: ${error.message}`);
        } else if (error.request) {
          setError("Unable to reach server,Try again.");
        } else {
          setError("Something went wrong.");
        }
      })
      .finally(() => {
        setSubmitting(false);
      });
  }

  return (
    <div className={styles.grievanceContainer}>
      <div className={styles.contentWrapper}>

        {/* Page Heading */}

        <header className={styles.pageHeader}>
          <span className={styles.badge}>
            COMMUNITY SERVICES
          </span>

          <h1>Report a Grievance</h1>

          <p>
            Report issues in your community and help build
            a better village.
          </p>
        </header>

        {/* Error Message */}

        <div
          className={styles.error_ctn}
          ref={errorRef}
          role="alert"
        >
          {error && <p>{error}</p>}
        </div>

        {/* Success Message */}

        <div
          className={styles.success_ctn}
          ref={successRef}
          role="status"
        >
          {isSuccess && (
            <p>Grievance posted successfully.</p>
          )}
        </div>

        {/* Grievance Form */}

        <form
          className={styles.formContainer}
          onSubmit={handleSubmit}
        >
          <div className={styles.formHeader}>
            <h2>Grievance details</h2>
            <p>Provide information about the issue you are facing.</p>
          </div>

          {/* Title */}

          <div className={styles.inputCtn}>
            <label htmlFor="title">
              Issue title <span>*</span>
            </label>

            <input
              type="text"
              name="title"
              id="title"
              value={formData.title}
              onChange={handleOnchage}
              placeholder="e.g. Water supply problem"
              required
            />
          </div>

          {/* Description */}

          <div className={styles.inputCtn}>
            <label htmlFor="description">
              Description <span>*</span>
            </label>

            <textarea
              name="description"
              id="description"
              value={formData.description}
              onChange={handleOnchage}
              placeholder="Describe the issue in detail..."
              required
            />

            <small>
              Include enough details to help officials understand
              the issue.
            </small>
          </div>

          {/* Category and Location */}

          <div className={styles.formRow}>
            <div className={styles.inputCtn}>
              <label htmlFor="Category">Category<span>*</span></label>

              <select
                name="category"
                id="Category"
                value={formData.category}
                onChange={handleOnchage}
                required
              >
                <option value="">Select category</option>
                <option value="WATER">Water</option>
                <option value="ELECTRICITY">Electricity</option>
                <option value="ROAD">Roads</option>
                <option value="DRAINAGE">Drainage</option>
                <option value="SANITATION">Sanitation</option>
                <option value="STREET_LIGHT">Street Lights</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className={styles.inputCtn}>
              <label htmlFor="location">Location</label>

              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleOnchage}
                placeholder="e.g. Ward 3, Main Road"

              />
            </div>
          </div>

          {/* Image */}

          <div className={styles.inputCtn}>
            <label htmlFor="image">
              Attach image
              <span className={styles.optional}>Optional</span>
            </label>

            <div className={styles.fileContainer}>
              <input
                type="file"
                id="image"
                ref={imageRef}
                accept="image/*"
              />

              <small>
                Attach a photo to help officials identify the issue.
              </small>
            </div>
          </div>

          {/* Submit Button */}

          <div className={styles.formFooter}>
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitButton}
            >
              {isSubmitting && (
                <span className={styles.spinner}></span>
              )}

              {isSubmitting
                ? "Submitting grievance..."
                : "Submit grievance"}
            </button>

            <p className={styles.footerText}>
              Please ensure the information provided is accurate.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PostGrievance;
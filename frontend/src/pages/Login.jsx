import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, UserRound, ArrowRight } from "lucide-react";
import styles from "../modules/Login.module.css";
import  login from "../services/Authservices"
import { useContext } from "react";
import { AuthContext } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";

function Login() {
  let {LoginUser,user,IsAuthenticated,setUser} = useContext(AuthContext)
  let navigate =useNavigate()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  console.log("Login component Rendered")

  useEffect(()=>{
    console.log("Login component created")
    return ()=> console.log("Login component mounted")
  },[])

  const handleChange = (e) => {
    console.log("handleChange excecuted")
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };


  function handleSubmit(e){
   e.preventDefault();
    if (!formData.username) {
      setError("Please enter a valid username");
      return;
    }

    if (!formData.password) {
      setError("Please enter your password.");
      return;
    }
    setIsLoading(true);
    setError("");
    login(formData)
    .then((response)=>{
      LoginUser(response.data.token,response.data.user)
     
      navigate("/")

    })
    .catch((error)=>{
      console.log(error.response.data)
      setError(error.response?.data.error)
    })
    .finally(()=>{
      setIsLoading(false)
    })
  
  }
  
  return (
    <main className={styles.page}>
      <div className={styles.container}>

        <div className={styles.brand}>
          <div className={styles.brandIcon}>G</div>
          <span>Gram<span className={styles.brandAccent}>Mitra</span></span>
        </div>

        <div className={styles.loginCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerIcon}>
              <LockKeyhole size={25} strokeWidth={1.8} />
            </div>

            <h1>Welcome back</h1>
            <p>
              Sign in to your GramMitra account to access
              your village services.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>

            {error && (
              <div className={styles.error} role="alert">
                {error}
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="username">Username</label>

              <div className={styles.inputWrapper}>
                <UserRound size={19} className={styles.inputIcon} aria-hidden="true" />

                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  name="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                 
              
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password">Password</label>
              </div>

              <div className={styles.inputWrapper}>
                <LockKeyhole
                  size={19}
                  className={styles.inputIcon}
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              className={styles.submitButton}
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                "Signing in..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className={styles.registerSection}>
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </div>
        </div>

        <div className={styles.bottomText}>
          <p>Connecting villages. Empowering communities.</p>
        </div>

      </div>
    </main>
  );
}

export default Login;
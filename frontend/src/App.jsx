import { Route,Routes,Navigate,useLocation } from "react-router-dom"
import { useContext, useLayoutEffect } from "react"
import { AuthContext } from "./context/AuthProvider"
import Schemes from "./pages/Schemes"
import SchemeDetails from "./pages/SchemeDetails"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Profile from "./pages/Profile"
import MainLayout from "./pages/layouts/MainLayout"
import Notices from "./pages/Notices"
import NoticeDetails from "./pages/NoticeDetails"
import EditProfile from "./pages/EditProfile"
import Grievances from "./pages/Grievances"
import GrievanceDetails from "./pages/GrievanceDetails"
import PostGrievance from "./pages/PostGrievance"
import Overview from "./dashboard/pages/Overview"
import DashboardLayout from "./dashboard/layouts/DashboardLayout" 
// Grievances Management import
import ManageGrievances from './dashboard/pages/grievances/ManageGrievances'
import ManageGrievanceDetails from "./dashboard/pages/grievances/ManageGrievanceDetails"
import ManageResidents from "./dashboard/pages/residents/ManageResidents"
import ManageOfficials from "./dashboard/pages/officials/ManageOfficials"
import ManageSchemes from "./dashboard/pages/schemes/ManageSchemes"
import ManageNotices from "./dashboard/pages/notices/ManageNotices"
import ManageUtilities from "./dashboard/pages/utilities/ManageUtilities"
import Analytics from "./dashboard/pages/Analytics"
import MyGrievances from "./pages/MyGrievances"
import ChangePassword from "./pages/ChangePassword"
// Protect the complaint form without changing public grievance browsing.
function ProtectedComplaintForm(){
  const { IsAuthenticated } = useContext(AuthContext);
  return IsAuthenticated ? <PostGrievance/> : <Navigate to="/login/" replace />;
}
function App(){
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return (
    <div>

     
      <Routes>
        <Route element={<MainLayout/>}>
        <Route index element={<Home/>}/>
        <Route path="/schemes/" element={<Schemes/>}/>
        <Route path="schemes/:id" element={<SchemeDetails/>}/>
        <Route path="/notices" element={<Notices/>}/>
        <Route path="/notices/:id" element={<NoticeDetails/>}/>
        <Route path="/profile" element={<Profile/>}/>
        <Route path="/profile/edit" element={<EditProfile/>}/>
        <Route path="/profile/grievances" element={<MyGrievances/>}/>
        <Route path="/profile/change-password" element={<ChangePassword/>}/>
        <Route path="/grievances" element={<Grievances/>}/>
        <Route path="/grievances/:id" element={<GrievanceDetails/>}/>
        <Route path="/grievances/create" element={<ProtectedComplaintForm/>}/>
        
        </Route>
        <Route path="/dashboard" element={<DashboardLayout />}>
             <Route index element={<Overview />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="performance" element={<Analytics personal />} />
              <Route path="profile" element={<Navigate to="/profile" replace />} />
              <Route path="residents" element={<ManageResidents />} />
              <Route path="officials" element={<ManageOfficials />} />
              <Route path="schemes" element={<ManageSchemes />} />
              <Route path="notices" element={<ManageNotices />} />
              <Route path="utilities" element={<ManageUtilities />} />
              <Route path="assigned-grievances" element={<ManageGrievances />} />
              <Route path="grievances/" element={<ManageGrievances />} />
              <Route path="grievances/:id" element={<ManageGrievanceDetails />} />
        </Route>
        <Route  path="login/" element={<Login/>} />
        <Route  path="register/" element={<Register/>} />
      </Routes>
    </div>
  )
}
export default App
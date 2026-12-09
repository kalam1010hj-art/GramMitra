import axios from "axios";
const URL = import.meta.env.VITE_API_URL;

// This function is used to get the list of grievances and stats data from the backend API, and only accessible to admin and officials. officials can only see the grievances assigned to them, while admin can see all grievances. The function makes a GET request to the API endpoint and returns the response data. The token is included in the request headers for authentication.

function getGrievanceList(url,filterData){
    const token = localStorage.getItem("token");
    let responseUrl = url ?? `${URL}grievances/manage-grievance`
    return axios.get(responseUrl,{
        headers:{
            Authorization:`Token ${token}`
        },
        params:{
            category: filterData.category,
            status: filterData.status,
            priority: filterData.priority,
            search:filterData.search
        }
    })
} export default getGrievanceList;

// This function is used to get a single grievance from backend and Admin can retrive any grievance but the official allowed to get a grievance from their assigned grievances

export function getGrievance(id){
    const token = localStorage.getItem("token");
    return axios.get(`${URL}grievances/manage-grievance/${id}/details`,{
        headers:{
            Authorization:`Token ${token}`
        }
    })
} 

export function patchGrievance(id,patchdata){
    const token = localStorage.getItem("token");
    return axios.patch(`${URL}grievances/manage-grievance/${id}/details`,patchdata,
       { headers:{
            Authorization:`Token ${token}`
        }}
    )
}

// Post a grievance progress update.
// Only admins and the assigned official are authorized.

export function postGrievanceUpdate(id, updateData) {
    const token = localStorage.getItem("token");

    return axios.post(
        `${URL}grievances/${id}/updates/`,
        updateData,
        {
            headers: {
                Authorization: `Token ${token}`
            }
        }
    );
}
export function deleteGrievance(id) {
    return axios.delete(`${URL}grievances/manage-grievance/${id}/details`, {
        headers: { Authorization: `Token ${localStorage.getItem("token")}` }
    });
}

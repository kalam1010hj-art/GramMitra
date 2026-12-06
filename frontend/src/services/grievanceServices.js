import axios from "axios";

const URL = import.meta.env.VITE_API_URL;

function getGrievances(search,category,url) {
  let responseUrl = url || URL + "grievances/"
  if (category === "ALL") {
    category = ""
  }
  return axios.get(responseUrl,{
    params:{
      
      search: search || undefined,
      category: category || undefined
    }
  });
}
export default getGrievances;
export function getGrievanceDetails(id){
   return axios.get(`${URL}grievances/${id}`)
}

export function postGrievance(formData){
   const token = localStorage.getItem("token")
   return axios.post(`${URL}grievances/`,formData,{
    headers:{
       Authorization: `Token ${token}`
    }
   })
   
}
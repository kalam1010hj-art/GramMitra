import axios from "axios"

// This method retrives all the Schemes present in the Database.
const URL = import.meta.env.VITE_API_URL
function getSchemes(category,search,url){
  console.log("get schemes is excecuting.....")
   let schemeURL = `${URL}/schemes`
   if (url){
    schemeURL =url
   }
   return axios.get(schemeURL,{
    params:{
      category:category,
      search:search,
     
    }
   })
}
export default getSchemes

// This method retrives information of the single Scheme in the Database.
export function getSchemeDetails(id){
  return axios.get(`${URL}/schemes/${id}`)
}
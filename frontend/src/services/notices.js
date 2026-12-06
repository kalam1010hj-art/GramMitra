import axios from "axios";

let URL = import.meta.env.VITE_API_URL

function getTrickerNotices(){
    return axios.get(`${URL}notices/tricker`
    )
}
export default getTrickerNotices;


// This function used in the Notice page for retriving all Notices.
function getNotices(url,search){

    let responseURL = url || `${URL}notices`
    
    return axios.get(responseURL,{params:{search:search || undefined}})
} export {getNotices}

// This function is used in Notice Details page ,for retriving single Notice details

function getNoticeDetails(id){
return axios.get(`${URL}notices/${id}`)
} export {getNoticeDetails}

import axios from "axios";

const axiosInstace = axios.create({
  baseURL: "http://localhost:8081/api/v1",
});

export default axiosInstace;

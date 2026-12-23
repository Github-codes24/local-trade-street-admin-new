import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api/admin";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
});

// const handleUnauthorized = () => {
//   import("../../store").then(({ store }) => {
//     import("./loginSlice").then(({ setTokenExpired }) => {
//       store.dispatch(setTokenExpired(true));
//     });
//   });
// };



const handleUnauthorized = () => {
  const token = localStorage.getItem("token");

  // If no token exists, don't show Session Expired
  if (!token) return;

  import("../../store").then(({ store }) => {
    import("./loginSlice").then(({ setTokenExpired }) => {
      store.dispatch(setTokenExpired(true));
    });
  });
};




axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       handleUnauthorized();
//     }
//     return Promise.reject(error);
//   },
// );



axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";

    if (
      error.response?.status === 401 &&
      !requestUrl.includes("/auth")
    ) {
      handleUnauthorized();
    }

    return Promise.reject(error);
  },
);





// ✅ Global axios interceptor — saari files mein jo direct axios use ho raha hai wo bhi cover hoga
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// axios.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       handleUnauthorized(); // ✅ direct axios calls bhi cover hongi
//     }
//     return Promise.reject(error);
//   },
// );

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";

    // Ignore 401 from login API
    if (
      error.response?.status === 401 &&
      !requestUrl.includes("/auth/login")
    ) {
      handleUnauthorized();
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;

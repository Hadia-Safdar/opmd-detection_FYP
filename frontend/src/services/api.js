const API_BASE_URL = "http://localhost:8000";

class ApiService {

  getToken(){
    return localStorage.getItem("token");
  }

  setToken(token){
    if(token){
      localStorage.setItem("token",token);
    }else{
      localStorage.removeItem("token");
    }
  }

  getHeaders(json=true){

    const headers={};

    if(json){
      headers["Content-Type"]="application/json";
    }

    const token=this.getToken();

    if(token){
      headers["Authorization"]=`Bearer ${token}`;
    }

    return headers;
  }

async request(endpoint,options={}){

    options.headers = {
        ...this.getHeaders(),
        ...(options.headers || {})
    };

    const response=await fetch(`${API_BASE_URL}${endpoint}`,options);

    const data=await response.json().catch(()=>null);

    if(!response.ok){
        throw new Error(data?.detail || "API request failed");
    }

    return data;
}

  // ================= AUTH =================

async login(email, password) {

  try {

    const data = await this.request("/auth/login", {
      method: "POST",
      headers: this.getHeaders(), // 
      body: JSON.stringify({ email, password })
    });

    const token = data.access_token;

    this.setToken(token);
    localStorage.setItem("user", JSON.stringify(data.user));

    return {
      success: true,
      user: data.user
    };

  } catch (error) {

    return {
      success: false,
      error: error.message
    };

  }
}

  async signup(user){

    try{

      const data=await this.request("/auth/signup",{
        method:"POST",
        headers:this.getHeaders(),
        body:JSON.stringify(user)
      });

      const token=data.access_token || data.token;

      this.setToken(token);

      localStorage.setItem("user",JSON.stringify(data.user));

      return {
        success:true,
        user:data.user
      };

    }catch(error){

      return {
        success:false,
        error:error.message
      };

    }

  }

  logout(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  isAuthenticated(){
    return !!this.getToken();
  }

  async verifyToken(){

    const token = this.getToken();

    if(!token){
        return false;
    }

    try{

        const response = await fetch(`${API_BASE_URL}/auth/verify`,{
            headers:{
                Authorization:`Bearer ${token}`
            }
        });

        return response.ok;

    }catch(error){

        return false;

    }

  }

  // ================= HEALTH =================

  async checkHealth(){
    return await this.request("/health");
  }

  // ================= DASHBOARD =================

  async getStatistics(){
    return await this.request("/stats");
  }

  async getPredictions(){
    return await this.request("/predictions");
  }

  // ================= AI =================

  async predictImage(file){

    const formData=new FormData();

    formData.append("file",file);

    const response=await fetch(`${API_BASE_URL}/predict`,{
      method:"POST",
      headers:{
        Authorization:`Bearer ${this.getToken()}`
      },
      body:formData
    });

    if(!response.ok){
      throw new Error("Prediction failed");
    }

    return await response.json();
  }

}

export default new ApiService();
/**
 * Utilitário para fazer requisições com renovação automática de token
 */

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: Error) => void;
}> = [];

const processQueue = (error: Error | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

/**
 * Tenta renovar o token usando o refresh token
 */
async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = localStorage.getItem("refresh_token");
  
  if (!refreshToken) {
    return false;
  }

  try {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    localStorage.setItem("auth_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    
    return true;
  } catch (error) {
    console.error("Erro ao renovar token:", error);
    return false;
  }
}

/**
 * Fetch com renovação automática de token em caso de 401
 */
export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = localStorage.getItem("auth_token");
  
  // Adiciona token ao header se existir
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const requestOptions = {
    ...options,
    headers,
  };

  let response = await fetch(url, requestOptions);

  // Se recebeu 401, tenta renovar o token
  if (response.status === 401) {
    if (isRefreshing) {
      // Se já está renovando, aguarda na fila
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => {
        // Tenta a requisição novamente com o novo token
        const newToken = localStorage.getItem("auth_token");
        headers.set("Authorization", `Bearer ${newToken}`);
        return fetch(url, { ...options, headers });
      });
    }

    isRefreshing = true;

    try {
      const refreshed = await refreshAccessToken();

      if (refreshed) {
        // Token renovado com sucesso
        processQueue();
        
        // Tenta a requisição original novamente
        const newToken = localStorage.getItem("auth_token");
        headers.set("Authorization", `Bearer ${newToken}`);
        response = await fetch(url, { ...options, headers });
      } else {
        // Falha ao renovar - limpa tudo e redireciona
        processQueue(new Error("Token refresh failed"));
        localStorage.removeItem("auth_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("auth_user");
        window.location.href = "/auth";
      }
    } finally {
      isRefreshing = false;
    }
  }

  return response;
}

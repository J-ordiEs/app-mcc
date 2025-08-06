/**
 * Utilidad para hacer fetch con manejo robusto de errores JSON
 */
export async function safeFetch(url: string, options?: RequestInit): Promise<any> {
  try {
    // Incluir credenciales por defecto para NextAuth
    const defaultOptions: RequestInit = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    };
    
    console.log("🔍 safeFetch request:", url, defaultOptions);
    const response = await fetch(url, defaultOptions);
    console.log("📡 safeFetch response status:", response.status);
    console.log("📋 safeFetch response headers:", response.headers.get("content-type"));
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ HTTP error response:", errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Verificar que la respuesta sea JSON válido
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("❌ Response is not JSON, content-type:", contentType);
      console.error("❌ Response text:", text);
      throw new Error("La respuesta del servidor no es JSON válido");
    }

    const jsonData = await response.json();
    console.log("✅ safeFetch JSON parsed successfully:", jsonData);
    return jsonData;
  } catch (error) {
    console.error("💥 Fetch error in safeFetch:", error);
    console.error("🔍 Error details:", {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      url: url
    });
    throw error;
  }
}

/**
 * Utilidad específica para APIs que retornan formato { success: boolean, data?: any, error?: string }
 */
export async function apiRequest<T = any>(url: string, options?: RequestInit): Promise<T> {
  const data = await safeFetch(url, options);
  
  if (!data.success) {
    throw new Error(data.error || data.message || "Error en la API");
  }
  
  return data.data;
}
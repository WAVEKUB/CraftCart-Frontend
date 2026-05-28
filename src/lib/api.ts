const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

function getHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("cart_id");
      window.location.href = "/account?session_expired=true";
      throw new Error("Session expired. Please log in again.");
    }
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  const text = await res.text();
  if (!text) return {} as T;
  const parsed = JSON.parse(text);
  if (parsed && typeof parsed === "object" && "data" in parsed) {
    return parsed.data as T;
  }
  return parsed as T;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  id: number;
  email: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
}

export interface UserUpdateRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  createdAt?: string;
  cart?: { id: number };
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface ProductImage {
  imageId?: number;
  id?: number;
  url?: string;
  downloadUrl?: string;
  productId?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  brand: string;
  categoryId: number;
  category?: string;
  stock: number;
  images: ProductImage[];
  createdAt?: string;
}

export interface AddProductRequest {
  name: string;
  description: string;
  price: number;
  brand: string;
  categoryId: number;
  stock: number;
}

export interface ProductUpdateRequest {
  name?: string;
  description?: string;
  price?: number;
  brand?: string;
  categoryId?: number;
  stock?: number;
}

export interface CartItem {
  id: number;
  productId: number;
  cartId: number;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
}

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  product: Product;
}

export interface Order {
  id: number;
  userId: number;
  orderTotalAmount: number;
  orderStatus: string;
  orderDate: string;
  items: OrderItem[];
}

export const authApi = {
  login: (data: LoginRequest) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const usersApi = {
  getUser: (userId: number) => request<User>(`/users/${userId}/user`),
  createUser: (data: CreateUserRequest) =>
    request<User>("/users/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateUser: (userId: number, data: UserUpdateRequest) =>
    request<User>(`/users/${userId}/update`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteUser: (userId: number) =>
    request<void>(`/users/${userId}/delete`, { method: "DELETE" }),
};

export const categoriesApi = {
  getAll: () => request<Category[]>("/categories/all"),
  getById: (id: number) =>
    request<Category>(`/categories/category/${id}/get`),
  getByName: (name: string) =>
    request<Category>(`/categories/category/${name}/get`),
  add: (data: Category) =>
    request<Category>("/categories/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Category) =>
    request<Category>(`/categories/category/${id}/update`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/categories/category/${id}/delete`, { method: "DELETE" }),
};

export const productsApi = {
  getAll: () => request<Product[]>("/products/all"),
  getById: (id: number) =>
    request<Product>(`/products/product/${id}/get`),
  add: (data: AddProductRequest) =>
    request<Product>("/products/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: ProductUpdateRequest) =>
    request<Product>(`/products/product/${id}/update`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/products/product/${id}/delete`, { method: "DELETE" }),
  getByBrandAndName: (brandName: string, productName: string) =>
    request<Product[]>(
      `/products/all/brand/and-name?brandName=${encodeURIComponent(brandName)}&productName=${encodeURIComponent(productName)}`
    ),
  getByCategory: (category: string) =>
    request<Product[]>(`/products/all/${encodeURIComponent(category)}/get`),
  getByName: (productName: string) =>
    request<Product[]>(`/products/all/${encodeURIComponent(productName)}`),
  getByBrand: (brand: string) =>
    request<Product[]>(`/products/all/by-brand?brand=${encodeURIComponent(brand)}`),
  countByBrandAndName: (brand: string, product: string) =>
    request<number>(
      `/products/count/by-brand/and-name?brand=${encodeURIComponent(brand)}&product=${encodeURIComponent(product)}`
    ),
};

export const imagesApi = {
  upload: async (productId: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const res = await fetch(
      `${API_BASE}/images/upload?productId=${productId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("auth_token") : ""}`,
        },
        body: formData,
      }
    );
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  },
  download: (imageId: number) => `${API_BASE}/images/image/download/${imageId}`,
  update: async (imageId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(
      `${API_BASE}/images/image/${imageId}/update`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("auth_token") : ""}`,
        },
        body: formData,
      }
    );
    if (!res.ok) throw new Error(`Update failed: ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  },
  delete: (imageId: number) =>
    request<void>(`/images/image/${imageId}/delete`, { method: "DELETE" }),
};

export const cartsApi = {
  getCart: () =>
    request<Cart>(`/carts/my-cart`),
  getCartTotal: () =>
    request<number>(`/carts/cart/total-price`),
  clearCart: () =>
    request<void>(`/carts/clear`, { method: "DELETE" }),
};

export const cartItemsApi = {
  addItem: (productId: number, quantity: number) =>
    request<CartItem>(
      `/cartItems/item/add?productId=${productId}&quantity=${quantity}`,
      { method: "POST" }
    ),
  updateItem: (cartId: number, itemId: number, quantity: number) =>
    request<CartItem>(
      `/cartItems/cart/${cartId}/item/${itemId}/update?quantity=${quantity}`,
      { method: "PUT" }
    ),
  removeItem: (cartId: number, itemId: number) =>
    request<void>(
      `/cartItems/cart/${cartId}/item/${itemId}/remove`,
      { method: "DELETE" }
    ),
};

export const ordersApi = {
  placeOrder: (userId: number) =>
    request<Order>(`/orders/order?userId=${userId}`, { method: "POST" }),
  getOrder: (orderId: number) =>
    request<Order>(`/orders/order/${orderId}`),
  getUserOrders: (userId: number) =>
    request<Order[]>(`/orders/${userId}/orders`),
};
